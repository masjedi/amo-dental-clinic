<?php

namespace App\Http\Controllers;

use App\Models\HomepageAbout;
use App\Models\HomepageBranding;
use App\Models\HomepageGallery;
use App\Models\HomepageHero;
use App\Models\HomepageSeo;
use App\Models\HomepageServices;
use App\Models\MediaImage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class ClinicMediaController
{
    public function index(): Response
    {
        return Inertia::render('Staff/Media', [
            'media' => fn () => MediaImage::library(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->storeImage($request);
        Inertia::flash('status', 'Image uploaded to the Media Library.');

        return redirect()->route('admin.media.index');
    }

    public function storePortrait(Request $request): RedirectResponse
    {
        $image = $this->storeImage($request);
        Inertia::flash(['portraitImageId' => $image->id]);

        return redirect()->route('admin.about.edit');
    }

    public function storeServiceImage(Request $request): RedirectResponse
    {
        $image = $this->storeImage($request);
        Inertia::flash(['serviceImageId' => $image->id]);

        return redirect()->route('admin.services.edit');
    }

    public function storeBrandingImage(Request $request): RedirectResponse
    {
        $image = $this->storeImage($request);
        Inertia::flash(['brandingImageId' => $image->id]);

        return redirect()->route('admin.branding.edit');
    }

    public function storeSeoImage(Request $request): RedirectResponse
    {
        $image = $this->storeImage($request);
        Inertia::flash(['seoImageId' => $image->id]);

        return redirect()->route('admin.seo.edit');
    }

    private function storeImage(Request $request): MediaImage
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120', 'dimensions:max_width=6000,max_height=6000'],
        ]);

        $upload = $request->file('image');
        $path = $upload->store('clinic-media', 'local');

        if (! $path) {
            throw ValidationException::withMessages(['image' => 'Unable to store the image. Please try again.']);
        }

        try {
            return MediaImage::create([
                'name' => Str::limit($upload->getClientOriginalName(), 150, ''),
                'path' => $path,
            ]);
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($path);

            throw $exception;
        }
    }

    public function destroy(MediaImage $mediaImage): RedirectResponse
    {
        DB::transaction(function () use ($mediaImage): void {
            $hero = HomepageHero::query()->lockForUpdate()->findOrFail(1);
            $about = HomepageAbout::query()->lockForUpdate()->findOrFail(1);
            $services = HomepageServices::query()->lockForUpdate()->findOrFail(1);
            $gallery = HomepageGallery::query()->lockForUpdate()->findOrFail(1);
            if (in_array($mediaImage->id, HomepageGallery::imageIds($gallery->draft), true)
                || in_array($mediaImage->id, HomepageGallery::imageIds($gallery->published), true)) {
                throw ValidationException::withMessages([
                    'image' => 'Remove this image from the gallery and publish the change before deleting it.',
                ]);
            }

            $branding = HomepageBranding::query()->lockForUpdate()->findOrFail(1);
            $seo = HomepageSeo::query()->lockForUpdate()->findOrFail(1);

            if (in_array($mediaImage->id, HomepageHero::imageIds($hero->published), true)
                || in_array($mediaImage->id, HomepageAbout::imageIds($about->published), true)) {
                throw ValidationException::withMessages([
                    'image' => 'This image is on the published homepage. Publish a replacement before deleting it.',
                ]);
            }

            if (in_array($mediaImage->id, HomepageHero::imageIds($hero->draft), true)) {
                throw ValidationException::withMessages([
                    'image' => 'This image is used in the hero draft. Replace or remove it from the draft before deleting it.',
                ]);
            }

            if (in_array($mediaImage->id, HomepageAbout::imageIds($about->draft), true)) {
                throw ValidationException::withMessages([
                    'image' => 'This image is used in the About draft. Replace it there before deleting it.',
                ]);
            }

            if (in_array($mediaImage->id, HomepageServices::imageIds($services->draft), true)
                || in_array($mediaImage->id, HomepageServices::imageIds($services->published), true)) {
                throw ValidationException::withMessages([
                    'image' => 'This image is used by a service. Replace it in Services and publish the change before deleting it.',
                ]);
            }

            if (in_array($mediaImage->id, HomepageBranding::imageIds($branding->draft), true)
                || in_array($mediaImage->id, HomepageBranding::imageIds($branding->published), true)) {
                throw ValidationException::withMessages([
                    'image' => 'This image is used in Branding & Footer. Replace it there and publish the change before deleting it.',
                ]);
            }

            if (in_array($mediaImage->id, HomepageSeo::imageIds($seo->draft), true)
                || in_array($mediaImage->id, HomepageSeo::imageIds($seo->published), true)) {
                throw ValidationException::withMessages([
                    'image' => 'This image is used in SEO & Social Sharing. Select a replacement and publish the change before deleting it.',
                ]);
            }

            $mediaImage->delete();
        });

        if (! $mediaImage->bundled && ! Storage::disk('local')->delete($mediaImage->path)) {
            Log::warning('Could not remove the file for a deleted clinic image.', ['image_id' => $mediaImage->id]);
            Inertia::flash('status', 'Image removed from the library. Its stored file could not be removed.');
        } else {
            Inertia::flash('status', 'Image deleted.');
        }

        return redirect()->route('admin.media.index');
    }

    public function show(MediaImage $mediaImage): StreamedResponse
    {
        $published = $mediaImage->published_at !== null;
        abort_unless(! $mediaImage->bundled && ($published || Gate::allows('access-staff-dashboard')), 404);

        $disk = Storage::disk('local');
        abort_unless($disk->exists($mediaImage->path), 404);

        return $disk->response($mediaImage->path, headers: [
            'Cache-Control' => $published ? 'private, max-age=31536000, immutable' : 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
