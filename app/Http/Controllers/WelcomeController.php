<?php

namespace App\Http\Controllers;

use App\Services\OpenSourceProjects;
use Inertia\Inertia;
use Inertia\Response;

class WelcomeController extends Controller
{
    public function __invoke(OpenSourceProjects $projects): Response
    {
        return Inertia::render('Welcome', [
            'canRegister' => false,
            'company' => config('company'),
            'projects' => $projects->all(),
        ]);
    }
}
