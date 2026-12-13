<?php

use Illuminate\Contracts\Console\Kernel;
use Illuminate\Support\Facades\DB;

require __DIR__.'/../vendor/autoload.php';

$app = require __DIR__.'/../bootstrap/app.php';
$app->useEnvironmentPath(__DIR__);
$app->make(Kernel::class)->bootstrap();
set_exception_handler(function (Throwable $error): void {
    fwrite(STDERR, $error.PHP_EOL);
    exit(1);
});
config([
    'database.default' => 'section_test',
    'database.connections.section_test' => ['driver' => 'sqlite', 'database' => ':memory:'],
    'session.driver' => 'array',
    'cache.default' => 'array',
]);
if (DB::connection()->getDriverName() !== 'sqlite' || DB::connection()->getDatabaseName() !== ':memory:') {
    throw new RuntimeException('Tests require an isolated in-memory database.');
}

return $app;
