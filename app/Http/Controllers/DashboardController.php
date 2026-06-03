<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Culture;
use App\Models\Irrigation;
use App\Models\Price;
use App\Models\Material;
use App\Models\Notification;
use App\Services\WeatherService;
use App\Services\IrrigationEngine;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class DashboardController extends Controller
{
    protected WeatherService $weatherService;
    protected IrrigationEngine $irrigationEngine;

    public function __construct(WeatherService $weatherService, IrrigationEngine $irrigationEngine)
    {
        $this->weatherService = $weatherService;
        $this->irrigationEngine = $irrigationEngine;
    }

    /**
     * Render the main dashboard depending on user role.
     */
    public function index()
    {
        $user = Auth::user();
        
        // Auto-run smart irrigation optimizer to calculate water adjustments dynamically!
        if ($user->role === 'farmer') {
            $this->irrigationEngine->optimizeFutureIrrigations($user);
        }

        // 1. Get regional weather
        $region = $user->region ?? 'Souss-Massa';
        $weather = $this->weatherService->getWeather($region);

        // 2. Load Notifications
        $notifications = Notification::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        $unreadNotificationsCount = Notification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        // 3. Assemble Farmer Analytics
        if ($user->role === 'farmer') {
            $activeCultures = Culture::where('user_id', $user->id)
                ->where('status', '!=', 'Harvested')
                ->with('cropType')
                ->get();

            $totalSurface = $activeCultures->sum('surface');
            $activeCropsCount = $activeCultures->count();

            $completedWateringsCount = Irrigation::whereHas('culture', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                })
                ->where('status', 'Completed')
                ->count();

            // Calculate exact smart water savings in liters!
            // We compare actual water_quantity to the crop's base_water_requirement when smart adjusted
            $smartIrrigations = Irrigation::whereHas('culture', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                })
                ->where('is_smart_adjusted', true)
                ->with('culture.cropType')
                ->get();

            $totalLitersSaved = 0.0;
            foreach ($smartIrrigations as $ir) {
                $baseReq = (float) $ir->culture->cropType->base_water_requirement;
                $actual = (float) $ir->water_quantity;
                $savedMm = max(0, $baseReq - $actual);
                $surfaceM2 = (float) $ir->culture->surface * 10000;
                $totalLitersSaved += ($savedMm * $surfaceM2);
            }

            // Next watering scheduled
            $nextWatering = Irrigation::whereHas('culture', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                })
                ->where('status', 'Scheduled')
                ->where('scheduled_date', '>=', Carbon::today()->toDateString())
                ->with('culture.cropType')
                ->orderBy('scheduled_date', 'asc')
                ->first();

            return Inertia::render('Dashboard', [
                'user' => $user,
                'weather' => $weather,
                'notifications' => $notifications,
                'unreadCount' => $unreadNotificationsCount,
                'stats' => [
                    'totalSurface' => round($totalSurface, 2),
                    'activeCropsCount' => $activeCropsCount,
                    'completedWaterings' => $completedWateringsCount,
                    'litersSaved' => round($totalLitersSaved),
                    'nextWatering' => $nextWatering,
                ]
            ]);
        }

        // 4. Assemble Admin Analytics (National Scale)
        $totalFarmers = User::where('role', 'farmer')->count();
        $totalCropsGlobal = Culture::count();
        $totalMaterials = Material::count();
        $totalPriceIndexes = Price::count();

        // System overview price trends (averages)
        $avgTomatoPrice = Price::where('slug', 'like', 'tomates%')->avg('current_price') ?? 0.0;
        $avgOlivePrice = Price::where('slug', 'like', 'olives%')->avg('current_price') ?? 0.0;
        $avgWheatPrice = Price::where('slug', 'like', 'ble%')->avg('current_price') ?? 0.0;

        return Inertia::render('Dashboard', [
            'user' => $user,
            'weather' => $weather,
            'notifications' => $notifications,
            'unreadCount' => $unreadNotificationsCount,
            'stats' => [
                'totalFarmers' => $totalFarmers,
                'totalCropsGlobal' => $totalCropsGlobal,
                'totalMaterials' => $totalMaterials,
                'totalPriceIndexes' => $totalPriceIndexes,
                'avgPrices' => [
                    'tomatoes' => round($avgTomatoPrice, 2),
                    'olives' => round($avgOlivePrice, 2),
                    'wheat' => round($avgWheatPrice, 2),
                ]
            ]
        ]);
    }

    /**
     * Mark a notification as read via API.
     */
    public function markAsRead(Notification $notification)
    {
        if ($notification->user_id !== Auth::id()) {
            return response()->json(['error' => 'Non autorisé.'], 403);
        }

        $notification->update(['is_read' => true]);

        return response()->json(['success' => true]);
    }

    /**
     * Mark all notifications as read.
     */
    public function markAllAsRead()
    {
        Notification::where('user_id', Auth::id())
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return back();
    }
}
