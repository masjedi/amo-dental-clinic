<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HomepageHistory extends Model
{
    public const SECTIONS = [
        'hero' => HomepageHero::class,
        'about' => HomepageAbout::class,
        'gallery' => HomepageGallery::class,
        'services' => HomepageServices::class,
        'contact' => HomepageContact::class,
        'branding' => HomepageBranding::class,
        'seo' => HomepageSeo::class,
    ];

    protected $table = 'homepage_history';

    public $timestamps = false;

    protected $hidden = ['snapshot', 'actor_id'];

    protected function casts(): array
    {
        return [
            'revision' => 'integer',
            'source_revision' => 'integer',
            'snapshot' => 'array',
            'recorded_at' => 'datetime',
        ];
    }

    public static function record(HomepageSection $section, ?int $restoredFrom = null): void
    {
        $actor = auth()->user();
        $entry = new self();
        $entry->section = array_flip(self::SECTIONS)[$section::class];
        $entry->revision = $section->revision;
        $entry->event = $restoredFrom === null ? 'publish' : 'restore';
        $entry->source_revision = $restoredFrom;
        $entry->snapshot = $restoredFrom === null ? $section->published : null;
        $entry->actor_id = $actor?->getAuthIdentifier();
        $entry->actor_name = $actor?->name;
        $entry->recorded_at = now();
        $entry->save();
    }
}
