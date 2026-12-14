<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\User;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpFoundation\Response;

$app = require __DIR__.'/bootstrap.php';
$app['env'] = 'testing';
config(['app.key' => 'base64:'.base64_encode(random_bytes(32)), 'google-reviews.location_id' => null]);
foreach (glob(database_path('migrations/*.php')) as $migration) {
    (require $migration)->up();
}

function checkReviews(bool $condition, string $label): void
{
    if (! $condition) {
        throw new RuntimeException("FAIL $label");
    }
    echo "PASS $label".PHP_EOL;
}

function visitReviews(string $method, string $url, array $data = []): Response
{
    $request = Request::create($url, $method, $data);
    $request->headers->set('Accept', 'application/json');
    $request->headers->set('X-Inertia', 'true');
    $request->headers->set('X-Inertia-Version', (string) app(HandleInertiaRequests::class)->version($request));
    return app(Kernel::class)->handle($request);
}

function reviewProps(string $path): array
{
    $response = visitReviews('GET', $path);
    if (! $response->isOk()) {
        throw new RuntimeException("GET $path failed with ".$response->getStatusCode().' '.$response->getContent());
    }
    return json_decode($response->getContent(), true, flags: JSON_THROW_ON_ERROR)['props'];
}

$admin = '/admin/google-reviews';
checkReviews(visitReviews('GET', $admin)->getStatusCode() === 401, 'Guests cannot list reviews');
Auth::setUser((new User())->forceFill(['id' => 7, 'is_staff' => false]));
checkReviews(visitReviews('GET', $admin)->getStatusCode() === 403
    && visitReviews('POST', "$admin/sync")->getStatusCode() === 403
    && visitReviews('PATCH', "$admin/1")->getStatusCode() === 403, 'Only staff can list, sync or moderate');
Auth::setUser((new User())->forceFill(['id' => 8, 'name' => 'Staff', 'is_staff' => true]));
Http::preventStrayRequests();
config(['google-reviews' => ['client_id' => 'existing-client', 'client_secret' => 'existing-secret', 'account_id' => '123']]);
$setup = reviewProps($admin);
checkReviews(array_key_exists('pendingGoogleReviews', reviewProps('/admin'))
    && reviewProps('/admin')['pendingGoogleReviews'] === null, 'Dashboard disables review polling until Google is connected');
checkReviews(! $setup['configured'] && reviewProps('/')['googleReviews']['items'] === [],
    'Missing configuration is actionable in the dashboard and invisible on the website');
checkReviews(($setup['missingSettings'] ?? []) === ['GOOGLE_BUSINESS_REFRESH_TOKEN', 'GOOGLE_BUSINESS_LOCATION_ID']
    && ! str_contains(json_encode($setup), 'existing-secret'), 'Setup identifies only missing keys and never reveals values');

config(['google-reviews' => [
    'account_id' => '123', 'location_id' => '456', 'client_id' => 'client',
    'client_secret' => 'test-secret', 'refresh_token' => 'test-refresh',
]]);
$first = [
    'reviewId' => 'first', 'reviewer' => ['displayName' => 'First reviewer'],
    'comment' => 'Visible only after approval', 'starRating' => 'FOUR',
    'createTime' => '2026-12-10T08:00:00.000000001Z', 'updateTime' => '2026-12-10T08:00:00Z',
];
$second = [
    'reviewId' => 'second', 'reviewer' => ['isAnonymous' => true, 'displayName' => 'Private'],
    'starRating' => 'TWO', 'createTime' => '2026-12-01T12:00:00Z',
];
$lastPage = [$second];
$fail = false;
$empty = false;
Http::fake(function (ClientRequest $request) use (&$first, &$lastPage, &$fail, &$empty) {
    if ($request->url() === 'https://oauth2.googleapis.com/token' && $request->method() === 'POST'
        && $request['refresh_token'] === 'test-refresh' && $request['grant_type'] === 'refresh_token') {
        return Http::response(['access_token' => 'test-access']);
    }
    if (! str_starts_with($request->url(), 'https://mybusiness.googleapis.com/v4/accounts/123/locations/456/reviews?')
        || $request->method() !== 'GET' || ! $request->hasHeader('Authorization', 'Bearer test-access')) {
        throw new RuntimeException('Unexpected request');
    }
    if ($empty) {
        return Http::response(['totalReviewCount' => 0]);
    }
    $count = count($lastPage) + 1;
    if (! isset($request['pageToken'])) {
        return Http::response(['reviews' => [$first], 'totalReviewCount' => $count, 'nextPageToken' => 'more']);
    }
    if ($request['pageToken'] !== 'more' || $fail) {
        return Http::response(['error' => 'private upstream details'], 503);
    }
    return Http::response(['reviews' => $lastPage, 'totalReviewCount' => $count]);
});

$autoSync = Artisan::call('clinic:sync-google-reviews');
$schedule = collect(app(Schedule::class)->events())->first(
    fn ($event) => str_contains($event->command ?? '', 'clinic:sync-google-reviews')
);
checkReviews($schedule?->expression === '* * * * *', 'Google reviews are scheduled every minute');
checkReviews($autoSync === 0
    && reviewProps('/admin')['pendingGoogleReviews'] === 2
    && reviewProps('/')['googleReviews']['items'] === [], 'New reviews reach the staff dashboard privately without manual sync');
$sync = visitReviews('POST', "$admin/sync");
$list = reviewProps($admin);
[$one, $two] = $list['reviews']['data'];
checkReviews($sync->isRedirect() && $list['reviews']['total'] === 2
    && $one['status'] === 'pending' && $one['rating'] === 4 && $two['name'] === null
    && $two['comment'] === null && ! str_contains(json_encode($list), 'test-')
    && ! str_contains(json_encode(DB::table('google_reviews')->get()), 'Visible only')
    && reviewProps('/')['googleReviews']['items'] === [], 'All pages import privately, including anonymous ratings without comments');

$decide = fn (array $row, string $status) => visitReviews('PATCH', "$admin/{$row['id']}", [
    'status' => $status, 'revision' => $row['revision'], 'comment' => 'forged',
]);
checkReviews($decide($one, 'invalid')->getStatusCode() === 422 && $decide($two, 'rejected')->isRedirect()
    && reviewProps('/')['googleReviews']['items'] === [], 'Invalid and rejected decisions never publish');
checkReviews($decide($one, 'approved')->isRedirect() && $decide($one, 'rejected')->getStatusCode() === 422,
    'A stale dashboard cannot overwrite a newer decision');
$public = reviewProps('/')['googleReviews'];
checkReviews(count($public['items']) === 1 && $public['items'][0]['comment'] === $first['comment']
    && ! array_intersect(['status', 'revision', 'moderated_by', 'reviewId'], array_keys($public['items'][0]))
    && reviewProps("$admin?status=rejected")['reviews']['total'] === 1, 'Public data contains only approved original content and staff can filter rejected reviews');

checkReviews(Artisan::call('clinic:sync-google-reviews') === 0
    && reviewProps('/')['googleReviews'] === $public && reviewProps($admin)['reviews']['total'] === 2
    && reviewProps('/admin')['pendingGoogleReviews'] === 0
    && reviewProps("$admin?status=rejected")['reviews']['data'][0]['id'] === $two['id'],
    'Scheduled sync preserves decisions and keeps rejected reviews in the dashboard');
$approved = reviewProps($admin)['reviews']['data'][0];
$first['comment'] = 'Changed private text';
$fail = true;
$failedSync = visitReviews('POST', "$admin/sync");
checkReviews($failedSync->getStatusCode() === 422 && ! str_contains($failedSync->getContent(), 'private upstream')
    && reviewProps('/')['googleReviews'] === $public, 'Failure on a later Google page leaves the last complete sync intact');
$fail = false;
$lastPage = [];
Artisan::call('clinic:sync-google-reviews');
$changed = reviewProps($admin)['reviews'];
checkReviews($changed['total'] === 1 && $changed['data'][0]['status'] === 'pending'
    && reviewProps('/admin')['pendingGoogleReviews'] === 1
    && $decide($approved, 'approved')->getStatusCode() === 422 && reviewProps('/')['googleReviews']['items'] === [],
    'Edits need fresh approval and removed Google reviews disappear');
$decide($changed['data'][0], 'approved');
$decide(reviewProps($admin)['reviews']['data'][0], 'rejected');
checkReviews(reviewProps('/')['googleReviews']['items'] === [], 'Staff can immediately take an approved review off the site');
$decide(reviewProps($admin)['reviews']['data'][0], 'approved');
config(['google-reviews.location_id' => '999']);
checkReviews(reviewProps('/')['googleReviews']['items'] === [] && reviewProps($admin)['reviews']['total'] === 0,
    'Approvals cannot follow a different clinic location');
config(['google-reviews.location_id' => '456']);
Carbon::setTestNow(now()->addDays(2));
checkReviews(reviewProps('/')['googleReviews']['items'] === [], 'Expired content is hidden even if the scheduler is offline');
$fail = true;
checkReviews(Artisan::call('clinic:sync-google-reviews') === 1 && DB::table('google_reviews')->whereNotNull('content')->doesntExist(),
    'The scheduled cleanup erases expired content even when Google is unavailable');
$fail = false;
$lastPage = array_map(fn ($id) => ['reviewId' => "more-$id", 'comment' => "Extra $id"] + $second, range(1, 16));
Artisan::call('clinic:sync-google-reviews');
$page = reviewProps($admin);
checkReviews($page['reviews']['total'] === 17 && count(reviewProps("$admin?page=2")['reviews']['data']) === 2
    && $page['reviews']['data'][0]['status'] === 'approved', 'Dashboard pagination and decisions survive a refresh after expiry');
foreach (array_slice($page['reviews']['data'], 1, 3) as $extra) {
    $decide($extra, 'approved');
}
$initial = reviewProps('/')['googleReviews'];
$next = json_decode(visitReviews('GET', '/google-reviews?page=2')->getContent(), true);
checkReviews(count($initial['items']) === 3 && $initial['nextPage'] === 2 && count($next['items']) === 1
    && $next['nextPage'] === null && count(array_unique(array_column([...$initial['items'], ...$next['items']], 'id'))) === 4,
    'Only approved reviews are available across public pages');
checkReviews(str_ends_with($page['syncedAt'], 'Z'), 'Sync time includes its UTC timezone for display in Kabul');
config(['google-reviews.read_url' => 'javascript:alert(1)', 'google-reviews.write_url' => 'https://g.page/r/example/review']);
$links = reviewProps('/')['googleReviews'];
checkReviews($links['readUrl'] === null && $links['writeUrl'] === 'https://g.page/r/example/review',
    'Only HTTPS links can appear in public review actions');
$empty = true;
checkReviews(Artisan::call('clinic:sync-google-reviews') === 0 && reviewProps($admin)['reviews']['total'] === 0
    && reviewProps('/')['googleReviews']['items'] === [], 'A successful empty Google response removes all public reviews');
