<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class WeatherService
{
    /**
     * Official 12 regions of Morocco (2015 reform) with the coordinates of
     * each region's capital city. Used to query the weather API.
     */
    protected array $coords = [
        'Tanger-Tétouan-Al Hoceïma' => ['lat' => 35.7673, 'lon' =>  -5.7998], // Tanger
        "L'Oriental"                => ['lat' => 34.6814, 'lon' =>  -1.9086], // Oujda
        'Fès-Meknès'                => ['lat' => 34.0181, 'lon' =>  -5.0078], // Fès
        'Rabat-Salé-Kénitra'        => ['lat' => 34.0208, 'lon' =>  -6.8416], // Rabat
        'Béni Mellal-Khénifra'      => ['lat' => 32.3373, 'lon' =>  -6.3498], // Béni Mellal
        'Casablanca-Settat'         => ['lat' => 33.5731, 'lon' =>  -7.5898], // Casablanca
        'Marrakech-Safi'            => ['lat' => 31.6295, 'lon' =>  -7.9811], // Marrakech
        'Drâa-Tafilalet'            => ['lat' => 30.9335, 'lon' =>  -6.9370], // Ouarzazate
        'Souss-Massa'               => ['lat' => 30.4278, 'lon' =>  -9.5981], // Agadir
        'Guelmim-Oued Noun'         => ['lat' => 28.9887, 'lon' => -10.0574], // Guelmim
        'Laâyoune-Sakia El Hamra'   => ['lat' => 27.1253, 'lon' => -13.1625], // Laâyoune
        'Dakhla-Oued Ed-Dahab'      => ['lat' => 23.7136, 'lon' => -15.9355], // Dakhla
    ];

    /**
     * Get current weather and 5-day forecast for a given Moroccan region.
     */
    public function getWeather(string $region): array
    {
        $region = trim($region);

        try {
            return $this->fetchLiveWeather($region);
        } catch (\Exception $e) {
            Log::error("Open-Meteo API error: " . $e->getMessage() . ". Falling back to mock weather.");
        }

        // Fallback to offline data only if the API call fails (e.g. no internet)
        return $this->getMockWeather($region);
    }

    /**
     * Fetch real data from the free Open-Meteo API (no API key required).
     *
     * @see https://open-meteo.com/en/docs
     */
    protected function fetchLiveWeather(string $region): array
    {
        $location = $this->coords[$region] ?? $this->coords['Rabat-Salé-Kénitra'];

        $response = Http::timeout(10)->get('https://api.open-meteo.com/v1/forecast', [
            'latitude'         => $location['lat'],
            'longitude'        => $location['lon'],
            'current'          => 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
            'daily'            => 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,relative_humidity_2m_mean',
            'timezone'         => 'auto',
            'forecast_days'    => 5,
            'wind_speed_unit'  => 'kmh',
        ]);

        if ($response->failed()) {
            throw new \Exception("Failed to fetch weather from API (HTTP {$response->status()}).");
        }

        $data = $response->json();

        if (empty($data['current']) || empty($data['daily'])) {
            throw new \Exception("Invalid API response format.");
        }

        $cur   = $data['current'];
        $daily = $data['daily'];

        // ── Current conditions ──────────────────────────────
        $curCode    = (int) ($cur['weather_code'] ?? 0);
        $current = [
            'temp'        => round($cur['temperature_2m'] ?? 0, 1),
            'humidity'    => (int) round($cur['relative_humidity_2m'] ?? 0),
            'description' => $this->codeToDescription($curCode),
            'icon'        => $this->codeToIcon($curCode),
            'wind_speed'  => round($cur['wind_speed_10m'] ?? 0, 1), // already km/h
            // Open-Meteo has no "current" precipitation probability — use today's daily max
            'rain_prob'   => (int) round($daily['precipitation_probability_max'][0] ?? 0),
        ];

        // ── 5-day daily forecast ────────────────────────────
        $forecast = [];
        $dates = $daily['time'] ?? [];
        foreach ($dates as $i => $date) {
            $code = (int) ($daily['weather_code'][$i] ?? 0);
            $forecast[] = [
                'date'        => $date,
                'temp_min'    => round($daily['temperature_2m_min'][$i] ?? 0, 1),
                'temp_max'    => round($daily['temperature_2m_max'][$i] ?? 0, 1),
                'humidity'    => (int) round($daily['relative_humidity_2m_mean'][$i] ?? 0),
                'description' => $this->codeToDescription($code),
                'icon'        => $this->codeToIcon($code),
                'rain_mm'     => round($daily['precipitation_sum'][$i] ?? 0, 1),
            ];
        }

        return [
            'region'   => $region,
            'source'   => 'Open-Meteo API',
            'current'  => $current,
            'forecast' => $forecast,
        ];
    }

    /**
     * Map a WMO weather interpretation code to a French description.
     *
     * @see https://open-meteo.com/en/docs (WMO Weather interpretation codes)
     */
    protected function codeToDescription(int $code): string
    {
        return match (true) {
            $code === 0            => 'Ciel dégagé',
            $code === 1            => 'Plutôt dégagé',
            $code === 2            => 'Partiellement nuageux',
            $code === 3            => 'Couvert',
            in_array($code, [45, 48])         => 'Brouillard',
            in_array($code, [51, 53, 55])     => 'Bruine',
            in_array($code, [56, 57])         => 'Bruine verglaçante',
            in_array($code, [61, 63, 65])     => 'Pluie',
            in_array($code, [66, 67])         => 'Pluie verglaçante',
            in_array($code, [71, 73, 75, 77]) => 'Neige',
            in_array($code, [80, 81, 82])     => 'Averses de pluie',
            in_array($code, [85, 86])         => 'Averses de neige',
            $code === 95           => 'Orage',
            in_array($code, [96, 99])         => 'Orage avec grêle',
            default                => 'Conditions variables',
        };
    }

    /**
     * Map a WMO weather code to an OpenWeather-style icon code, so the existing
     * frontend (which expects codes like '01d', '09d') keeps working unchanged.
     */
    protected function codeToIcon(int $code): string
    {
        return match (true) {
            $code === 0                       => '01d', // clear → sun
            in_array($code, [1, 2])           => '02d', // partly cloudy
            $code === 3                       => '04d', // overcast → cloud
            in_array($code, [45, 48])         => '50d', // fog → mist
            in_array($code, [51, 53, 55, 56, 57, 80, 81, 82]) => '09d', // drizzle / showers
            in_array($code, [61, 63, 65, 66, 67])             => '10d', // rain
            in_array($code, [71, 73, 75, 77, 85, 86])         => '13d', // snow
            in_array($code, [95, 96, 99])     => '11d', // thunderstorm
            default                           => '01d',
        };
    }

    /**
     * Serve realistic mock data tailored for Moroccan agricultural regions.
     * Used only as an offline fallback when the live API is unreachable.
     */
    protected function getMockWeather(string $region): array
    {
        // Realistic mock weather per official Moroccan region
        $mockRegions = [
            'Tanger-Tétouan-Al Hoceïma' => [
                'temp' => 20.5, 'humidity' => 72, 'description' => 'Partiellement Nuageux',
                'icon' => '02d', 'wind_speed' => 22.0, 'rain_prob' => 30,
                'base_temp' => 20, 'rain_chance' => 35,
            ],
            "L'Oriental" => [
                'temp' => 25.0, 'humidity' => 42, 'description' => 'Ensoleillé / Venté',
                'icon' => '01d', 'wind_speed' => 26.0, 'rain_prob' => 10,
                'base_temp' => 24, 'rain_chance' => 15,
            ],
            'Fès-Meknès' => [
                'temp' => 24.8, 'humidity' => 45, 'description' => 'Beau Temps Ensoleillé',
                'icon' => '01d', 'wind_speed' => 11.0, 'rain_prob' => 10,
                'base_temp' => 24, 'rain_chance' => 15,
            ],
            'Rabat-Salé-Kénitra' => [
                'temp' => 21.5, 'humidity' => 65, 'description' => 'Brise Marine / Ensoleillé',
                'icon' => '02d', 'wind_speed' => 15.0, 'rain_prob' => 10,
                'base_temp' => 20, 'rain_chance' => 20,
            ],
            'Béni Mellal-Khénifra' => [
                'temp' => 26.3, 'humidity' => 38, 'description' => 'Ensoleillé',
                'icon' => '01d', 'wind_speed' => 12.0, 'rain_prob' => 5,
                'base_temp' => 25, 'rain_chance' => 12,
            ],
            'Casablanca-Settat' => [
                'temp' => 22.0, 'humidity' => 68, 'description' => 'Ciel Voilé / Brise',
                'icon' => '02d', 'wind_speed' => 17.0, 'rain_prob' => 15,
                'base_temp' => 21, 'rain_chance' => 22,
            ],
            'Marrakech-Safi' => [
                'temp' => 32.4, 'humidity' => 25, 'description' => 'Très Chaud / Ciel Dégagé',
                'icon' => '01d', 'wind_speed' => 16.0, 'rain_prob' => 0,
                'base_temp' => 31, 'rain_chance' => 2,
            ],
            'Drâa-Tafilalet' => [
                'temp' => 36.8, 'humidity' => 18, 'description' => 'Aride / Très Chaud',
                'icon' => '01d', 'wind_speed' => 13.0, 'rain_prob' => 0,
                'base_temp' => 35, 'rain_chance' => 1,
            ],
            'Souss-Massa' => [
                'temp' => 29.5, 'humidity' => 35, 'description' => 'Chaud et Ensoleillé',
                'icon' => '01d', 'wind_speed' => 14.2, 'rain_prob' => 0,
                'base_temp' => 28, 'rain_chance' => 5,
            ],
            'Guelmim-Oued Noun' => [
                'temp' => 33.0, 'humidity' => 22, 'description' => 'Chaud / Semi-Aride',
                'icon' => '01d', 'wind_speed' => 18.0, 'rain_prob' => 0,
                'base_temp' => 32, 'rain_chance' => 3,
            ],
            'Laâyoune-Sakia El Hamra' => [
                'temp' => 27.5, 'humidity' => 55, 'description' => 'Brume Maritime',
                'icon' => '50d', 'wind_speed' => 20.0, 'rain_prob' => 5,
                'base_temp' => 26, 'rain_chance' => 4,
            ],
            'Dakhla-Oued Ed-Dahab' => [
                'temp' => 25.0, 'humidity' => 60, 'description' => 'Alizé Côtier / Brume',
                'icon' => '50d', 'wind_speed' => 28.0, 'rain_prob' => 3,
                'base_temp' => 24, 'rain_chance' => 2,
            ],
        ];

        $template = $mockRegions[$region] ?? $mockRegions['Rabat-Salé-Kénitra'];

        // Generate 5-day daily forecast from today onwards
        $forecast = [];
        for ($i = 0; $i < 5; $i++) {
            $date = Carbon::now()->addDays($i)->toDateString();

            // Add slight variance to daily temperatures
            $tempOffset = rand(-30, 40) / 10; // -3.0°C to +4.0°C
            $dayTempMin = round($template['base_temp'] - 6 + ($tempOffset / 2), 1);
            $dayTempMax = round($template['base_temp'] + 4 + $tempOffset, 1);

            // Determine if it rains on this mock day
            $isRainy = (rand(1, 100) <= $template['rain_chance']);

            if ($isRainy && $i > 0) { // Keep today mostly sunny unless high chance
                $rain_mm = round(rand(20, 120) / 10, 1); // 2.0mm to 12.0mm
                $description = 'Averses de Pluie';
                $icon = '09d';
                $humidity = rand(75, 95);
            } else {
                $rain_mm = 0.0;
                $description = $i % 2 === 0 ? 'Ensoleillé' : 'Ciel Dégagé';
                $icon = '01d';
                $humidity = rand($template['humidity'] - 10, $template['humidity'] + 10);
            }

            $forecast[] = [
                'date' => $date,
                'temp_min' => $dayTempMin,
                'temp_max' => $dayTempMax,
                'humidity' => max(15, min(100, $humidity)),
                'description' => $description,
                'icon' => $icon,
                'rain_mm' => $rain_mm,
            ];
        }

        return [
            'region' => $region,
            'source' => 'Simulateur Maroc Agricole (Hors-ligne)',
            'current' => [
                'temp' => $template['temp'],
                'humidity' => $template['humidity'],
                'description' => $template['description'],
                'icon' => $template['icon'],
                'wind_speed' => $template['wind_speed'],
                'rain_prob' => $template['rain_prob'],
            ],
            'forecast' => $forecast,
        ];
    }
}
