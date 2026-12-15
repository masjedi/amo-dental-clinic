# Sharifi Dental Clinic

The clinic website uses React, Tailwind CSS, and Vite. Laravel serves the homepage through Inertia, using the same React page and content as the standalone build.

## Laravel setup

Use PHP 8.3 or newer with PDO SQLite enabled, Composer, Node.js 22.12+ on the Node 22 line or a newer supported LTS release, and npm. Laravel uses `database/database.sqlite` when `DB_CONNECTION=sqlite` and `DB_DATABASE` is unset. The PHP process needs write access to the file and its directory.

For a fresh installation, run the following commands. If you have an existing SQLite database, put it in place before running migrations and keep its original `APP_KEY` and private uploads.

```powershell
composer install
npm ci
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    php artisan key:generate
}
npm run build:laravel
if (-not (Test-Path database/database.sqlite)) {
    New-Item -ItemType File -Path database/database.sqlite
}
php artisan migrate
php artisan serve
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The SQLite file is excluded from Git and Docker builds. Back it up together with `storage/app/private` while writes are paused.

When switching another installation from MySQL, back up the original database and pause writes first. Migrations create default content in a new SQLite file. They do not transfer staff accounts, edits or publication history. Copy and verify the existing records, including their IDs and media references, before switching the app to the new file. Remove any old `DB_URL` and MySQL `DB_DATABASE` overrides and clear cached configuration if used.

For frontend hot reload, run `npm run dev:laravel` in a second terminal and continue opening the Laravel URL.

## Docker

The default image serves the Laravel homepage and staff dashboard on port 80. It builds the Inertia assets and installs the locked PHP dependencies. It does not include a database, local uploads or an application key.

```powershell
docker build -t amo-dental-clinic:laravel .
```

If your network uses a private certificate authority, supply a trusted PEM bundle at build time with `docker build --secret id=build_ca,src=path/to/ca-bundle.pem -t amo-dental-clinic:laravel .`. Only the dependency installation steps receive the bundle.

Use runtime environment variables or a local, ignored `.env.docker` file. The image uses SQLite at `/var/www/html/storage/database/database.sqlite` by default.

```dotenv
APP_URL=http://127.0.0.1:8080
APP_KEY=
```

Keep the existing installation's `APP_KEY`. For a new installation, generate the key once with `docker run --rm amo-dental-clinic:laravel php artisan key:generate --show`. Set `APP_URL` to the actual public URL for deployment. Production mode and disabled debugging are the image defaults.

Use the same database volume for migrations and the web server. For a fresh installation the migration command creates the database. To keep existing data, restore a consistent SQLite backup as `database.sqlite` in the `clinic-database` volume first and make it writable by `www-data`. Building and starting the image never run migrations automatically.

```powershell
$databaseMount = 'type=volume,source=clinic-database,target=/var/www/html/storage/database'
docker run --rm --env-file .env.docker --user www-data --mount $databaseMount amo-dental-clinic:laravel php artisan migrate --force
docker run -d --name clinic-web --env-file .env.docker -p 127.0.0.1:8080:80 --mount $databaseMount --mount type=volume,source=clinic-private,target=/var/www/html/storage/app/private amo-dental-clinic:laravel
```

Open [the homepage](http://127.0.0.1:8080/) or [staff login](http://127.0.0.1:8080/admin/login). On a fresh database, create the first staff account with `docker exec -it --user www-data clinic-web php artisan clinic:create-staff`. Reuse and back up the private volume together with the database. When moving an existing installation, copy its private uploads into the volume before switching traffic.

## Staff access

Create an authorized staff account from the project directory.

```powershell
php artisan clinic:create-staff
```

The command prompts for the staff name, email, and password. Sign in at `/admin/login` to open the clinic dashboard. Subsequent staff accounts use the same command.

## Public pages

The homepage links to `/about`, `/services`, `/gallery` and `/contact`. Use `?lang=fa` for Dari or `?lang=ps` for Pashto. The homepage uses **SEO & Social Sharing**. Other pages use published headings, introductions and treatment summaries for their metadata.

Run `php artisan migrate` when upgrading. The gallery migration starts with four existing bundled images when available. In **Gallery**, choose a photo from **Media Library**, select a category and add descriptive captions in all three languages. Review permissions before using identifiable photos. Order or hide photos, preview the draft and publish it. The homepage and About page feature the first three visible images.

## Homepage hero

The migration imports the existing three slides and all three translations. Use the staff sidebar to open **Hero Slides** or **Media Library**. Upload an image in Media Library, then select it as a shared or language-specific image in a slide's edit form. Save the draft, preview it on the site, then publish it when ready. The public homepage uses the published version.

Uploaded media is stored under `storage/app/private/clinic-media`. Keep this directory with the database when backing up or deploying the Laravel application.

## About and Dentist Profile

The migration imports the current About text, dentist details, and bundled portrait. In **About & Dentist Profile**, edit either row in the table, choose the language, and save the draft. In the dentist profile editor, upload a new photo or select a portrait from the Media Library. **Preview draft** opens the About page, and **Publish** makes the saved About and profile content public.

## Services

The migration imports the 13 existing treatments, their translations, and their images. In **Services**, add or edit treatments in English, Dari, and Pashto. Upload a service image from its editor or select one from the Media Library. The row actions change the draft order and visibility. Preview the draft and publish it to update the public grid. The homepage shows the first three visible treatments. Each treatment has a shareable page at `/services/{slug}`. Older `#treatment-<id>` links redirect to the corresponding page. Keep published slugs stable. Staff can choose the treatment category and add dentist-reviewed details, aftercare and a question and answer in each language. Empty details stay hidden. A hero highlight containing `{count}` displays the number of visible treatments.

## Google Reviews

After setup, the server checks Google every minute for reviews of the verified clinic location. The open staff dashboard and Google Reviews page refresh from the clinic database every 30 seconds while visible. Select the pending count on the dashboard to see reviews awaiting approval, or open **Google Reviews** at `/admin/google-reviews` to see all reviews. **Sync reviews** also lets staff check Google manually.

New reviews stay **Pending** until staff act. **Approve and publish** displays the review on the homepage. **Reject** keeps it in the dashboard under Rejected. **Unpublish** takes a published review off the homepage. Staff can approve a rejected review later. These actions affect only this website.

The homepage shows approved reviews between Services and Contact. Both the section and the navigation link disappear when there are no approved reviews. Edits from Google require approval again, and reviews removed from Google disappear after the next successful sync. Check for sensitive patient information before publishing.

### Connect the clinic

1. Run `php artisan migrate` on the Laravel installation and build the Inertia assets with `npm run build:laravel`.
2. Use a Google Cloud project with [Business Profile API access](https://developers.google.com/my-business/content/prereqs) for the verified clinic. Enable the Google My Business API for [listing reviews](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list).
3. Follow [Google's OAuth setup](https://developers.google.com/my-business/content/implement-oauth) for the clinic owner or manager. Request offline access with scope `https://www.googleapis.com/auth/business.manage`. Set `GOOGLE_BUSINESS_CLIENT_ID`, `GOOGLE_BUSINESS_CLIENT_SECRET` and the matching `GOOGLE_BUSINESS_REFRESH_TOKEN` in the server environment. Keep these values private. Never put them in browser code or commit them.
4. Set `GOOGLE_BUSINESS_ACCOUNT_ID` and `GOOGLE_BUSINESS_LOCATION_ID` to the numeric parts of the [account](https://developers.google.com/my-business/reference/accountmanagement/rest/v1/accounts/list) and [location](https://developers.google.com/my-business/reference/businessinformation/rest/v1/accounts.locations/list) resource names. For example, `accounts/123/locations/456` uses `123` and `456`. Map coordinates and Google Maps Place IDs cannot identify this API resource.
5. The clinic's [review request link](https://support.google.com/business/answer/3474122) works without API credentials. **Write a Google review** appears in the footer until at least one approved review is visible, then moves to the review section. Override the link with `GOOGLE_WRITE_REVIEW_URL` or set it to an empty value to hide it. Optionally set `GOOGLE_REVIEWS_URL` to the clinic's HTTPS review list for **Read all reviews on Google**.
6. Refresh the Laravel configuration cache if used. Select **Sync reviews** or run `php artisan clinic:sync-google-reviews`. Check that the correct location's reviews appear as Pending before approving any.

Run `php artisan schedule:run` every minute from the project directory using the host's scheduler. For the Docker example above, schedule `docker exec --user www-data clinic-web php artisan schedule:run` on the host. For local development, keep `php artisan schedule:work` running in a separate terminal. Only one scheduler is needed. After Google makes a review available through its API, allow one sync cycle and one dashboard refresh for it to appear.

A failed or incomplete sync preserves the previous complete list. For performance, the site reads a temporary encrypted copy of the review fields it displays. Copies older than 24 hours are hidden and the scheduled command clears them even if Google is unavailable. Moderation decisions use a fingerprint so an unchanged review can retain its decision. Keep the scheduler running and account for [Google's content storage policy](https://developers.google.com/my-business/content/policies#content-storage) when configuring backups.

## Contact and Map

In **Contact & Map → Opening Hours**, set opening and closing times in Kabul time and the weekly day off. The default is Saturday through Thursday, 8 AM to 6 PM. Publish the draft to update both the contact section and visit requests.

**Request a visit** lets patients select a treatment and optional date and time. **Continue to WhatsApp** opens a draft for the clinic's configured WhatsApp number. The patient sends it and staff confirm the appointment. The website does not store patient details or reserve a time slot.

In **Contact & Map**, edit the shared phone, WhatsApp number, and email, or edit the address and map text in English, Dari, and Pashto. Enter both numbers with their international country code, and set the map pin using its latitude and longitude. Save the draft, preview the contact page, and publish to update the public contact links and map.

## Publication history

Run `php artisan migrate` when upgrading an existing installation. The migrations repair duplicate slide and service IDs and import each section's live version. Older author names and publication dates are unknown.

Staff can open **Publication History** to see who published or restored each version. Restoring replaces the current draft after confirmation. Preview the restored draft and publish it separately to change the website. If someone has edited the draft in the meantime or a required image was deleted, the restore stops and preserves the draft.

## Regression checks

With Composer dependencies installed and PHP SQLite enabled, run these checks against in-memory databases. Build the Laravel assets first for the review test, which loads the homepage and simulates Google's HTTP responses.

```powershell
php tests/SectionIdentityTest.php
php tests/PublicationHistoryTest.php
php tests/GoogleReviewsTest.php
php tests/ClinicContentTest.php
php tests/ClinicPagesTest.php
node --test tests/VisitRequest.test.js
```

## Standalone build

`npm run dev` starts the standalone Vite site. `npm run build` produces the static `dist` directory. To serve only this standalone site with Nginx, build the optional image with `docker build --target static -t amo-dental-clinic:static .`. This target has no dashboard or database-backed content.
