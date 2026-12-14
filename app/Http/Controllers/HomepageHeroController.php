<?php

namespace App\Http\Controllers;

use App\Models\HomepageHero;
use App\Models\MediaImage;
use App\Support\ClinicPage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomepageHeroController
{
    public function edit(): Response
    {
        $hero = HomepageHero::findOrFail(1);

        return Inertia::render('Staff/Hero', [
            'draft' => $hero->draft,
            'revision' => $hero->revision,
            'publishedRevision' => $hero->published_revision,
            'media' => fn () => MediaImage::library(),
        ]);
    }

    public function preview(): Response
    {
        return ClinicPage::render('hero');
    }

    public function update(Request $request): RedirectResponse
    {
        $rules = [
            'revision' => ['required', 'integer', 'min:1'],
            'copy' => ['required', 'array:en,fa,ps'],
            'slides' => ['required', 'array', 'list', 'min:1', 'max:8'],
            'slides.*' => ['required', 'array:id,image_id,copy'],
            'slides.*.id' => ['required', 'uuid', 'distinct:ignore_case'],
            'slides.*.image_id' => ['required', 'uuid', 'exists:media_images,id'],
            'slides.*.copy' => ['required', 'array:en,fa,ps'],
        ];

        foreach (['en', 'fa', 'ps'] as $language) {
            $copy = "copy.$language";
            $slide = "slides.*.copy.$language";
            $rules += [
                $copy => ['required', 'array:badge,primaryAction,secondaryAction,featuredLabel,featuredTitle,homeSummary,featuredText,stats'],
                "$copy.badge" => ['required', 'string', 'max:100'],
                "$copy.primaryAction" => ['required', 'string', 'max:60'],
                "$copy.secondaryAction" => ['required', 'string', 'max:60'],
                "$copy.featuredLabel" => ['required', 'string', 'max:60'],
                "$copy.featuredTitle" => ['required', 'string', 'max:120'],
                "$copy.homeSummary" => ['nullable', 'string', 'max:90'],
                "$copy.featuredText" => ['required', 'string', 'max:500'],
                "$copy.stats" => ['required', 'array', 'list', 'size:3'],
                "$copy.stats.*" => ['required', 'array:value,label'],
                "$copy.stats.*.value" => ['required', 'string', 'max:30'],
                "$copy.stats.*.label" => ['required', 'string', 'max:100'],
                $slide => ['required', 'array:title,subtitle,alt,image_id'],
                "$slide.title" => ['required', 'string', 'max:160'],
                "$slide.subtitle" => ['required', 'string', 'max:600'],
                "$slide.alt" => ['present', 'nullable', 'string', 'max:200'],
                "$slide.image_id" => ['present', 'nullable', 'uuid', 'exists:media_images,id'],
            ];
        }

        $data = $request->validate($rules);

        $slides = array_map(fn (array $slide) => [
            ...$slide,
            'id' => strtolower($slide['id']),
        ], $data['slides']);

        HomepageHero::saveDraft((int) $data['revision'], ['copy' => $data['copy'], 'slides' => $slides]);

        Inertia::flash('status', 'Hero draft saved.');

        return redirect()->route('admin.hero.edit');
    }

    public function publish(Request $request): RedirectResponse
    {
        $data = $request->validate(['revision' => ['required', 'integer', 'min:1']]);

        HomepageHero::publishDraft((int) $data['revision']);

        Inertia::flash('status', 'Hero published to the website.');

        return redirect()->route('admin.hero.edit');
    }
}
