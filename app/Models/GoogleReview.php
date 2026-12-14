<?php

namespace App\Models;

use App\Support\GoogleBusinessProfile;
use DomainException;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class GoogleReview extends Model
{
    public $timestamps = false;

    protected function casts(): array
    {
        return ['content' => 'encrypted:array', 'revision' => 'integer'];
    }

    private static function profile(): ?string
    {
        $location = GoogleBusinessProfile::location();

        return $location ? hash('sha256', $location) : null;
    }

    public static function current(): Builder
    {
        return self::where('profile', self::profile())
            ->whereNotNull('content')
            ->where('synced_at', '>', now()->subDay());
    }

    public static function clearExpiredContent(): void
    {
        self::where('synced_at', '<=', now()->subDay())->whereNotNull('content')
            ->update(['content' => null, 'posted_at' => null]);
    }

    public static function syncFromGoogle(): int
    {
        $profile = self::profile() ?? throw new DomainException('Configure Google Business Profile before syncing reviews.');
        $lock = Cache::lock('google-reviews:sync:'.$profile, 600);
        if (! $lock->get()) {
            throw new DomainException('A review sync is already running. Please try again later.');
        }

        try {
            // Fetch the entire list before locking rows or removing anything missing from Google.
            $reviews = GoogleBusinessProfile::reviews();
            DB::transaction(function () use ($profile, $reviews): void {
                $existing = self::where('profile', $profile)->lockForUpdate()->get()->keyBy('review_key');
                $now = now();
                foreach ($reviews as $key => $content) {
                    $review = $existing->pull($key) ?? new self();
                    $fingerprint = hash('sha256', json_encode($content, JSON_THROW_ON_ERROR));
                    if ($review->fingerprint !== $fingerprint) {
                        $review->profile = $profile;
                        $review->review_key = $key;
                        $review->fingerprint = $fingerprint;
                        $review->revision = ($review->revision ?? 0) + 1;
                        $review->status = 'pending';
                        $review->moderated_by = null;
                        $review->moderated_at = null;
                    }
                    if ($review->isDirty('fingerprint') || $review->getRawOriginal('content') === null) {
                        $review->content = $content;
                        $review->posted_at = Carbon::parse($content['postedAt'])->utc();
                        $review->synced_at = $now;
                        $review->save();
                    }
                }
                self::whereKey($existing->modelKeys())->delete();
                self::where('profile', $profile)->update(['synced_at' => $now]);
            });

            return count($reviews);
        } finally {
            $lock->release();
        }
    }

    public function display(): array
    {
        return ['id' => $this->id] + array_intersect_key($this->content, array_flip(['name', 'rating', 'comment', 'postedAt']));
    }

    public static function publicPage(int $page = 1): array
    {
        if (! self::profile()) {
            return ['items' => [], 'nextPage' => null];
        }

        $reviews = self::current()->where('status', 'approved')->latest('posted_at')->latest('id')
            ->simplePaginate(3, ['id', 'content'], 'page', $page)
            ->through(fn (self $review) => $review->display());

        return [
            'items' => $reviews->items(),
            'nextPage' => $reviews->hasMorePages() ? $page + 1 : null,
        ];
    }
}
