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
        $content = json_decode(file_get_contents(database_path('data/homepage-about.json')), true, flags: JSON_THROW_ON_ERROR);

        Schema::create('homepage_about', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->json('draft');
            $table->json('published');
            $table->unsignedInteger('revision');
            $table->unsignedInteger('published_revision');
        });

        DB::transaction(function () use ($content): void {
            $portraitPath = 'doctor-image.png';
            $portraitId = DB::table('media_images')->where('path', $portraitPath)->value('id');

            if ($portraitId === null) {
                $portraitId = (string) Str::uuid();
                DB::table('media_images')->insert([
                    'id' => $portraitId,
                    'name' => 'Original dentist portrait',
                    'path' => $portraitPath,
                    'bundled' => true,
                    'published_at' => now(),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $content['portrait_id'] = $portraitId;
            $snapshot = json_encode($content, JSON_THROW_ON_ERROR);

            DB::table('homepage_about')->insert([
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
        Schema::dropIfExists('homepage_about');
    }
};
