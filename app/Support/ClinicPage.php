<?php

namespace App\Support;

use App\Models\GoogleReview;
use App\Models\HomepageAbout;
use App\Models\HomepageBranding;
use App\Models\HomepageContact;
use App\Models\HomepageGallery;
use App\Models\HomepageHero;
use App\Models\HomepageServices;
use Inertia\Inertia;
use Inertia\Response;

class ClinicPage
{
    public static function render(?string $preview = null): Response
    {
        $page = $preview ?? request()->route()->getName();
        $page = str_replace('clinic.', '', $page);
        $page = in_array($page, ['services', 'about', 'gallery', 'contact'], true) ? $page : 'home';
        $slug = request()->route('slug');
        $props = [
            'page' => $page,
            'slug' => $slug,
            'galleryContent' => in_array($page, ['home', 'about', 'gallery'], true)
                ? HomepageGallery::displaySnapshot($preview === 'gallery' ? 'draft' : 'published') : null,
            'hero' => HomepageHero::displaySnapshot($preview === 'hero' ? 'draft' : 'published'),
            'about' => HomepageAbout::displaySnapshot($preview === 'about' ? 'draft' : 'published'),
            'serviceCatalog' => HomepageServices::displaySnapshot($preview === 'services' ? 'draft' : 'published'),
            'googleReviews' => $page === 'home' ? GoogleReview::publicPage() + [
                'readUrl' => self::reviewLink(config('google-reviews.read_url')),
                'writeUrl' => self::reviewLink(config('google-reviews.write_url')),
            ] : ['items' => [], 'writeUrl' => self::reviewLink(config('google-reviews.write_url'))],
            'contact' => HomepageContact::displaySnapshot($preview === 'contact' ? 'draft' : 'published'),
            'branding' => HomepageBranding::displaySnapshot($preview === 'branding' ? 'draft' : 'published'),
        ];

        $treatment = null;
        if ($slug !== null) {
            $treatment = collect($props['serviceCatalog']['services'])->firstWhere('slug', '===', $slug);
            abort_if($treatment === null, 404);
        }

        if ($preview === null) {
            $props['seo'] = ClinicSeo::page(request(), 'published', $props, $treatment);
        } else {
            $props[$preview.'Preview'] = true;
        }

        return Inertia::render('Clinic', $props);
    }

    private static function reviewLink(?string $url): ?string
    {
        return filter_var($url, FILTER_VALIDATE_URL) && parse_url($url, PHP_URL_SCHEME) === 'https' ? $url : null;
    }
}
