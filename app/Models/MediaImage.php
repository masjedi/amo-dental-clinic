<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Vite;

class MediaImage extends Model
{
    use HasUuids;

    protected $fillable = ['name', 'path'];

    protected function casts(): array
    {
        return ['bundled' => 'boolean', 'published_at' => 'datetime'];
    }

    public function url(): string
    {
        if (! $this->bundled) {
            return route('clinic.media.show', $this, absolute: false);
        }

        $directory = str_starts_with($this->path, 'logo/') ? 'src/assets/' : 'src/assets/images/';

        // The original bundled JPEG names are also referenced by old CMS snapshots.
        if (str_ends_with($this->path, '.jpg')) {
            return Vite::asset($directory.'optimized/'.pathinfo($this->path, PATHINFO_FILENAME).'.webp');
        }

        return Vite::asset($directory.$this->path);
    }

    public static function library(): Collection
    {
        return self::latest()->orderBy('name')->get()->map(fn (self $image) => [
            'id' => $image->id,
            'name' => $image->name,
            'url' => $image->url(),
            'published' => $image->published_at !== null,
        ]);
    }
}
