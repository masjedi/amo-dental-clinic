<?php

namespace App\Support;

use App\Models\HomepageAbout;
use App\Models\HomepageBranding;
use App\Models\HomepageContact;
use App\Models\HomepageHero;
use App\Models\HomepageServices;
use Inertia\Inertia;
use Inertia\Response;

class ClinicPage
{
    public static function render(?string $preview = null): Response
    {
        $props = [
            'hero' => HomepageHero::displaySnapshot($preview === 'hero' ? 'draft' : 'published'),
            'about' => HomepageAbout::displaySnapshot($preview === 'about' ? 'draft' : 'published'),
            'serviceCatalog' => HomepageServices::displaySnapshot($preview === 'services' ? 'draft' : 'published'),
            'contact' => HomepageContact::displaySnapshot($preview === 'contact' ? 'draft' : 'published'),
            'branding' => HomepageBranding::displaySnapshot($preview === 'branding' ? 'draft' : 'published'),
        ];

        if ($preview === null) {
            $props['seo'] = ClinicSeo::page(request(), 'published');
        } else {
            $props[$preview.'Preview'] = true;
        }

        return Inertia::render('Clinic', $props);
    }
}
