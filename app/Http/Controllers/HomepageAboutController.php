<?php

namespace App\Http\Controllers;

use App\Models\HomepageAbout;
use App\Models\MediaImage;
use App\Support\ClinicPage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomepageAboutController
{
    public function edit(): Response
    {
        $about = HomepageAbout::findOrFail(1);

        return Inertia::render('Staff/About', [
            'draft' => $about->draft,
            'revision' => $about->revision,
            'publishedRevision' => $about->published_revision,
            'media' => fn () => MediaImage::library(),
        ]);
    }

    public function preview(): Response
    {
        return ClinicPage::render('about');
    }

    public function update(Request $request): RedirectResponse
    {
        $copyLimits = [
            'badge' => 100,
            'title' => 160,
            'description' => 1500,
            'dentistRole' => 100,
            'doctorName' => 160,
            'biography' => 2000,
            'portraitAlt' => 200,
            'education' => 160,
            'educationSource' => 600,
            'specializationLabel' => 100,
            'specialization' => 600,
            'membershipLabel' => 100,
            'membership' => 600,
            'experienceLabel' => 100,
            'experience' => 600,
        ];
        $rules = [
            'revision' => ['required', 'integer', 'min:1'],
            'portrait_id' => ['required', 'uuid', 'exists:media_images,id'],
            'copy' => ['required', 'array:en,fa,ps'],
        ];

        foreach (['en', 'fa', 'ps'] as $language) {
            $rules["copy.$language"] = ['required', 'array:'.implode(',', array_keys($copyLimits))];
            foreach ($copyLimits as $field => $limit) {
                $presence = $field === 'portraitAlt' ? ['present', 'nullable'] : ['required'];
                $rules["copy.$language.$field"] = [...$presence, 'string', "max:$limit"];
            }
        }

        $data = $request->validate($rules);
        HomepageAbout::saveDraft((int) $data['revision'], [
            'portrait_id' => strtolower($data['portrait_id']),
            'copy' => $data['copy'],
        ]);

        Inertia::flash('status', 'About draft saved.');

        return redirect()->route('admin.about.edit');
    }

    public function publish(Request $request): RedirectResponse
    {
        $data = $request->validate(['revision' => ['required', 'integer', 'min:1']]);
        HomepageAbout::publishDraft((int) $data['revision']);

        Inertia::flash('status', 'About and Dentist Profile published to the website.');

        return redirect()->route('admin.about.edit');
    }
}
