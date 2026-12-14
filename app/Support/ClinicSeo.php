<?php

namespace App\Support;

use App\Models\HomepageSeo;
use Illuminate\Http\Request;

class ClinicSeo
{
    public const LANGUAGES = ['en', 'fa', 'ps'];

    public static function page(Request $request, string $version, array $props = [], ?array $treatment = null): array
    {
        $language = $request->query('lang');
        $siteUrl = rtrim(app()->isLocal() ? route('home') : config('app.url'), '/').'/';
        $page = $props['page'] ?? 'home';
        $seo = HomepageSeo::displaySnapshot($version);
        $urls = [];
        if ($page !== 'home') {
            $siteUrl .= $page.($treatment ? '/'.$treatment['slug'] : '');
            $section = $treatment ?? match ($page) {
                'services' => $props['serviceCatalog'],
                'gallery' => $props['galleryContent'],
                default => $props[$page],
            };
            $seo['image'] = $section['image'] ?? $section['portrait'] ?? $section['photos'][0]['image'] ?? $seo['image'];
            foreach (self::LANGUAGES as $locale) {
                $copy = $section['copy'][$locale];
                $seo['copy'][$locale] = [
                    'title' => $copy['title'].' | '.$props['branding']['copy'][$locale]['clinicName'],
                    'description' => $copy['summary'] ?? $copy['description'],
                ];
            }
        }

        foreach (self::LANGUAGES as $locale) {
            $urls[$locale] = $locale === 'en' ? $siteUrl : $siteUrl.'?lang='.$locale;
        }

        return $seo + [
            'language' => in_array($language, self::LANGUAGES, true) ? $language : null,
            'urls' => $urls,
        ];
    }
}
