<?php

namespace App\Http\Controllers;

use App\Models\GoogleReview;
use App\Support\GoogleBusinessProfile;
use DomainException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class GoogleReviewController
{
    public function index(Request $request): Response
    {
        $status = $request->query('status');
        $status = in_array($status, ['pending', 'approved', 'rejected'], true) ? $status : null;
        $counts = GoogleReview::current()->groupBy('status')->selectRaw('status, count(*) as total')
            ->pluck('total', 'status');
        $syncedAt = GoogleReview::current()->max('synced_at');
        $reviews = GoogleReview::current()->when($status, fn ($query) => $query->where('status', $status))
            ->latest('posted_at')->latest('id')->paginate(15)->appends(['status' => $status])
            ->through(fn (GoogleReview $review) => $review->display() + [
                'status' => $review->status,
                'revision' => $review->revision,
            ]);

        return Inertia::render('Staff/GoogleReviews', [
            'configured' => GoogleBusinessProfile::location() !== null,
            'missingSettings' => GoogleBusinessProfile::missingSettings(),
            'reviews' => $reviews,
            'counts' => $counts,
            'filter' => $status,
            'syncedAt' => $syncedAt ? Carbon::parse($syncedAt)->toISOString() : null,
        ]);
    }

    public function sync(): RedirectResponse
    {
        try {
            $count = GoogleReview::syncFromGoogle();
        } catch (DomainException $error) {
            throw ValidationException::withMessages(['sync' => $error->getMessage()]);
        }

        Inertia::flash('status', "Synced $count Google reviews. New and edited reviews need approval.");

        return redirect()->route('admin.google-reviews.index');
    }

    public function moderate(Request $request, int $review): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:approved,rejected'],
            'revision' => ['required', 'integer', 'min:1'],
        ]);

        $updated = GoogleReview::current()->whereKey($review)->where('revision', $data['revision'])
            ->update([
                'status' => $data['status'],
                'revision' => DB::raw('revision + 1'),
                'moderated_by' => $request->user()->id,
                'moderated_at' => now(),
            ]);
        if (! $updated) {
            throw ValidationException::withMessages([
                'revision' => 'This review has changed or is no longer available. Check the list and try again.',
            ]);
        }
        Inertia::flash('status', $data['status'] === 'approved'
            ? 'Review approved and published on the website.'
            : 'Review hidden from the website.');

        return back();
    }

    public function published(Request $request): array
    {
        $data = $request->validate(['page' => ['required', 'integer', 'min:1', 'max:1000000']]);

        return GoogleReview::publicPage((int) $data['page']);
    }
}
