<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class WeatherService
{
    protected string $apiKey;

    public function __construct()
    {
        $this->apiKey = env('OPENWEATHER_API_KEY', '');
    }

    /**
     * Get current weather and 5-day forecast for a given Moroccan region.
     */
    public function getWeather(string $region): array
    {
        $region = trim($region);

        // If API key is set, attempt to fetch live data
        if (!empty($this->apiKey)) {
            try {
                return $this->fetchLiveWeather($region);
            } catch (\Exception $e) {
                Log::error("OpenWeather API error: " . $e->getMessage() . ". Falling back to mock weather.");
            }
        }

        // Fallback to high-quality mock data for Moroccan regions
        return $this->getMockWeather($region);
    }

    /**
     * Fetch real data from OpenWeather API.
     */
    protected function fetchLiveWeather(string $region): array
    {
        // Official 12 regions of Morocco (2015 reform) + coordinates
        $coords = [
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

        $location = $coords[$region] ?? $coords['Rabat-Salé-Kénitra'];

        // Fetch 5 day / 3 hour forecast
        $response = Http::get("https://api.openweathermap.org/data/2.5/forecast", [
            'lat' => $location['lat'],
            'lon' => $location['lon'],
            'appid' => $this->apiKey,
            'units' => 'metric',
            'lang' => 'fr', // return in French
        ]);

        if ($response->failed()) {
            throw new \Exception("Failed to fetch weather from API.");
        }

        $data = $response->json();
        $list = $data['list'] ?? [];

        if (empty($list)) {
            throw new \Exception("Invalid API response format.");
        }

        // Current weather (first item in forecast)
        $currentRaw = $list[0];
        $current = [
            'temp' => round($currentRaw['main']['temp'], 1),
            'humidity' => $currentRaw['main']['humidity'],
            'description' => ucfirst($currentRaw['weather'][0]['description'] ?? 'Ensoleillé'),
            'icon' => $currentRaw['weather'][0]['icon'] ?? '01d',
            'wind_speed' => round($currentRaw['wind']['speed'] * 3.6, 1), // convert m/s to km/h
            'rain_prob' => round(($currentRaw['pop'] ?? 0) * 100), // probability of precipitation
        ];

        // Process 5-day daily forecast (grouping by date)
        $dailyForecast = [];
        foreach ($list as $item) {
            $date = Carbon::parse($item['dt_txt'])->toDateString();
            
            // Skip today's date if it's already in the past to make sure we show upcoming days
            if ($date === Carbon::now()->toDateString() && count($dailyForecast) > 0) {
                continue;
            }

            if (!isset($dailyForecast[$date])) {
                $dailyForecast[$date] = [
                    'date' => $date,
                    'temps' => [],
                    'humidities' => [],
                    'descriptions' => [],
                    'icons' => [],
                    'rain_mm' => 0.00,
                ];
            }

            $dailyForecast[$date]['temps'][] = $item['main']['temp'];
            $dailyForecast[$date]['humidities'][] = $item['main']['humidity'];
            $dailyForecast[$date]['descriptions'][] = $item['weather'][0]['description'] ?? 'Ensoleillé';
            $dailyForecast[$date]['icons'][] = $item['weather'][0]['icon'] ?? '01d';
            
            // Accumulate rain
            if (isset($item['rain']['3h'])) {
                $dailyForecast[$date]['rain_mm'] += $item['rain']['3h'];
            }
        }

        // Format daily forecast to output average / max values
        $formattedForecast = [];
        $dayCounter = 0;
        foreach ($dailyForecast as $date => $dayData) {
            if ($dayCounter >= 5) break; // Limit to 5 days

            $formattedForecast[] = [
                'date' => $date,
                'temp_min' => round(min($dayData['temps']), 1),
                'temp_max' => round(max($dayData['temps']), 1),
                'humidity' => round(array_sum($dayData['humidities']) / count($dayData['humidities'])),
                'description' => ucfirst($this->getMostFrequent($dayData['descriptions'])),
                'icon' => $this->getMostFrequent($dayData['icons']),
                'rain_mm' => round($dayData['rain_mm'], 1),
            ];
            $dayCounter++;
        }

        return [
            'region' => $region,
            'source' => 'OpenWeather API',
            'current' => $current,
            'forecast' => $formattedForecast,
        ];
    }

    /**
     * Serve realistic mock data tailored for Moroccan agricultural regions.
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

    /**
     * Utility method to find the most frequent value in an array.
     */
    protected function getMostFrequent(array $arr): string
    {
        if (empty($arr)) return '';
        $values = array_count_values($arr);
        arsort($values);
        return (string) key($values);
    }
}
