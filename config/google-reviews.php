<?php

return [
    'client_id' => env('GOOGLE_BUSINESS_CLIENT_ID'),
    'client_secret' => env('GOOGLE_BUSINESS_CLIENT_SECRET'),
    'refresh_token' => env('GOOGLE_BUSINESS_REFRESH_TOKEN'),
    'account_id' => env('GOOGLE_BUSINESS_ACCOUNT_ID'),
    'location_id' => env('GOOGLE_BUSINESS_LOCATION_ID'),
    'read_url' => env('GOOGLE_REVIEWS_URL'),
    'write_url' => env('GOOGLE_WRITE_REVIEW_URL', 'https://g.page/r/CYahD1UelsZqEBM/review'),
];
