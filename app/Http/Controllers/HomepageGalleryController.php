<?php

namespace App\Http\Controllers;

use App\Models\HomepageGallery;
use App\Models\MediaImage;
use App\Support\ClinicPage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class HomepageGalleryController
{
    public function edit(): Response
    {
        $catalog = HomepageGallery::findOrFail(1);

        return Inertia::render('Staff/Gallery', [
            'draft' => $catalog->draft,
            'revision' => $catalog->revision,
            'publishedRevision' => $catalog->published_revision,
            'media' => fn () => MediaImage::library(),
        ]);
    }

    public function preview(): Response
    {
        return ClinicPage::render('gallery');
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [
            'revision' => ['required', 'integer', 'min:1'],
            'copy' => ['required', 'array:en,fa,ps'],
            'photos' => ['present', 'array', 'list', 'max:100'],
            'photos.*' => ['required', 'array:id,image_id,category,visible,captions'],
            'photos.*.id' => ['required', 'uuid', 'distinct:ignore_case'],
            'photos.*.image_id' => ['required', 'uuid', 'distinct:ignore_case', 'exists:media_images,id'],
            'photos.*.category' => ['required', Rule::in(['clinic', 'team', 'education', 'equipment'])],
            'photos.*.visible' => ['required', 'boolean'],
            'photos.*.captions' => ['required', 'array:en,fa,ps'],
        ];

        foreach (['en', 'fa', 'ps'] as $language) {
            $rules["copy.$language"] = ['required', 'array:title,description'];
            $rules["copy.$language.title"] = ['required', 'string', 'max:160'];
            $rules["copy.$language.description"] = ['required', 'string', 'max:600'];
            $rules["photos.*.captions.$language"] = ['required', 'string', 'max:200'];
        }

        $data = $request->validate($rules);
        $photos = array_map(fn (array $photo) => [
            ...$photo,
            'id' => strtolower($photo['id']),
            'image_id' => strtolower($photo['image_id']),
            'visible' => (bool) $photo['visible'],
        ], $data['photos']);
        HomepageGallery::saveDraft((int) $data['revision'], ['copy' => $data['copy'], 'photos' => $photos]);

        Inertia::flash('status', 'Gallery draft saved.');

        return redirect()->route('admin.gallery.edit');
    }

    public function publish(Request $request): RedirectResponse
    {
        $data = $request->validate(['revision' => ['required', 'integer', 'min:1']]);
        HomepageGallery::publishDraft((int) $data['revision']);

        Inertia::flash('status', 'Gallery published to the website.');

        return redirect()->route('admin.gallery.edit');
    }
}
