<?php

namespace App\Models;

class HomepageSeo extends HomepageSection
{
    protected $table = 'homepage_seo';

    public static function imageIds(array $content): array
    {
        return [strtolower($content['image_id'])];
    }

    protected static function displayContent(array $content): array
    {
        return [
            'copy' => $content['copy'],
            'image' => MediaImage::findOrFail(strtolower($content['image_id']))->url(),
        ];
    }
}
