<?php

namespace App\Http\Controllers;

use App\Support\ClinicPage;
use Inertia\Response;

class ClinicController
{
    public function __invoke(): Response
    {
        return ClinicPage::render();
    }
}
