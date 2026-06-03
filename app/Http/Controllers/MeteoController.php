<?php

namespace App\Http\Controllers;

use App\Services\WeatherService;
use Inertia\Inertia;
use Inertia\Response;

class MeteoController extends Controller
{
    public function __construct(private WeatherService $weather) {}

    public function index(): Response
    {
        $regions = [
            'Tanger-Tétouan-Al Hoceïma',
            "L'Oriental",
            'Fès-Meknès',
            'Rabat-Salé-Kénitra',
            'Béni Mellal-Khénifra',
            'Casablanca-Settat',
            'Marrakech-Safi',
            'Drâa-Tafilalet',
            'Souss-Massa',
            'Guelmim-Oued Noun',
            'Laâyoune-Sakia El Hamra',
            'Dakhla-Oued Ed-Dahab',
        ];

        $weatherData = [];
        foreach ($regions as $region) {
            $weatherData[$region] = $this->weather->getWeather($region);
        }

        $userRegion = auth()->user()?->region;
        $defaultRegion = (in_array($userRegion, $regions)) ? $userRegion : 'Casablanca-Settat';

        return Inertia::render('Meteo', [
            'weatherData'   => $weatherData,
            'regions'       => $regions,
            'defaultRegion' => $defaultRegion,
        ]);
    }
}
