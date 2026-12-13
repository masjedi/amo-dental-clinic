<?php

namespace App\Models;

class HomepageContact extends HomepageSection
{
    protected $table = 'homepage_contact';

    public static function imageIds(array $content): array
    {
        return [];
    }

    protected static function displayContent(array $content): array
    {
        return $content;
    }
}
