<?php

/*
| Open source projects shown on the homepage, in the order an app meets
| them: on your computer, on the phone, then on its way to the stores.
| Stars and releases come from GitHub (see OpenSourceProjects).
*/

return [
    [
        'name' => 'Mast',
        'repo' => 'stackrats/mast',
        'stage' => 'Develop',
        'summary' => 'A desktop control tower for Laravel Sail. Run every project, container, log and worker from one place.',
        'terminal' => [
            'curl -fsSL https://mast.sh/install | sh',
            'mast workspace start my-shop',
        ],
        'website' => 'https://mast.sh',
    ],
    [
        'name' => 'LaraNative',
        'repo' => 'stackrats/laranative',
        'stage' => 'Go native',
        'summary' => 'Native mobile apps from Laravel Rust or Go. Your routes answer with screens drawn by SwiftUI and Jetpack Compose.',
        'terminal' => [
            'cargo install --locked laranative-cli',
            'laranative new my-app',
        ],
        'website' => 'https://laranative.com',
    ],
    [
        'name' => 'buildbridge',
        'repo' => 'stackrats/buildbridge',
        'stage' => 'Ship',
        'summary' => 'Build, sign and upload iOS and Android apps right from Linux. No Mac or cloud build service needed.',
        'terminal' => [
            'buildbridge build archive team-mac',
            'buildbridge build release android-builder',
        ],
        'website' => null,
    ],
];
