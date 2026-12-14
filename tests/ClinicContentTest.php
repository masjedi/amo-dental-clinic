<?php

use App\Models\HomepageContact;
use App\Models\HomepageHero;
use App\Models\HomepageHistory;
use App\Models\HomepageServices;
use App\Http\Controllers\HomepageContactController;
use App\Http\Controllers\HomepageHeroController;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

$app = require __DIR__.'/bootstrap.php';
foreach (glob(database_path('migrations/*.php')) as $migration) {
    (require $migration)->up();
}

function verifyClinic(bool $condition, string $message): void
{
    if (! $condition) {
        throw new RuntimeException($message);
    }
    echo "PASS $message".PHP_EOL;
}

$catalog = HomepageServices::findOrFail(1);
$published = $catalog->published;
$published['copy']['en']['title'] = "A more curated way to explore the clinic's treatments";
$draft = $published;
$draft['copy']['en']['title'] = 'An editor’s title';
$draft['services'][0]['visible'] = false;
$catalog->forceFill(['published' => $published, 'draft' => $draft, 'revision' => 3])->save();
$hero = HomepageHero::findOrFail(1);
$copy = $hero->draft;
$copy['copy']['en']['stats'][0] = ['value' => '20+', 'label' => 'Specialized services'];
$copy['copy']['fa']['stats'][0] = ['value' => '13+', 'label' => 'Custom'];
$hero->forceFill(['draft' => $copy, 'published' => $copy])->save();

$upgrade = require database_path('migrations/2026_12_14_000000_refresh_clinic_content.php');
$upgrade->up();
$catalog->refresh();
verifyClinic($catalog->published['copy']['en']['title'] === 'Find a treatment'
    && $catalog->draft === $draft && $catalog->published['services'][0]['visible']
    && $catalog->revision > $catalog->published_revision, 'Upgrading the site keeps pending services private');
verifyClinic(HomepageHistory::where('section', 'services')->latest('id')->first()->snapshot === $catalog->published,
    'The content update records only the public snapshot');
$hero->refresh();
verifyClinic($hero->published['copy']['en']['stats'][0]['value'] === '{count}'
    && $hero->draft['copy']['fa']['stats'][0] === $copy['copy']['fa']['stats'][0], 'Convert the old count and keep custom highlights');
$upgrade->up();
verifyClinic($catalog->refresh()->revision === 5 && $hero->refresh()->revision === 2, 'Reapplying creates no new revisions');

$editor = $app->make(HomepageHeroController::class);
$payload = $hero->draft + ['revision' => $hero->revision];
$payload['copy']['fa']['homeSummary'] = str_repeat('د', 91);
try {
    $editor->update(Request::create('/admin/hero', 'PUT', $payload));
    throw new RuntimeException('Overlong homepage summary accepted');
} catch (ValidationException $error) {
    verifyClinic(isset($error->errors()['copy.fa.homeSummary']), 'Homepage summary is limited to 90 characters');
}
$payload['copy']['fa']['homeSummary'] = str_repeat('د', 90);
$editor->update(Request::create('/admin/hero', 'PUT', $payload));
verifyClinic($hero->refresh()->draft['copy']['fa']['homeSummary'] === $payload['copy']['fa']['homeSummary']
    && $hero->draft['copy']['fa']['featuredText'] === $copy['copy']['fa']['featuredText']
    && ! isset($hero->published['copy']['fa']['homeSummary']), 'A summary draft preserves About text and stays private');

$contact = HomepageContact::findOrFail(1);
$controller = $app->make(HomepageContactController::class);
$payload = $contact->draft + ['revision' => $contact->revision];
$payload['hours']['closes'] = '07:00';
try {
    $controller->update(Request::create('/admin/contact', 'PUT', $payload));
    throw new RuntimeException('Closing before opening should fail');
} catch (ValidationException $error) {
    verifyClinic(isset($error->errors()['hours.closes']), 'Opening hours must be ordered');
}
$payload['hours']['closes'] = '17:00';
$controller->update(Request::create('/admin/contact', 'PUT', $payload));
verifyClinic($contact->refresh()->draft['hours']['closes'] === '17:00'
    && $contact->published['hours'] === HomepageContact::DEFAULT_HOURS, 'Changing hours requires publication');
