<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('google_reviews', function (Blueprint $table): void {
            $table->id();
            $table->char('profile', 64);
            $table->char('review_key', 64);
            $table->char('fingerprint', 64);
            $table->longText('content')->nullable();
            $table->dateTime('posted_at')->nullable();
            $table->dateTime('synced_at');
            $table->string('status', 16)->default('pending');
            $table->unsignedInteger('revision')->default(1);
            $table->unsignedBigInteger('moderated_by')->nullable();
            $table->dateTime('moderated_at')->nullable();
            $table->unique(['profile', 'review_key']);
            $table->index(['profile', 'status', 'posted_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('google_reviews');
    }
};
