<?php

namespace App\Models;

class HomepageServices extends HomepageSection
{
    public const ICONS = [
        'HeartPulse', 'ShieldPlus', 'Smile', 'Wrench', 'Stethoscope', 'Baby', 'Wand2',
        'Droplets', 'ScanLine', 'Gem', 'Palette', 'BadgeCheck', 'ShieldCheck',
    ];

    public static function imageIds(array $content): array
    {
        return array_values(array_unique(array_map('strtolower', array_column($content['services'], 'image_id'))));
    }

    protected static function publishedImageIds(array $content): array
    {
        return self::imageIds(['services' => self::visibleServices($content)]);
    }

    protected static function displayContent(array $content): array
    {
        $images = MediaImage::whereIn('id', self::publishedImageIds($content))->get()->keyBy('id');

        return [
            'copy' => $content['copy'],
            'services' => array_map(fn (array $service) => [
                'id' => $service['id'],
                'image' => $images[strtolower($service['image_id'])]->url(),
                'icon' => $service['icon'],
                'fit' => $service['fit'],
                'copy' => $service['copy'],
            ], self::visibleServices($content)),
        ];
    }

    private static function visibleServices(array $content): array
    {
        return array_values(array_filter($content['services'], fn (array $service) => $service['visible']));
    }
}
