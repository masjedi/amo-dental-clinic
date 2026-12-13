<!DOCTYPE html>
@php
    $isHome = request()->routeIs('home');
    $seo = $page['props']['seo'] ?? null;
    $language = $seo['language'] ?? 'en';
    $seoCopy = $seo['copy'][$language] ?? null;
@endphp
<html lang="{{ $isHome ? $language : 'en' }}" dir="{{ $isHome && $language !== 'en' ? 'rtl' : 'ltr' }}">
  <head>
    @unless (Vite::isRunningHot())
    <meta
      http-equiv="Content-Security-Policy"
      content="
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval';
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com data:;
    img-src 'self' data: https:;
    connect-src 'self' https: ws: wss:;
    frame-src 'self' https://www.google.com;
    base-uri 'self';
    form-action 'self';
    object-src 'none';
  "
    />
    @endunless
    <meta charset="UTF-8" />

    @php($favicon = $page['props']['branding']['favicon'] ?? Vite::asset('src/assets/logo/sharifi_symbol_1024.png'))
    <link rel="icon" href="{{ $favicon }}" />
    <link rel="apple-touch-icon" href="{{ $favicon }}" />

    <!-- Responsive -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    @if ($seoCopy)
    <title>{{ $seoCopy['title'] }}</title>
    <meta name="description" content="{{ $seoCopy['description'] }}" />
    @else
    <title>Clinic Staff | Sharifi Dental Clinic</title>
    @endif

    @if ($isHome)
    <meta
      name="keywords"
      content="dental clinic, dentist Kunduz, Sharifi clinic, کلینیک دندان کندز, د غاښونو کلینیک کندز, dentist Afghanistan"
    />

    <meta name="author" content="Sharifi Dental Clinic" />

    <!-- Robots -->
    <meta name="robots" content="index, follow" />

    @php($sharingImage = url($seo['image']))
    <meta property="og:title" content="{{ $seoCopy['title'] }}" />
    <meta property="og:description" content="{{ $seoCopy['description'] }}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="{{ $seo['urls'][$language] }}" />
    <meta property="og:image" content="{{ $sharingImage }}" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{{ $seoCopy['title'] }}" />
    <meta name="twitter:description" content="{{ $seoCopy['description'] }}" />
    <meta name="twitter:image" content="{{ $sharingImage }}" />

    <link rel="canonical" href="{{ $seo['urls'][$language] }}" />
    @foreach ($seo['urls'] as $locale => $localeUrl)
    <link rel="alternate" hreflang="{{ $locale }}" href="{{ $localeUrl }}" />
    @endforeach
    <link rel="alternate" hreflang="x-default" href="{{ $seo['urls']['en'] }}" />

    <!-- Structured Data (Multilingual) -->
    <script type="application/ld+json">
      {
        "@@context": "https://schema.org",
        "@@type": "Dentist",
        "name": "Sharifi Dental Clinic",
        "alternateName": "کلینیک دندان شریفی |  شریفي د غاښونو کلینیک",
        "url": "https://sharifidental.com",
        "logo": @json(Vite::asset('src/assets/logo/clinic_logo.png')),
        "image": @json(Vite::asset('src/assets/logo/logo.png')),
        "description": "Professional dental clinic providing high-quality oral care services. کلینیک دندان حرفه‌ای در کندز. د غاښونو مسلکي کلینیک په کندز کې.",
        "address": {
          "@@type": "PostalAddress",
          "addressLocality": "Kunduz",
          "addressCountry": "AF"
        },
        "telephone": "+93-XXX-XXX-XXX"
      }
    </script>
    @else
    <meta name="robots" content="noindex, nofollow" />
    @endif
    @viteReactRefresh
    @vite('resources/js/app.jsx')
    @inertiaHead
  </head>

  <body>
    @inertia
  </body>
</html>
