<?php

namespace App\Models;

class HomepageBranding extends HomepageSection
{
    protected $table = 'homepage_branding';

    public static function withNavigation(array $content): array
    {
        // Upgrade only the original labels on snapshots from the single-page site.
        $english = $content['copy']['en']['nav'];
        if (! isset($english['gallery'])) {
            if ($english['about'] === 'About') {
                $content['copy']['en']['nav']['about'] = 'About us';
            }
            if ($english['contact'] === 'Contact') {
                $content['copy']['en']['nav']['contact'] = 'Contact us';
            }
        }
        foreach (['en' => 'Gallery', 'fa' => 'گالری', 'ps' => 'انځورونه'] as $language => $gallery) {
            $content['copy'][$language]['nav']['gallery'] ??= $gallery;
        }

        return $content;
    }

    public static function imageIds(array $content): array
    {
        return array_values(array_unique([strtolower($content['logo_id']), strtolower($content['favicon_id'])]));
    }

    protected static function displayContent(array $content): array
    {
        $images = MediaImage::findMany(static::imageIds($content))->keyBy('id');

        return [
            'copy' => self::withNavigation($content)['copy'],
            'links' => $content['links'],
            'logo' => $images[strtolower($content['logo_id'])]->url(),
            'favicon' => $images[strtolower($content['favicon_id'])]->url(),
        ];
    }
}
