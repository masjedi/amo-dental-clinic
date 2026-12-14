<?php

namespace App\Models;

class HomepageGallery extends HomepageSection
{
    protected $table = 'homepage_gallery';

    public static function imageIds(array $content): array
    {
        return array_values(array_unique(array_column($content['photos'], 'image_id')));
    }

    protected static function publishedImageIds(array $content): array
    {
        return self::imageIds(['photos' => array_filter($content['photos'], fn ($photo) => $photo['visible'])]);
    }

    protected static function displayContent(array $content): array
    {
        $images = MediaImage::findMany(self::publishedImageIds($content))->keyBy('id');
        $photos = [];
        foreach ($content['photos'] as $photo) {
            if ($photo['visible']) {
                $photos[] = [
                    'id' => $photo['id'],
                    'category' => $photo['category'],
                    'captions' => $photo['captions'],
                    'image' => $images[$photo['image_id']]->url(),
                ];
            }
        }

        return ['copy' => $content['copy'], 'photos' => $photos];
    }
}
