<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $props = parent::share($request);

        if ($request->routeIs('admin.*')) {
            $props['staffName'] = fn () => $request->user()?->name;
        }

        return $props;
    }
}
