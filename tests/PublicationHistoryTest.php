<?php

use App\Http\Controllers\HomepageHistoryController;
use App\Models\HomepageAbout;
use App\Models\HomepageHistory;
use App\Models\MediaImage;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

$app = require __DIR__.'/bootstrap.php';
foreach (glob(database_path('migrations/*.php')) as $migration) {
    (require $migration)->up();
}

function checkHistory(bool $condition, string $label): void
{
    if (! $condition) {
        throw new RuntimeException("FAIL $label");
    }
    echo "PASS $label".PHP_EOL;
}

Auth::setUser((new User())->forceFill(['id' => 17, 'name' => 'Test Editor', 'is_staff' => true]));
$controller = $app->make(HomepageHistoryController::class);
$request = fn (int $revision) => Request::create('/admin/history', 'POST', ['revision' => $revision]);
$initial = HomepageHistory::where('section', 'about')->sole();
$about = HomepageAbout::findOrFail(1);
checkHistory(HomepageHistory::count() === count(HomepageHistory::SECTIONS)
    && $initial->snapshot === $about->published && $initial->event === 'baseline'
    && $initial->actor_id === null && $initial->recorded_at === null, 'Import starts with the existing live versions');

$portrait = MediaImage::create(['name' => 'Test portrait', 'path' => 'test-portrait.jpg']);
$next = [...$about->draft, 'portrait_id' => $portrait->id];
HomepageAbout::saveDraft(1, $next);

// Force the history write to fail after the publication and image writes.
DB::statement("CREATE TRIGGER reject_history BEFORE INSERT ON homepage_history
    BEGIN SELECT RAISE(ABORT, 'forced history failure'); END");
try {
    HomepageAbout::publishDraft(2);
    throw new RuntimeException('History failure did not prevent publication');
} catch (QueryException $error) {
    checkHistory(str_contains($error->getMessage(), 'forced history failure')
        && $about->refresh()->published_revision === 1 && $about->published === $initial->snapshot
        && $portrait->refresh()->published_at === null, 'Failed audit insert rolls back live content and image exposure');
}
DB::statement('DROP TRIGGER reject_history');

HomepageAbout::publishDraft(2);
HomepageAbout::publishDraft(2);
$published = HomepageHistory::where('event', 'publish')->sole();
checkHistory($published->section === 'about' && $published->revision === 2
    && $published->snapshot === $next && $published->actor_id === 17
    && $published->actor_name === 'Test Editor' && $published->recorded_at !== null
    && $portrait->refresh()->published_at !== null, 'Publishing twice records one attributed snapshot');

try {
    $controller->restore($request(1), $initial);
    throw new RuntimeException('Stale revision accepted');
} catch (ValidationException $error) {
    checkHistory(isset($error->errors()['revision']) && $about->refresh()->draft === $next
        && ! HomepageHistory::where('event', 'restore')->exists(), 'Stale restore preserves newer edits');
}

$response = $controller->restore($request(2), $initial);
$restore = HomepageHistory::where('event', 'restore')->sole();
checkHistory($response->getTargetUrl() === route('admin.about.edit')
    && $about->refresh()->draft === $initial->snapshot && $about->revision === 3
    && $about->published === $next && $about->published_revision === 2
    && $restore->actor_id === 17 && $restore->revision === 3 && $restore->source_revision === 1,
    'Restore is attributed and changes only the draft');

HomepageAbout::publishDraft(3);
$portrait->delete();
try {
    $controller->restore($request(3), $published);
    throw new RuntimeException('Restore accepted a missing image');
} catch (ValidationException $error) {
    checkHistory(isset($error->errors()['image']) && $about->refresh()->revision === 3
        && $about->draft === $initial->snapshot && $about->published === $initial->snapshot
        && HomepageHistory::where('event', 'restore')->count() === 1, 'Deleted media cannot break a draft on restore');
}
