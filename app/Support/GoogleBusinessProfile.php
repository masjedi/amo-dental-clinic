<?php

namespace App\Support;

use DomainException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

class GoogleBusinessProfile
{
    public static function missingSettings(): array
    {
        $missing = [];
        foreach (['client_id', 'client_secret', 'refresh_token', 'account_id', 'location_id'] as $key) {
            $value = config("google-reviews.$key");
            $numeric = in_array($key, ['account_id', 'location_id'], true);
            if (blank($value) || ($numeric && ! ctype_digit((string) $value))) {
                $missing[] = 'GOOGLE_BUSINESS_'.strtoupper($key);
            }
        }

        return $missing;
    }

    public static function location(): ?string
    {
        if (self::missingSettings()) {
            return null;
        }

        return 'accounts/'.config('google-reviews.account_id').'/locations/'.config('google-reviews.location_id');
    }

    public static function reviews(): array
    {
        $location = self::location() ?? throw new DomainException('Configure Google Business Profile before syncing reviews.');
        $client = Http::acceptJson()->withoutRedirecting()->connectTimeout(5)->timeout(15);

        try {
            $auth = (clone $client)->asForm()->post('https://oauth2.googleapis.com/token', [
                'client_id' => config('google-reviews.client_id'),
                'client_secret' => config('google-reviews.client_secret'),
                'refresh_token' => config('google-reviews.refresh_token'),
                'grant_type' => 'refresh_token',
            ]);
            $token = $auth->json('access_token');
            if (! $auth->successful() || ! is_string($token) || $token === '') {
                throw new DomainException('Google authorization failed. Check the clinic’s OAuth credentials.');
            }

            $client->withToken($token);
            $reviews = [];
            $tokens = [];
            $query = ['pageSize' => 50, 'orderBy' => 'updateTime desc'];
            $total = null;
            do {
                $response = $client->get("https://mybusiness.googleapis.com/v4/$location/reviews", $query);
                if (! $response->successful()) {
                    throw new DomainException('Google could not list reviews. Check profile access and try again.');
                }
                $page = $response->json();
                $total ??= $page['totalReviewCount'] ?? null;
                $next = $page['nextPageToken'] ?? '';
                if (! is_array($page) || (! isset($page['reviews']) && ! isset($page['totalReviewCount']))
                    || ! is_array($page['reviews'] ?? []) || ! is_string($next) || isset($tokens[$next])) {
                    throw new DomainException('Google returned an incomplete review list. Try syncing again.');
                }
                foreach ($page['reviews'] ?? [] as $review) {
                    if (! is_string($review['reviewId'] ?? null) || $review['reviewId'] === '') {
                        throw new DomainException('Google returned an incomplete review. Try syncing again.');
                    }
                    $key = hash('sha256', $review['reviewId']);
                    $reviews[$key] = self::reviewContent($review);
                }
                $tokens[$next] = true;
                $query['pageToken'] = $next;
            } while ($next !== '');
        } catch (ConnectionException) {
            throw new DomainException('Could not reach Google. Try syncing again later.');
        }

        if ($total !== null && count($reviews) !== $total) {
            throw new DomainException('The Google review count changed during sync. Please try again.');
        }

        return $reviews;
    }

    private static function reviewContent(array $review): array
    {
        $rating = array_search($review['starRating'] ?? '', [1 => 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'], true);
        $posted = $review['createTime'] ?? null;
        $author = $review['reviewer'] ?? [];
        $name = ($author['isAnonymous'] ?? false) ? null : ($author['displayName'] ?? null);
        $comment = $review['comment'] ?? null;
        if (! $rating || ! is_string($posted) || strtotime($posted) === false
            || ($name !== null && ! is_string($name)) || ($comment !== null && ! is_string($comment))) {
            throw new DomainException('Google returned invalid review details. Try syncing again.');
        }

        return [
            'name' => $name,
            'rating' => $rating,
            'comment' => $comment,
            'postedAt' => $posted,
            'updatedAt' => $review['updateTime'] ?? $posted,
        ];
    }
}
