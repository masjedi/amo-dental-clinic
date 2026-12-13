<?php

namespace App\Models;

class HomepageAbout extends HomepageSection
{
    protected $table = 'homepage_about';

    public static function imageIds(array $content): array
    {
        return [strtolower($content['portrait_id'])];
    }

    protected static function displayContent(array $content): array
    {
        $portrait = MediaImage::findOrFail(strtolower($content['portrait_id']));

        return [
            'copy' => $content['copy'],
            'portrait' => $portrait->url(),
        ];
    }
}
