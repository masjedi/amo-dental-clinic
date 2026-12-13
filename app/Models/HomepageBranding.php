<?php

namespace App\Models;

class HomepageBranding extends HomepageSection
{
    protected $table = 'homepage_branding';

    public static function imageIds(array $content): array
    {
        return array_values(array_unique([strtolower($content['logo_id']), strtolower($content['favicon_id'])]));
    }

    protected static function displayContent(array $content): array
    {
        $images = MediaImage::findMany(static::imageIds($content))->keyBy('id');

        return [
            'copy' => $content['copy'],
            'links' => $content['links'],
            'logo' => $images[strtolower($content['logo_id'])]->url(),
            'favicon' => $images[strtolower($content['favicon_id'])]->url(),
        ];
    }
}
