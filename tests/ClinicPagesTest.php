<?php

use App\Http\Controllers\HomepageGalleryController;
use App\Http\Controllers\HomepageServicesController;
use App\Http\Middleware\HandleInertiaRequests;
use App\Models\HomepageGallery;
use App\Models\HomepageHistory;
use App\Models\HomepageServices;
use App\Models\User;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

$app = require __DIR__.'/bootstrap.php';
$app['env'] = 'testing';
config(['app.key' => 'base64:'.base64_encode(random_bytes(32))]);
foreach (glob(database_path('migrations/*.php')) as $migration) {
    (require $migration)->up();
}

function checkPage(bool $condition, string $label): void
{
    if (! $condition) {
        throw new RuntimeException("FAIL $label");
    }
    echo "PASS $label".PHP_EOL;
}

function getClinicPage(string $url, bool $html = false): Response
{
    $request = Request::create($url);
    if (! $html) {
        $request->headers->set('Accept', 'application/json');
        $request->headers->set('X-Inertia', 'true');
        $request->headers->set('X-Inertia-Version', (string) app(HandleInertiaRequests::class)->version($request));
    }

    return app(Kernel::class)->handle($request);
}

function pageProps(string $url): array
{
    $response = getClinicPage($url);
    if (! $response->isOk()) {
        throw new RuntimeException("GET $url failed with ".$response->getStatusCode());
    }

    return json_decode($response->getContent(), true, flags: JSON_THROW_ON_ERROR)['props'];
}

foreach (['about', 'services', 'contact', 'gallery'] as $name) {
    $props = pageProps("/$name?lang=fa");
    checkPage($props['page'] === $name && $props['seo']['language'] === 'fa'
        && str_ends_with($props['seo']['urls']['ps'], "/$name?lang=ps"), "$name has localized canonical URLs");
}

$catalog = pageProps('/services')['serviceCatalog']['services'];
$slugs = array_column($catalog, 'slug');
checkPage(count(array_unique($slugs)) === 13 && in_array('teeth-whitening', $slugs, true), 'Legacy services have distinct readable URLs');
$detail = getClinicPage('/services/teeth-whitening?lang=ps', true);
checkPage($detail->isOk() && str_contains($detail->getContent(), 'lang="ps" dir="rtl"')
    && str_contains($detail->getContent(), 'rel="canonical"')
    && str_contains($detail->getContent(), '/services/teeth-whitening?lang=ps"')
    && ! str_contains($detail->getContent(), '+93-XXX'), 'Direct treatment refresh returns localized sharing metadata');
checkPage(getClinicPage('/services/unknown')->getStatusCode() === 404
    && getClinicPage('/admin/services/preview/gum-care')->getStatusCode() === 401
    && getClinicPage('/admin/gallery/preview')->getStatusCode() === 401, 'Unknown pages and private previews are protected');

$services = HomepageServices::withPageFields(HomepageServices::findOrFail(1)->draft);
$services['revision'] = 1;
$services['services'][0]['slug'] = $slugs[1];
$editor = app(HomepageServicesController::class);
try {
    $editor->update(Request::create('/admin/services', 'PUT', $services));
    throw new RuntimeException('Duplicate slug accepted');
} catch (ValidationException $error) {
    checkPage(isset($error->errors()['services.0.slug']), 'Duplicate service URLs are rejected');
}
$services['services'][0]['slug'] = 'updated-care';
$services['services'][0]['copy']['en']['expectations'] = 'Draft instructions';
$services['services'][1]['visible'] = false;
$editor->update(Request::create('/admin/services', 'PUT', $services));
checkPage(getClinicPage('/services/updated-care')->getStatusCode() === 404
    && ! str_contains(getClinicPage('/services/gum-care')->getContent(), 'Draft instructions'), 'Unpublished details stay private');

$gallery = HomepageGallery::findOrFail(1)->draft;
$gallery['revision'] = 1;
$gallery['photos'][0]['captions']['en'] = 'Draft caption';
$gallery['photos'][1]['visible'] = false;
app(HomepageGalleryController::class)->update(Request::create('/admin/gallery', 'PUT', $gallery));
checkPage(count(pageProps('/gallery')['galleryContent']['photos']) === 4
    && ! str_contains(getClinicPage('/')->getContent(), 'Draft caption'), 'Gallery drafts stay out of the public pages');

Auth::setUser((new User())->forceFill(['id' => 7, 'name' => 'Editor', 'is_staff' => true]));
$preview = pageProps('/admin/services/preview/updated-care');
checkPage($preview['servicesPreview'] && $preview['serviceCatalog']['services'][0]['copy']['en']['expectations'] === 'Draft instructions'
    && ! isset($preview['seo']), 'Staff can preview treatment details before publishing');
checkPage(pageProps('/admin/gallery/preview')['galleryContent']['photos'][0]['captions']['en'] === 'Draft caption',
    'Staff can preview gallery changes');

HomepageGallery::publishDraft(2);
HomepageServices::publishDraft(2);
checkPage(count(pageProps('/gallery')['galleryContent']['photos']) === 3
    && HomepageHistory::where('section', 'gallery')->where('event', 'publish')->count() === 1,
    'Gallery publication respects visibility and records a history entry');
checkPage(getClinicPage('/services/dental-fillings')->getStatusCode() === 404
    && pageProps('/services/updated-care')['slug'] === 'updated-care', 'Publishing activates new URLs and hides private services');
