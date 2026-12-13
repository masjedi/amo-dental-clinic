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
        $content = json_decode(file_get_contents(database_path('data/homepage-branding.json')), true, flags: JSON_THROW_ON_ERROR);

        Schema::create('homepage_branding', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->json('draft');
            $table->json('published');
            $table->unsignedInteger('revision');
            $table->unsignedInteger('published_revision');
        });

        DB::transaction(function () use ($content): void {
            $content['logo_id'] = $this->seedImage('sharifi_symbol.svg', 'Original clinic logo');
            $content['favicon_id'] = $this->seedImage('sharifi_symbol_1024.png', 'Original site favicon');
            $snapshot = json_encode($content, JSON_THROW_ON_ERROR);

            DB::table('homepage_branding')->insert([
                'id' => 1,
                'draft' => $snapshot,
                'published' => $snapshot,
                'revision' => 1,
                'published_revision' => 1,
            ]);
        });
    }

    private function seedImage(string $file, string $name): string
    {
        $path = 'logo/'.$file;
        $id = DB::table('media_images')->where('path', $path)->value('id');

        if ($id === null) {
            $id = (string) Str::uuid();

            DB::table('media_images')->insert([
                'id' => $id,
                'name' => $name,
                'path' => $path,
                'bundled' => true,
                'published_at' => now(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        return $id;
    }

    public function down(): void
    {
        Schema::dropIfExists('homepage_branding');
    }
};
