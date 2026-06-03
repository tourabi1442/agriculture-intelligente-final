<?php

namespace App\Http\Controllers;

use App\Models\Culture;
use App\Models\CropType;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CropController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $user = Auth::user();
        
        // Get farmer's crop fields, loaded with their crop metadata
        $cultures = Culture::where('user_id', $user->id)
            ->with('cropType')
            ->orderBy('plantation_date', 'desc')
            ->get();

        // Get all available crop types for the selection form
        $cropTypes = CropType::orderBy('name_fr', 'asc')->get();

        return Inertia::render('Cultures/Index', [
            'cultures' => $cultures,
            'cropTypes' => $cropTypes,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'crop_type_id' => 'required|exists:crop_types,id',
            'surface' => 'required|numeric|min:0.01|max:10000',
            'plantation_date' => 'required|date|before_or_equal:today',
            'status' => 'required|string|in:Planted,Growing,Harvested',
        ]);

        $validated['user_id'] = Auth::id();

        Culture::create($validated);

        return redirect()->route('cultures.index')
            ->with('success', 'Votre culture a été enregistrée avec succès !');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Culture $culture)
    {
        // Enforce ownership
        if ($culture->user_id !== Auth::id()) {
            abort(403, 'Action non autorisée.');
        }

        $validated = $request->validate([
            'surface' => 'required|numeric|min:0.01|max:10000',
            'plantation_date' => 'required|date|before_or_equal:today',
            'status' => 'required|string|in:Planted,Growing,Harvested',
        ]);

        $culture->update($validated);

        return redirect()->route('cultures.index')
            ->with('success', 'Votre culture a été mise à jour avec succès !');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Culture $culture)
    {
        // Enforce ownership
        if ($culture->user_id !== Auth::id()) {
            abort(403, 'Action non autorisée.');
        }

        $culture->delete();

        return redirect()->route('cultures.index')
            ->with('success', 'La culture a été supprimée avec succès.');
    }
}
