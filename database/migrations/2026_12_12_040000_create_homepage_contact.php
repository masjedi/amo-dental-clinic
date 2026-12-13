<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $snapshot = json_encode(
            json_decode(file_get_contents(database_path('data/homepage-contact.json')), true, flags: JSON_THROW_ON_ERROR),
            JSON_THROW_ON_ERROR,
        );

        Schema::create('homepage_contact', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
            $table->json('draft');
            $table->json('published');
            $table->unsignedInteger('revision');
            $table->unsignedInteger('published_revision');
        });

        DB::table('homepage_contact')->insert([
            'id' => 1,
            'draft' => $snapshot,
            'published' => $snapshot,
            'revision' => 1,
            'published_revision' => 1,
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('homepage_contact');
    }
};
