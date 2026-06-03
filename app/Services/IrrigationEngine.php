<?php

namespace App\Services;

use App\Models\Culture;
use App\Models\Irrigation;
use App\Models\Notification;
use App\Models\User;
use Carbon\Carbon;

class IrrigationEngine
{
    protected WeatherService $weatherService;

    public function __construct(WeatherService $weatherService)
    {
        $this->weatherService = $weatherService;
    }

    /**
     * Calculate optimal irrigation recommendation for a culture on a specific date.
     * Incorporates forecasted rainfall to save water.
     */
    public function generateRecommendation(Culture $culture, string $dateString): array
    {
        $cropType = $culture->cropType;
        $region = $culture->user->region ?? 'Souss-Massa';
        
        // 1. Get base daily requirement in mm (liters per square meter)
        $baseRequirementMm = (float) $cropType->base_water_requirement;
        
        // Adjust based on crop status
        if ($culture->status === 'Planted') {
            $baseRequirementMm *= 0.8; // seeds need less volume but higher frequency
        } elseif ($culture->status === 'Harvested') {
            return [
                'should_water' => false,
                'recommended_mm' => 0.0,
                'total_liters' => 0.0,
                'is_smart_adjusted' => false,
                'rain_forecast_mm' => 0.0,
                'reason' => 'La culture est déjà récoltée.',
            ];
        }

        // 2. Check weather forecast for rain on the scheduled date
        $weatherData = $this->weatherService->getWeather($region);
        $forecastList = $weatherData['forecast'] ?? [];
        
        $rainForecastMm = 0.00;
        foreach ($forecastList as $forecast) {
            if ($forecast['date'] === $dateString) {
                $rainForecastMm = (float) ($forecast['rain_mm'] ?? 0.00);
                break;
            }
        }

        // 3. Apply smart adjustment based on forecasted rain
        $recommendedMm = $baseRequirementMm;
        $isSmartAdjusted = false;
        $reason = "Recommandation standard basée sur les besoins du crop.";

        if ($rainForecastMm > 0) {
            $isSmartAdjusted = true;
            if ($rainForecastMm >= $recommendedMm) {
                $recommendedMm = 0.0;
                $reason = sprintf(
                    "Irrigation suspendue automatiquement : précipitations prévues de %.1f mm supérieures ou égales aux besoins de %.1f mm.",
                    $rainForecastMm,
                    $baseRequirementMm
                );
            } else {
                $recommendedMm = round($recommendedMm - $rainForecastMm, 2);
                $reason = sprintf(
                    "Irrigation optimisée : quantité réduite de %.1f mm en raison de précipitations prévues de %.1f mm.",
                    $rainForecastMm,
                    $recommendedMm
                );
            }
        }

        // 4. Calculate total volume in liters
        // 1 mm of water depth = 1 liter/m²
        // 1 hectare = 10,000 m²
        $surfaceM2 = (float) $culture->surface * 10000;
        $totalLiters = round($recommendedMm * $surfaceM2, 2);

        return [
            'should_water' => $recommendedMm > 0,
            'recommended_mm' => $recommendedMm,
            'total_liters' => $totalLiters,
            'is_smart_adjusted' => $isSmartAdjusted,
            'rain_forecast_mm' => $rainForecastMm,
            'reason' => $reason,
        ];
    }

    /**
     * Periodically checks upcoming irrigations for active users, adjusts them based on updated weather,
     * and triggers notification alerts if changes are made.
     */
    public function optimizeFutureIrrigations(User $user): int
    {
        $adjustedCount = 0;
        $activeCultures = Culture::where('user_id', $user->id)
            ->where('status', '!=', 'Harvested')
            ->get();

        foreach ($activeCultures as $culture) {
            // Find tomorrow's scheduled irrigations
            $tomorrow = Carbon::tomorrow()->toDateString();
            $scheduledIrrigations = Irrigation::where('culture_id', $culture->id)
                ->where('scheduled_date', $tomorrow)
                ->where('status', 'Scheduled')
                ->get();

            foreach ($scheduledIrrigations as $irrigation) {
                $recommendation = $this->generateRecommendation($culture, $tomorrow);

                if ($recommendation['is_smart_adjusted'] && !$irrigation->is_smart_adjusted) {
                    // Update irrigation log
                    $irrigation->update([
                        'water_quantity' => $recommendation['recommended_mm'],
                        'is_smart_adjusted' => true,
                        'rain_forecast_mm' => $recommendation['rain_forecast_mm'],
                        'notes' => $recommendation['reason'],
                    ]);

                    // Trigger notification alert
                    Notification::create([
                        'user_id' => $user->id,
                        'title_fr' => 'Irrigation Optimisée : Prévision de pluie 🌧️',
                        'title_ar' => 'تحسين الري: توقعات هطول الأمطار 🌧️',
                        'content_fr' => sprintf(
                            "Votre arrosage prévu pour le %s sur la culture %s a été réduit à %.1f mm (volume total : %.0f Litres) car %.1f mm de pluie sont prévus demain.",
                            $tomorrow,
                            $culture->cropType->name_fr,
                            $recommendation['recommended_mm'],
                            $recommendation['total_liters'],
                            $recommendation['rain_forecast_mm']
                        ),
                        'content_ar' => sprintf(
                            "تم تقليل الري المخطط له في %s لمحصول %s إلى %.1f ملم (إجمالي الحجم: %.0f لتر) بسبب توقع هطول %.1f ملم من الأمطار غدًا.",
                            $tomorrow,
                            $culture->cropType->name_ar,
                            $recommendation['recommended_mm'],
                            $recommendation['total_liters'],
                            $recommendation['rain_forecast_mm']
                        ),
                        'type' => 'irrigation',
                        'is_read' => false,
                    ]);

                    $adjustedCount++;
                }
            }
        }

        return $adjustedCount;
    }
}
