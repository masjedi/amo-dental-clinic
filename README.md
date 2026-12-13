# Sharifi Dental Clinic

The clinic website uses React, Tailwind CSS, and Vite. Laravel serves the homepage through Inertia, using the same React page and content as the standalone build.

## Laravel setup

Use PHP 8.3 or newer, Composer, Node.js 22.12+ on the Node 22 line or a newer supported LTS release, and npm. Create a dedicated MySQL or MariaDB database and fill in the `DB_*` values in `.env` before running the migration.

```powershell
composer install
npm ci
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    php artisan key:generate
}
npm run build:laravel
# Set the DB_* values in .env before continuing.
php artisan migrate
php artisan serve
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The public homepage uses the existing content in `src/translations.js`.

For frontend hot reload, run `npm run dev:laravel` in a second terminal and continue opening the Laravel URL.

## Staff access

Create an authorized staff account from the project directory.

```powershell
php artisan clinic:create-staff
```

The command prompts for the staff name, email, and password. Sign in at `/admin/login` to open the clinic dashboard. Subsequent staff accounts use the same command.

## Homepage hero

The migration imports the existing three slides and all three translations. Use the staff sidebar to open **Hero Slides** or **Media Library**. Upload an image in Media Library, then select it as a shared or language-specific image in a slide's edit form. Save the draft, preview it on the site, then publish it when ready. The public homepage uses the published version.

Uploaded media is stored under `storage/app/private/clinic-media`. Keep this directory with the database when backing up or deploying the Laravel application.

## About and Dentist Profile

The migration imports the current About text, dentist details, and bundled portrait. In **About & Dentist Profile**, edit either row in the table, choose the language, and save the draft. In the dentist profile editor, upload a new photo or select a portrait from the Media Library. **Preview draft** opens the About section of the homepage, and **Publish** makes the saved About and profile content public.

## Services

The migration imports the 13 existing treatments, their translations, and their images. In **Services**, add or edit treatments in English, Dari, and Pashto. Upload a service image from its editor or select one from the Media Library. The row actions change the draft order and visibility. Preview the draft and publish it to update the public carousel.

## Contact and Map

In **Contact & Map**, edit the shared phone, WhatsApp number, and email, or edit the address and map text in English, Dari, and Pashto. Enter both numbers with their international country code, and set the map pin using its latitude and longitude. Save the draft, preview the contact section, and publish to update the public contact links and map.

## Publication history

Run `php artisan migrate` when upgrading an existing installation. The migrations repair duplicate slide and service IDs and import each section's live version. Older author names and publication dates are unknown.

Staff can open **Publication History** to see who published or restored each version. Restoring replaces the current draft after confirmation. Preview the restored draft and publish it separately to change the website. If someone has edited the draft in the meantime or a required image was deleted, the restore stops and preserves the draft.

## Regression checks

With Composer dependencies installed and PHP SQLite enabled, run these checks against in-memory databases.

```powershell
php tests/SectionIdentityTest.php
php tests/PublicationHistoryTest.php
```

## Standalone build

`npm run dev` starts the standalone Vite site. `npm run build` produces the static `dist` directory used by the existing Docker build. The Laravel asset build uses `public/build`; a Laravel deployment serves the `public` directory through a PHP-capable web server.
