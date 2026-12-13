<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('homepage_history', function (Blueprint $table): void {
            $table->id();
            $table->string('section', 32);
            $table->string('event', 16);
            $table->unsignedInteger('revision');
            $table->unsignedInteger('source_revision')->nullable();
            $table->json('snapshot')->nullable();
            $table->unsignedBigInteger('actor_id')->nullable();
            $table->string('actor_name')->nullable();
            $table->timestamp('recorded_at')->nullable();
            $table->unique(['section', 'revision', 'event']);
        });

        // Existing publications have no reliable author or timestamp.
        DB::transaction(function (): void {
            foreach ([
                'hero' => 'homepage_heroes',
                'about' => 'homepage_about',
                'services' => 'homepage_services',
                'contact' => 'homepage_contact',
                'branding' => 'homepage_branding',
                'seo' => 'homepage_seo',
            ] as $section => $table) {
                $current = DB::table($table)->where('id', 1)->lockForUpdate()->firstOrFail();
                DB::table('homepage_history')->insert([
                    'section' => $section,
                    'event' => 'baseline',
                    'revision' => $current->published_revision,
                    'snapshot' => $current->published,
                ]);
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('homepage_history');
    }
};
