<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

abstract class HomepageSection extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'draft' => 'array',
            'published' => 'array',
            'revision' => 'integer',
            'published_revision' => 'integer',
        ];
    }

    abstract public static function imageIds(array $content): array;

    abstract protected static function displayContent(array $content): array;

    protected static function publishedImageIds(array $content): array
    {
        return static::imageIds($content);
    }

    public static function displaySnapshot(string $version): array
    {
        return DB::transaction(function () use ($version): array {
            $section = static::query()->sharedLock()->findOrFail(1);

            return static::displayContent($section->{$version});
        });
    }

    public static function saveDraft(int $revision, array $content, ?int $restoredFrom = null): void
    {
        DB::transaction(function () use ($revision, $content, $restoredFrom): void {
            $section = static::lockRevision($revision);
            $imageIds = static::imageIds($content);

            if ($imageIds !== [] && MediaImage::whereIn('id', $imageIds)->count() !== count($imageIds)) {
                throw ValidationException::withMessages([
                    'image' => $restoredFrom === null
                        ? 'An image was removed from the Media Library. Choose another image before saving.'
                        : 'This version needs an image that was deleted from the Media Library. Your draft is unchanged.',
                ]);
            }

            $section->draft = $content;
            $section->revision++;
            $section->save();

            if ($restoredFrom !== null) {
                HomepageHistory::record($section, $restoredFrom);
            }
        });
    }

    public static function publishDraft(int $revision): void
    {
        DB::transaction(function () use ($revision): void {
            $section = static::lockRevision($revision);
            if ($section->published_revision === $revision) {
                return;
            }

            $imageIds = static::publishedImageIds($section->draft);

            if ($imageIds !== []) {
                MediaImage::whereIn('id', $imageIds)
                    ->whereNull('published_at')
                    ->update(['published_at' => now()]);
            }

            $section->published = $section->draft;
            $section->published_revision = $section->revision;
            $section->save();
            HomepageHistory::record($section);
        });
    }

    private static function lockRevision(int $revision): static
    {
        $section = static::query()->lockForUpdate()->findOrFail(1);

        if ($section->revision !== $revision) {
            throw ValidationException::withMessages([
                'revision' => 'This draft was changed by another editor. Reload the page before saving or publishing.',
            ]);
        }

        return $section;
    }
}
