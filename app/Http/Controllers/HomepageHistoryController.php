<?php

namespace App\Http\Controllers;

use App\Models\HomepageHistory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomepageHistoryController
{
    public function index(): Response
    {
        $history = HomepageHistory::query()->latest('id')->simplePaginate(20, [
            'id', 'section', 'event', 'revision', 'source_revision', 'actor_name', 'recorded_at',
        ]);
        $sections = [];
        foreach ($history->pluck('section')->unique() as $section) {
            $model = HomepageHistory::SECTIONS[$section];
            $sections[$section] = $model::findOrFail(1, ['revision', 'published_revision']);
        }

        return Inertia::render('Staff/History', [
            'history' => $history,
            'sections' => $sections,
        ]);
    }

    public function restore(Request $request, HomepageHistory $entry): RedirectResponse
    {
        abort_unless(in_array($entry->event, ['baseline', 'publish'], true), 404);
        $data = $request->validate(['revision' => ['required', 'integer', 'min:1']]);
        $model = HomepageHistory::SECTIONS[$entry->section];
        $model::saveDraft((int) $data['revision'], $entry->snapshot, $entry->revision);

        Inertia::flash('status', "Revision {$entry->revision} restored as a draft. Review it before publishing.");

        return redirect()->route("admin.{$entry->section}.edit");
    }
}
