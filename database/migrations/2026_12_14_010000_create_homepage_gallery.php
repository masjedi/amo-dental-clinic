<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('homepage_gallery', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->json('draft');
            $table->json('published');
            $table->unsignedInteger('revision');
            $table->unsignedInteger('published_revision');
        });

        DB::transaction(function (): void {
            $gallery = json_decode(file_get_contents(database_path('data/clinic-pages.json')), true, flags: JSON_THROW_ON_ERROR)['gallery'];
            $images = DB::table('media_images')->where('bundled', true)->whereNotNull('published_at')->pluck('id', 'path');
            $photos = [];
            foreach ($gallery['photos'] as $photo) {
                if ($id = $images[$photo['path']] ?? null) {
                    unset($photo['path']);
                    $photos[] = ['id' => (string) Str::uuid(), 'image_id' => $id, 'visible' => true, ...$photo];
                }
            }
            $snapshot = json_encode(['copy' => $gallery['copy'], 'photos' => $photos], JSON_THROW_ON_ERROR);
            DB::table('homepage_gallery')->insert([
                'id' => 1, 'draft' => $snapshot, 'published' => $snapshot, 'revision' => 1, 'published_revision' => 1,
            ]);
            DB::table('homepage_history')->insert([
                'section' => 'gallery', 'event' => 'baseline', 'revision' => 1, 'snapshot' => $snapshot,
            ]);
        });
    }

    public function down(): void
    {
        DB::table('homepage_history')->where('section', 'gallery')->delete();
        Schema::dropIfExists('homepage_gallery');
    }
};
