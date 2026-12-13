<?php

namespace App\Models;

class HomepageHero extends HomepageSection
{
    public static function imageIds(array $content): array
    {
        return collect($content['slides'])
            ->flatMap(fn (array $slide) => [$slide['image_id'], ...array_column($slide['copy'], 'image_id')])
            ->filter()
            ->map(fn (string $id) => strtolower($id))
            ->unique()
            ->values()
            ->all();
    }

    protected static function displayContent(array $content): array
    {
        $images = MediaImage::whereIn('id', self::imageIds($content))->get()->keyBy('id');

        return [
            'copy' => $content['copy'],
            'slides' => array_map(function (array $slide) use ($images): array {
                return [
                    'id' => $slide['id'],
                    'image' => $images[strtolower($slide['image_id'])]->url(),
                    'copy' => array_map(function (array $copy) use ($images): array {
                        $imageId = $copy['image_id'];
                        unset($copy['image_id']);
                        $copy['image'] = $imageId ? $images[strtolower($imageId)]->url() : null;

                        return $copy;
                    }, $slide['copy']),
                ];
            }, $content['slides']),
        ];
    }
}
