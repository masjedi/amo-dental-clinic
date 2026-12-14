<?php

namespace App\Models;

class HomepageContact extends HomepageSection
{
    public const DEFAULT_HOURS = ['opens' => '08:00', 'closes' => '18:00', 'closedDay' => 5];

    protected $table = 'homepage_contact';

    public static function imageIds(array $content): array
    {
        return [];
    }

    protected static function displayContent(array $content): array
    {
        return $content + ['hours' => self::DEFAULT_HOURS];
    }
}
