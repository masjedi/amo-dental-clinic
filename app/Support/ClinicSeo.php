<?php

namespace App\Support;

use App\Models\HomepageSeo;
use Illuminate\Http\Request;

class ClinicSeo
{
    public const LANGUAGES = ['en', 'fa', 'ps'];

    public static function page(Request $request, string $version): array
    {
        $language = $request->query('lang');
        $siteUrl = rtrim(app()->isLocal() ? route('home') : config('app.url'), '/').'/';
        $urls = [];

        foreach (self::LANGUAGES as $locale) {
            $urls[$locale] = $locale === 'en' ? $siteUrl : $siteUrl.'?lang='.$locale;
        }

        return HomepageSeo::displaySnapshot($version) + [
            'language' => in_array($language, self::LANGUAGES, true) ? $language : null,
            'urls' => $urls,
        ];
    }
}
