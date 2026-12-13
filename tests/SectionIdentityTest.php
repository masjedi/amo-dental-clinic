<?php

// Run with php tests/SectionIdentityTest.php. All changes stay in memory.
use App\Http\Controllers\HomepageHeroController;
use App\Http\Controllers\HomepageServicesController;
use App\Models\HomepageHero;
use App\Models\HomepageServices;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

$app = require __DIR__.'/bootstrap.php';

(require database_path('migrations/2026_12_12_010000_create_homepage_hero_and_media.php'))->up();
(require database_path('migrations/2026_12_12_030000_create_homepage_services.php'))->up();

$failed = 0;
$cases = [
    ['hero', 'slides', HomepageHero::class, HomepageHeroController::class],
    ['services', 'services', HomepageServices::class, HomepageServicesController::class],
];

foreach ($cases as [$section, $list, $model, $controller]) {
    $original = $model::findOrFail(1);
    $id = 'a4d8f310-10a5-45d1-b6bf-ec79cf73bf16';

    foreach (['identical' => $id, 'mixed case' => strtoupper($id)] as $case => $secondId) {
        $payload = $original->draft;
        $payload['revision'] = $original->revision;
        $payload[$list][0]['id'] = $id;
        $payload[$list][1]['id'] = $secondId;
        $request = Request::create("/admin/$section", 'PUT', $payload);
        $rejected = false;

        try {
            $app->make($controller)->update($request);
        } catch (ValidationException $exception) {
            $rejected = isset($exception->errors()["$list.1.id"]);
        }

        $current = $model::findOrFail(1);
        $passed = $rejected && $current->revision === $original->revision && $current->draft === $original->draft;
        if (! $passed) {
            $failed++;
        }

        echo ($passed ? 'PASS' : 'FAIL')." $section rejects $case duplicate UUIDs without saving".PHP_EOL;
    }
    // Simulate records saved by the previous validators, including a pending services edit.
    $published = $original->published;
    $published[$list][0]['id'] = $id;
    $published[$list][1]['id'] = $section === 'hero' ? strtoupper($id) : $id;
    $draft = $published;
    if ($section === 'services') {
        $draft[$list][1]['copy']['en']['title'] = 'Unpublished title';
        $original->revision++;
    }
    $original->published = $published;
    $original->draft = $draft;
    $original->save();

    $repair = require database_path('migrations/2026_12_12_070000_repair_homepage_item_ids.php');
    $repair->up();
    $fixed = $model::findOrFail(1);
    $newId = $fixed->draft[$list][1]['id'];
    $draft[$list][1]['id'] = $published[$list][1]['id'] = $newId;
    $repair->up();
    $passed = Str::isUuid($newId) && strtolower($newId) !== $id
        && $fixed->draft === $draft && $fixed->published === $published
        && $fixed->revision === $original->revision + 1
        && $fixed->published_revision === ($section === 'hero' ? 2 : 1)
        && $fixed->getAttributes() === $model::findOrFail(1)->getAttributes();
    if (! $passed) {
        $failed++;
    }
    echo ($passed ? 'PASS' : 'FAIL')." $section repairs duplicate IDs once and preserves both versions".PHP_EOL;
}

exit($failed === 0 ? 0 : 1);
