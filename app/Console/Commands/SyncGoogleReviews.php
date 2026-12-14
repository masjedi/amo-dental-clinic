<?php

namespace App\Console\Commands;

use App\Models\GoogleReview;
use App\Support\GoogleBusinessProfile;
use DomainException;
use Illuminate\Console\Command;

class SyncGoogleReviews extends Command
{
    protected $signature = 'clinic:sync-google-reviews';

    protected $description = 'Refresh Google Business Profile reviews and clear expired content';

    public function handle(): int
    {
        GoogleReview::clearExpiredContent();
        if (! GoogleBusinessProfile::location()) {
            $this->info('Google Business Profile is not configured. Skipping review sync.');

            return self::SUCCESS;
        }

        try {
            $count = GoogleReview::syncFromGoogle();
        } catch (DomainException $error) {
            $this->error($error->getMessage());

            return self::FAILURE;
        }

        $this->info("Synced $count Google reviews.");

        return self::SUCCESS;
    }
}
