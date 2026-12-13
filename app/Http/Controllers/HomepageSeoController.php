<?php

namespace App\Http\Controllers;

use App\Models\HomepageSeo;
use App\Models\MediaImage;
use App\Support\ClinicSeo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomepageSeoController
{
    public function edit(): Response
    {
        $seo = HomepageSeo::findOrFail(1);

        return Inertia::render('Staff/Seo', [
            'draft' => $seo->draft,
            'revision' => $seo->revision,
            'publishedRevision' => $seo->published_revision,
            'media' => fn () => MediaImage::library(),
        ]);
    }

    public function preview(Request $request): Response
    {
        return Inertia::render('Staff/SeoPreview', [
            'seo' => ClinicSeo::page($request, 'draft'),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [
            'revision' => ['required', 'integer', 'min:1'],
            'image_id' => ['required', 'uuid'],
            'copy' => ['required', 'array:'.implode(',', ClinicSeo::LANGUAGES)],
        ];

        foreach (ClinicSeo::LANGUAGES as $language) {
            $rules["copy.$language"] = ['required', 'array:title,description'];
            $rules["copy.$language.title"] = ['required', 'string', 'max:160'];
            $rules["copy.$language.description"] = ['required', 'string', 'max:500'];
        }

        $content = $request->validate($rules);
        HomepageSeo::saveDraft((int) $content['revision'], [
            'image_id' => $content['image_id'],
            'copy' => $content['copy'],
        ]);
        Inertia::flash('status', 'SEO and social sharing draft saved.');

        return redirect()->route('admin.seo.edit');
    }

    public function publish(Request $request): RedirectResponse
    {
        $data = $request->validate(['revision' => ['required', 'integer', 'min:1']]);
        HomepageSeo::publishDraft((int) $data['revision']);
        Inertia::flash('status', 'SEO and social sharing settings published to the website.');

        return redirect()->route('admin.seo.edit');
    }
}
