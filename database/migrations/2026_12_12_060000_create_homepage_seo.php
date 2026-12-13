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
        $content = json_decode(file_get_contents(database_path('data/homepage-seo.json')), true, flags: JSON_THROW_ON_ERROR);

        Schema::create('homepage_seo', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->json('draft');
            $table->json('published');
            $table->unsignedInteger('revision');
            $table->unsignedInteger('published_revision');
        });

        DB::transaction(function () use ($content): void {
            $path = 'logo/logo.png';
            $imageId = DB::table('media_images')->where('path', $path)->value('id');

            if ($imageId === null) {
                $imageId = (string) Str::uuid();
                DB::table('media_images')->insert([
                    'id' => $imageId,
                    'name' => 'Original social sharing image',
                    'path' => $path,
                    'bundled' => true,
                    'published_at' => now(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $content['image_id'] = $imageId;
            $snapshot = json_encode($content, JSON_THROW_ON_ERROR);

            DB::table('homepage_seo')->insert([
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
        Schema::dropIfExists('homepage_seo');
    }
};
