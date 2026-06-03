<?php

namespace App\Http\Controllers;

use App\Models\Irrigation;
use App\Models\Culture;
use App\Services\IrrigationEngine;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Carbon\Carbon;

class IrrigationController extends Controller
{
    protected IrrigationEngine $irrigationEngine;

    public function __construct(IrrigationEngine $irrigationEngine)
    {
        $this->irrigationEngine = $irrigationEngine;
    }

    /**
     * Display a listing of planned and completed irrigations.
     */
    public function index()
    {
        $user = Auth::user();
        
        // Load farmer's active cultures
        $cultures = Culture::where('user_id', $user->id)
            ->where('status', '!=', 'Harvested')
            ->with('cropType')
            ->get();

        // Load historical and upcoming irrigations
        $irrigations = Irrigation::whereHas('culture', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->with('culture.cropType')
            ->orderBy('scheduled_date', 'desc')
            ->get();

        // Generate recommendations for today for all active cultures
        $today = Carbon::now()->toDateString();
        $recommendations = [];
        foreach ($cultures as $culture) {
            $recommendations[$culture->id] = $this->irrigationEngine->generateRecommendation($culture, $today);
        }

        return Inertia::render('Irrigation/Calendar', [
            'irrigations' => $irrigations,
            'cultures' => $cultures,
            'todayRecommendations' => $recommendations,
            'todayDate' => $today,
        ]);
    }

    /**
     * Get real-time recommendation via JSON for front-end dynamics.
     */
    public function getRecommendation(Request $request)
    {
        $request->validate([
            'culture_id' => 'required|exists:cultures,id',
            'date' => 'required|date',
        ]);

        $culture = Culture::with('user', 'cropType')->findOrFail($request->culture_id);
        
        // Enforce ownership
        if ($culture->user_id !== Auth::id()) {
            return response()->json(['error' => 'Non autorisé.'], 403);
        }

        $recommendation = $this->irrigationEngine->generateRecommendation($culture, $request->date);

        return response()->json($recommendation);
    }

    /**
     * Store a newly scheduled watering.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'culture_id' => 'required|exists:cultures,id',
            'water_quantity' => 'required|numeric|min:0',
            'scheduled_date' => 'required|date|after_or_equal:today',
            'notes' => 'nullable|string',
        ]);

        $culture = Culture::findOrFail($validated['culture_id']);

        // Enforce ownership
        if ($culture->user_id !== Auth::id()) {
            abort(403, 'Non autorisé.');
        }

        // Check if this was a smart adjustment
        $today = Carbon::now()->toDateString();
        $recommendation = $this->irrigationEngine->generateRecommendation($culture, $validated['scheduled_date']);
        
        $validated['is_smart_adjusted'] = $recommendation['is_smart_adjusted'];
        $validated['rain_forecast_mm'] = $recommendation['rain_forecast_mm'];
        $validated['status'] = 'Scheduled';

        Irrigation::create($validated);

        return redirect()->route('irrigations.index')
            ->with('success', 'Votre arrosage a été planifié avec succès !');
    }

    /**
     * Mark the irrigation as completed.
     */
    public function complete(Irrigation $irrigation)
    {
        // Enforce ownership
        if ($irrigation->culture->user_id !== Auth::id()) {
            abort(403, 'Non autorisé.');
        }

        $irrigation->update([
            'status' => 'Completed',
        ]);

        // Update culture watering stamp
        $irrigation->culture->update([
            'last_watered_at' => now(),
        ]);

        return redirect()->route('irrigations.index')
            ->with('success', 'Arrosage marqué comme complété. Sol hydraté !');
    }

    /**
     * Cancel/delete the scheduled irrigation.
     */
    public function destroy(Irrigation $irrigation)
    {
        // Enforce ownership
        if ($irrigation->culture->user_id !== Auth::id()) {
            abort(403, 'Non autorisé.');
        }

        $irrigation->delete();

        return redirect()->route('irrigations.index')
            ->with('success', 'L\'arrosage planifié a été annulé.');
    }
}
