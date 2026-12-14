<?php

namespace App\Http\Controllers;

use App\Models\HomepageServices;
use App\Models\MediaImage;
use App\Support\ClinicPage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HomepageServicesController
{
    public function edit(): Response
    {
        $catalog = HomepageServices::findOrFail(1);

        return Inertia::render('Staff/Services', [
            'draft' => HomepageServices::withPageFields($catalog->draft),
            'revision' => $catalog->revision,
            'publishedRevision' => $catalog->published_revision,
            'media' => fn () => MediaImage::library(),
        ]);
    }

    public function preview(): Response
    {
        return ClinicPage::render('services');
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [
            'revision' => ['required', 'integer', 'min:1'],
            'copy' => ['required', 'array:en,fa,ps'],
            'services' => ['present', 'array', 'list'],
            'services.*' => ['required', 'array:id,image_id,icon,fit,visible,copy,slug,category'],
            'services.*.id' => ['required', 'uuid', 'distinct:ignore_case'],
            'services.*.slug' => ['required', 'string', 'max:100', 'regex:/^[a-z0-9]+(-[a-z0-9]+)*$/D', 'distinct:strict'],
            'services.*.category' => ['required', 'in:general,cosmetic,specialized'],
            'services.*.image_id' => ['required', 'uuid', 'exists:media_images,id'],
            'services.*.icon' => ['required', Rule::in(HomepageServices::ICONS)],
            'services.*.fit' => ['required', 'in:cover,contain'],
            'services.*.visible' => ['required', 'boolean'],
            'services.*.copy' => ['required', 'array:en,fa,ps'],
        ];

        foreach (['en', 'fa', 'ps'] as $language) {
            $heading = "copy.$language";
            $service = "services.*.copy.$language";
            $rules += [
                $heading => ['required', 'array:badge,title,description,featuredText'],
                "$heading.badge" => ['required', 'string', 'max:100'],
                "$heading.title" => ['required', 'string', 'max:160'],
                "$heading.description" => ['required', 'string', 'max:1000'],
                "$heading.featuredText" => ['required', 'string', 'max:600'],
                $service => ['required', 'array:title,eyebrow,summary,highlights,alt,benefits,suitability,expectations,aftercare,question,answer'],
                "$service.title" => ['required', 'string', 'max:160'],
                "$service.eyebrow" => ['required', 'string', 'max:100'],
                "$service.summary" => ['required', 'string', 'max:1000'],
                "$service.highlights" => ['required', 'array', 'list', 'size:3'],
                "$service.highlights.*" => ['required', 'string', 'max:160'],
                "$service.alt" => ['present', 'nullable', 'string', 'max:200'],
                "$service.question" => ["required_with:$service.answer", 'nullable', 'string', 'max:200'],
                "$service.answer" => ["required_with:$service.question", 'nullable', 'string', 'max:1200'],
            ];
            foreach (['benefits', 'suitability', 'expectations', 'aftercare'] as $field) {
                $rules["$service.$field"] = ['nullable', 'string', 'max:1600'];
            }
        }

        $data = $request->validate($rules);
        $services = array_map(fn (array $service) => [
            ...$service,
            'id' => strtolower($service['id']),
            'image_id' => strtolower($service['image_id']),
            'visible' => (bool) $service['visible'],
        ], $data['services']);

        HomepageServices::saveDraft((int) $data['revision'], ['copy' => $data['copy'], 'services' => $services]);

        Inertia::flash('status', 'Services draft saved.');

        return redirect()->route('admin.services.edit');
    }

    public function publish(Request $request): RedirectResponse
    {
        $data = $request->validate(['revision' => ['required', 'integer', 'min:1']]);
        HomepageServices::publishDraft((int) $data['revision']);

        Inertia::flash('status', 'Services published to the website.');

        return redirect()->route('admin.services.edit');
    }
}
