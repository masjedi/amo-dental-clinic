<?php

namespace App\Models;

class HomepageServices extends HomepageSection
{
    public const ICONS = [
        'HeartPulse', 'ShieldPlus', 'Smile', 'Wrench', 'Stethoscope', 'Baby', 'Wand2',
        'Droplets', 'ScanLine', 'Gem', 'Palette', 'BadgeCheck', 'ShieldCheck',
    ];

    // Old snapshots predate treatment URLs. Persist these defaults on the next edit.
    public static function withPageFields(array $content): array
    {
        $defaults = json_decode(file_get_contents(database_path('data/clinic-pages.json')), true, flags: JSON_THROW_ON_ERROR)['treatments'];
        $used = array_column($content['services'], 'slug');
        foreach ($content['services'] as &$service) {
            $preset = $defaults[$service['icon']];
            $service['category'] ??= $preset['category'];
            if (! isset($service['slug'])) {
                $slug = $preset['slug'];
                if (in_array($slug, $used, true)) {
                    $slug .= '-'.$service['id'];
                }
                $service['slug'] = $used[] = $slug;
            }
        }

        return $content;
    }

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
                'slug' => $service['slug'],
                'category' => $service['category'],
                'icon' => $service['icon'],
                'fit' => $service['fit'],
                'copy' => $service['copy'],
            ], self::visibleServices(self::withPageFields($content))),
        ];
    }

    private static function visibleServices(array $content): array
    {
        return array_values(array_filter($content['services'], fn (array $service) => $service['visible']));
    }
}
