FROM node:22-alpine AS frontend

WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm --mount=type=secret,id=build_ca \
    if [ -f /run/secrets/build_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/build_ca; fi; \
    npm ci --no-audit --no-fund --registry=https://registry.npmjs.org/ --replace-registry-host=always

COPY index.html vite.config.js ./
COPY src/ ./src/
COPY database/data/clinic-pages.json ./database/data/
COPY resources/js/components/admin/ ./resources/js/components/admin/

# The standalone site remains available with --target static.
FROM frontend AS standalone-assets
RUN npm run build

FROM nginx:stable-alpine AS static
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=standalone-assets /app/dist /usr/share/nginx/html

FROM frontend AS laravel-assets
COPY resources/ ./resources/
RUN npm run build:laravel

FROM composer:2 AS dependencies
WORKDIR /app
COPY composer.json composer.lock ./
RUN --mount=type=cache,target=/tmp/composer-cache --mount=type=secret,id=build_ca \
    if [ -f /run/secrets/build_ca ]; then export COMPOSER_CAFILE=/run/secrets/build_ca; fi; \
    COMPOSER_CACHE_DIR=/tmp/composer-cache composer install --no-dev --prefer-dist --no-interaction --no-progress --no-scripts --no-autoloader
COPY app/ ./app/
RUN composer dump-autoload --no-dev --optimize --no-scripts

FROM php:8.4-apache AS clinic
WORKDIR /var/www/html

ENV APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    DB_CONNECTION=sqlite \
    DB_DATABASE=/var/www/html/storage/database/database.sqlite \
    SESSION_DRIVER=file \
    CACHE_STORE=file \
    QUEUE_CONNECTION=sync

RUN php -r 'exit(extension_loaded("pdo_sqlite") ? 0 : 1);' \
    && a2enmod rewrite \
    && sed -i 's|DocumentRoot /var/www/html|DocumentRoot /var/www/html/public|' /etc/apache2/sites-available/000-default.conf \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && printf 'upload_max_filesize=5M\npost_max_size=8M\nexpose_php=Off\n' > "$PHP_INI_DIR/conf.d/clinic.ini"

COPY --from=dependencies /app/vendor/ ./vendor/
COPY --from=dependencies /app/app/ ./app/
COPY artisan composer.json ./
COPY bootstrap/app.php bootstrap/providers.php ./bootstrap/
COPY config/ ./config/
COPY database/data/ ./database/data/
COPY database/migrations/ ./database/migrations/
COPY resources/views/ ./resources/views/
COPY routes/ ./routes/
COPY public/index.php public/.htaccess ./public/
COPY --from=laravel-assets /app/public/build/ ./public/build/

RUN mkdir -p bootstrap/cache storage/database storage/app/private/clinic-media storage/app/public \
        storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs \
    && php artisan package:discover --no-ansi \
    && chown -R www-data:www-data bootstrap/cache storage

EXPOSE 80
CMD ["apache2-foreground"]
