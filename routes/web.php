<?php

use App\Http\Controllers\ClinicController;
use App\Http\Controllers\ClinicMediaController;
use App\Http\Controllers\GoogleReviewController;
use App\Http\Controllers\HomepageAboutController;
use App\Http\Controllers\HomepageBrandingController;
use App\Http\Controllers\HomepageContactController;
use App\Http\Controllers\HomepageGalleryController;
use App\Http\Controllers\HomepageHeroController;
use App\Http\Controllers\HomepageHistoryController;
use App\Http\Controllers\HomepageSeoController;
use App\Http\Controllers\HomepageServicesController;
use App\Http\Controllers\StaffSessionController;
use App\Models\GoogleReview;
use App\Support\GoogleBusinessProfile;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Middleware\EncryptHistory;

Route::get('/', ClinicController::class)->name('home');
Route::get('/about', ClinicController::class)->name('clinic.about');
Route::get('/services/{slug?}', ClinicController::class)->name('clinic.services');
Route::get('/gallery', ClinicController::class)->name('clinic.gallery');
Route::get('/contact', ClinicController::class)->name('clinic.contact');
Route::get('/google-reviews', [GoogleReviewController::class, 'published'])->name('google-reviews.published');
Route::get('/clinic-media/{mediaImage}', [ClinicMediaController::class, 'show'])
    ->whereUuid('mediaImage')
    ->name('clinic.media.show');

Route::prefix('admin')->group(function (): void {
    Route::middleware('guest')->group(function (): void {
        Route::get('/login', [StaffSessionController::class, 'create'])->name('login');
        Route::post('/login', [StaffSessionController::class, 'store'])
            ->middleware('throttle:30,1')
            ->name('admin.login.store');
    });

    Route::middleware('auth')->group(function (): void {
        Route::post('/logout', [StaffSessionController::class, 'destroy'])->name('admin.logout');

        Route::middleware(['can:access-staff-dashboard', EncryptHistory::class, 'cache.headers:private;no_store'])
            ->group(function (): void {
                Route::get('/', fn () => Inertia::render('Staff/Dashboard', [
                    'pendingGoogleReviews' => fn () => GoogleBusinessProfile::location()
                        ? GoogleReview::current()->where('status', 'pending')->count()
                        : null,
                ]))->name('admin.dashboard');
                Route::get('/google-reviews', [GoogleReviewController::class, 'index'])->name('admin.google-reviews.index');
                Route::post('/google-reviews/sync', [GoogleReviewController::class, 'sync'])
                    ->middleware('throttle:5,1')
                    ->name('admin.google-reviews.sync');
                Route::patch('/google-reviews/{review}', [GoogleReviewController::class, 'moderate'])
                    ->whereNumber('review')
                    ->name('admin.google-reviews.moderate');
                Route::get('/history', [HomepageHistoryController::class, 'index'])->name('admin.history.index');
                Route::post('/history/{entry}/restore', [HomepageHistoryController::class, 'restore'])
                    ->whereNumber('entry')
                    ->name('admin.history.restore');

                Route::get('/hero', [HomepageHeroController::class, 'edit'])->name('admin.hero.edit');
                Route::put('/hero', [HomepageHeroController::class, 'update'])->name('admin.hero.update');
                Route::get('/hero/preview', [HomepageHeroController::class, 'preview'])->name('admin.hero.preview');
                Route::post('/hero/publish', [HomepageHeroController::class, 'publish'])->name('admin.hero.publish');
                Route::get('/about', [HomepageAboutController::class, 'edit'])->name('admin.about.edit');
                Route::put('/about', [HomepageAboutController::class, 'update'])->name('admin.about.update');
                Route::post('/about/portrait', [ClinicMediaController::class, 'storePortrait'])->name('admin.about.portrait');
                Route::get('/about/preview', [HomepageAboutController::class, 'preview'])->name('admin.about.preview');
                Route::post('/about/publish', [HomepageAboutController::class, 'publish'])->name('admin.about.publish');
                Route::get('/gallery', [HomepageGalleryController::class, 'edit'])->name('admin.gallery.edit');
                Route::put('/gallery', [HomepageGalleryController::class, 'update'])->name('admin.gallery.update');
                Route::get('/gallery/preview', [HomepageGalleryController::class, 'preview'])->name('admin.gallery.preview');
                Route::post('/gallery/publish', [HomepageGalleryController::class, 'publish'])->name('admin.gallery.publish');

                Route::get('/services', [HomepageServicesController::class, 'edit'])->name('admin.services.edit');
                Route::put('/services', [HomepageServicesController::class, 'update'])->name('admin.services.update');
                Route::post('/services/image', [ClinicMediaController::class, 'storeServiceImage'])->name('admin.services.image');
                Route::get('/services/preview/{slug?}', [HomepageServicesController::class, 'preview'])->name('admin.services.preview');
                Route::post('/services/publish', [HomepageServicesController::class, 'publish'])->name('admin.services.publish');
                Route::get('/contact', [HomepageContactController::class, 'edit'])->name('admin.contact.edit');
                Route::put('/contact', [HomepageContactController::class, 'update'])->name('admin.contact.update');
                Route::get('/contact/preview', [HomepageContactController::class, 'preview'])->name('admin.contact.preview');
                Route::post('/contact/publish', [HomepageContactController::class, 'publish'])->name('admin.contact.publish');
                Route::get('/branding', [HomepageBrandingController::class, 'edit'])->name('admin.branding.edit');
                Route::put('/branding', [HomepageBrandingController::class, 'update'])->name('admin.branding.update');
                Route::post('/branding/image', [ClinicMediaController::class, 'storeBrandingImage'])->name('admin.branding.image');
                Route::get('/branding/preview', [HomepageBrandingController::class, 'preview'])->name('admin.branding.preview');
                Route::post('/branding/publish', [HomepageBrandingController::class, 'publish'])->name('admin.branding.publish');
                Route::get('/seo', [HomepageSeoController::class, 'edit'])->name('admin.seo.edit');
                Route::put('/seo', [HomepageSeoController::class, 'update'])->name('admin.seo.update');
                Route::post('/seo/image', [ClinicMediaController::class, 'storeSeoImage'])->name('admin.seo.image');
                Route::get('/seo/preview', [HomepageSeoController::class, 'preview'])->name('admin.seo.preview');
                Route::post('/seo/publish', [HomepageSeoController::class, 'publish'])->name('admin.seo.publish');
                Route::get('/media', [ClinicMediaController::class, 'index'])->name('admin.media.index');
                Route::post('/media', [ClinicMediaController::class, 'store'])->name('admin.media.store');
                Route::delete('/media/{mediaImage}', [ClinicMediaController::class, 'destroy'])
                    ->whereUuid('mediaImage')
                    ->name('admin.media.destroy');
            });
    });
});
