<?php

namespace App\Http\Controllers;

use App\Models\HomepageBranding;
use App\Models\MediaImage;
use App\Support\ClinicPage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HomepageBrandingController
{
    private const NAVIGATION = ['home', 'about', 'services', 'gallery', 'contact'];

    public function edit(): Response
    {
        $branding = HomepageBranding::findOrFail(1);

        return Inertia::render('Staff/Branding', [
            'draft' => HomepageBranding::withNavigation($branding->draft),
            'revision' => $branding->revision,
            'publishedRevision' => $branding->published_revision,
            'media' => fn () => MediaImage::library(),
        ]);
    }

    public function preview(): Response
    {
        return ClinicPage::render('branding');
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [
            'revision' => ['required', 'integer', 'min:1'],
            'logo_id' => ['required', 'uuid'],
            'favicon_id' => ['required', 'uuid'],
            'copy' => ['required', 'array:en,fa,ps'],
            'links' => ['present', 'array', 'list'],
            'links.*' => ['required', 'array:id,url,labels'],
            'links.*.id' => ['required', 'uuid', 'distinct:ignore_case'],
            'links.*.url' => [
                'required', 'string', 'max:2048',
                Rule::anyOf([
                    ['url:http,https'],
                    [Rule::in(array_map(fn (string $section) => '#'.$section, self::NAVIGATION))],
                ]),
            ],
            'links.*.labels' => ['required', 'array:en,fa,ps'],
        ];

        foreach (['en', 'fa', 'ps'] as $language) {
            $copy = "copy.$language";
            $rules += [
                $copy => ['required', 'array:clinicName,wordmark,tagline,nav,footerText,copyright,navigationHeading,contactHeading'],
                "$copy.clinicName" => ['required', 'string', 'max:160'],
                "$copy.wordmark" => ['required', 'string', 'max:80'],
                "$copy.tagline" => ['present', 'nullable', 'string', 'max:120'],
                "$copy.nav" => ['required', 'array:'.implode(',', self::NAVIGATION)],
                "$copy.footerText" => ['present', 'nullable', 'string', 'max:1500'],
                "$copy.copyright" => ['present', 'nullable', 'string', 'max:240'],
                "$copy.navigationHeading" => ['required', 'string', 'max:80'],
                "$copy.contactHeading" => ['required', 'string', 'max:80'],
                "links.*.labels.$language" => ['required', 'string', 'max:100'],
            ];

            foreach (self::NAVIGATION as $section) {
                $rules["$copy.nav.$section"] = ['required', 'string', 'max:60'];
            }
        }

        $content = $request->validate($rules, [
            'links.*.url.any_of' => 'Enter an HTTP or HTTPS URL, or #home, #about, #services, #gallery, or #contact.',
        ]);
        $revision = (int) $content['revision'];
        unset($content['revision']);

        HomepageBranding::saveDraft($revision, $content);
        Inertia::flash('status', 'Branding and footer draft saved.');

        return redirect()->route('admin.branding.edit');
    }

    public function publish(Request $request): RedirectResponse
    {
        $data = $request->validate(['revision' => ['required', 'integer', 'min:1']]);
        HomepageBranding::publishDraft((int) $data['revision']);
        Inertia::flash('status', 'Branding and footer published to the website.');

        return redirect()->route('admin.branding.edit');
    }
}
