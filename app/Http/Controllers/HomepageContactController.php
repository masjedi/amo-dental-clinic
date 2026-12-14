<?php

namespace App\Http\Controllers;

use App\Models\HomepageContact;
use App\Support\ClinicPage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomepageContactController
{
    public function edit(): Response
    {
        $contact = HomepageContact::findOrFail(1);

        return Inertia::render('Staff/Contact', [
            'draft' => $contact->draft + ['hours' => HomepageContact::DEFAULT_HOURS],
            'revision' => $contact->revision,
            'publishedRevision' => $contact->published_revision,
        ]);
    }

    public function preview(): Response
    {
        return ClinicPage::render('contact');
    }

    public function update(Request $request): RedirectResponse
    {
        foreach (['whatsapp', 'phone'] as $field) {
            $number = $request->input($field);
            if (is_string($number)) {
                $request->merge([$field => preg_replace('/[\s().-]+/u', '', $number)]);
            }
        }

        $phoneRules = ['required', 'string', 'regex:/^\+[1-9][0-9]{6,14}$/D'];
        $rules = [
            'revision' => ['required', 'integer', 'min:1'],
            'whatsapp' => $phoneRules,
            'phone' => $phoneRules,
            'email' => ['required', 'email', 'max:254'],
            'hours' => ['required', 'array:opens,closes,closedDay'],
            'hours.opens' => ['required', 'date_format:H:i'],
            'hours.closes' => ['required', 'date_format:H:i', 'after:hours.opens'],
            'hours.closedDay' => ['required', 'integer', 'between:0,6'],
            'map' => ['required', 'array:latitude,longitude'],
            'map.latitude' => ['required', 'numeric', 'between:-90,90'],
            'map.longitude' => ['required', 'numeric', 'between:-180,180'],
            'copy' => ['required', 'array:en,fa,ps'],
        ];

        foreach (['en', 'fa', 'ps'] as $language) {
            $copy = "copy.$language";
            $rules += [
                $copy => ['required', 'array:badge,title,description,address,mapLabel,mapTitle,mapNote'],
                "$copy.badge" => ['required', 'string', 'max:100'],
                "$copy.title" => ['required', 'string', 'max:160'],
                "$copy.description" => ['required', 'string', 'max:1000'],
                "$copy.address" => ['required', 'string', 'max:500'],
                "$copy.mapLabel" => ['required', 'string', 'max:180'],
                "$copy.mapTitle" => ['required', 'string', 'max:120'],
                "$copy.mapNote" => ['present', 'nullable', 'string', 'max:500'],
            ];
        }

        $data = $request->validate($rules, [
            'whatsapp.regex' => 'Enter the WhatsApp number with a plus sign and country code.',
            'phone.regex' => 'Enter the phone number with a plus sign and country code.',
        ]);

        $hours = $data['hours'];
        HomepageContact::saveDraft((int) $data['revision'], [
            'hours' => [...$hours, 'closedDay' => (int) $hours['closedDay']],
            'whatsapp' => $data['whatsapp'],
            'phone' => $data['phone'],
            'email' => $data['email'],
            'map' => [
                'latitude' => (float) $data['map']['latitude'],
                'longitude' => (float) $data['map']['longitude'],
            ],
            'copy' => $data['copy'],
        ]);

        Inertia::flash('status', 'Contact and map draft saved.');

        return redirect()->route('admin.contact.edit');
    }

    public function publish(Request $request): RedirectResponse
    {
        $data = $request->validate(['revision' => ['required', 'integer', 'min:1']]);
        HomepageContact::publishDraft((int) $data['revision']);

        Inertia::flash('status', 'Contact and map details published to the website.');

        return redirect()->route('admin.contact.edit');
    }
}
