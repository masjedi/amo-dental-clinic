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
        $content = json_decode(file_get_contents(database_path('data/homepage-hero.json')), true, flags: JSON_THROW_ON_ERROR);

        Schema::create('media_images', function (Blueprint $table): void {
            $table->uuid('id')->primary();
            $table->string('name');
            $table->string('path')->unique();
            $table->boolean('bundled')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('homepage_heroes', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->json('draft');
            $table->json('published');
            $table->unsignedInteger('revision');
            $table->unsignedInteger('published_revision');
        });

        DB::transaction(function () use ($content): void {
            foreach ($content['slides'] as &$slide) {
                $imageId = (string) Str::uuid();
                DB::table('media_images')->insert([
                    'id' => $imageId,
                    'name' => pathinfo($slide['image'], PATHINFO_FILENAME),
                    'path' => $slide['image'],
                    'bundled' => true,
                    'published_at' => now(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                unset($slide['image']);
                $slide = ['id' => (string) Str::uuid(), 'image_id' => $imageId, 'copy' => $slide['copy']];
            }

            $snapshot = json_encode($content, JSON_THROW_ON_ERROR);
            DB::table('homepage_heroes')->insert([
                'id' => 1,
                'draft' => $snapshot,
                'published' => $snapshot,
                'revision' => 1,
                'published_revision' => 1,
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('homepage_heroes');
        Schema::dropIfExists('media_images');
    }
};
