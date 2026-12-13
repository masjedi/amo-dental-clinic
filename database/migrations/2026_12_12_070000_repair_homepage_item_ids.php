<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        DB::transaction(function (): void {
            $this->repair('homepage_heroes', 'slides');
            $this->repair('homepage_services', 'services');
        });
    }

    private function repair(string $table, string $list): void
    {
        $row = DB::table($table)->where('id', 1)->lockForUpdate()->firstOrFail();
        $changes = [];
        $replacements = [];

        foreach (['published', 'draft'] as $version) {
            $content = json_decode($row->{$version}, true, flags: JSON_THROW_ON_ERROR);
            $occurrences = [];
            $changed = false;

            foreach ($content[$list] as $index => $item) {
                $id = strtolower($item['id']);
                $occurrence = $occurrences[$id] = ($occurrences[$id] ?? 0) + 1;
                if ($occurrence === 1) {
                    continue;
                }

                // Use the same replacement in both versions without copying draft text to the site.
                $replacements[$id][$occurrence] ??= (string) Str::uuid();
                $content[$list][$index]['id'] = $replacements[$id][$occurrence];
                $changed = true;
            }

            if ($changed) {
                $changes[$version] = json_encode($content, JSON_THROW_ON_ERROR);
            }
        }

        if (isset($changes['draft'])) {
            // Reject forms opened before repair and preserve the existing publication status.
            $changes['revision'] = $row->revision + 1;
            if ($row->revision === $row->published_revision) {
                $changes['published_revision'] = $changes['revision'];
            }
        }

        if ($changes !== []) {
            DB::table($table)->where('id', 1)->update($changes);
        }
    }

    public function down(): void
    {
        // Reintroducing duplicate identifiers would put records at risk of accidental deletion.
    }
};
