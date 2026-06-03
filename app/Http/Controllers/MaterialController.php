<?php

namespace App\Http\Controllers;

use App\Models\Material;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Str;

class MaterialController extends Controller
{
    /**
     * Display the catalog list of materials.
     */
    public function index()
    {
        $materials = Material::orderBy('category', 'asc')
            ->orderBy('name_fr', 'asc')
            ->get();

        return Inertia::render('Materials/Catalog', [
            'materials' => $materials,
            'userRole' => Auth::user()?->role ?? 'guest',
           // 'userRole' => Auth::user()->role,
        ]);
    }

    /**
     * Create a new catalog item (Admin only).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name_fr' => 'required|string|max:255',
            'name_ar' => 'required|string|max:255',
            'description_fr' => 'nullable|string',
            'description_ar' => 'nullable|string',
            'specifications_fr' => 'nullable|string',
            'category' => 'required|string|in:Tracteurs,Pompes d\'eau,Engrais,Outils,Équipements,Semences',
            'price' => 'required|numeric|min:0',
            'unit' => 'required|string|max:50',
            'is_available' => 'required|boolean',
            'image_url' => 'nullable|url',
        ]);

        $validated['slug'] = Str::slug($validated['name_fr']) . '-' . rand(100, 999);
        $validated['image_path'] = strtolower(Str::slug($validated['category'])); // auto image category slug

        Material::create($validated);

        return redirect()->route('materials.index')
            ->with('success', 'Matériel agricole ajouté avec succès au catalogue !');
    }

    /**
     * Update an item's details or availability (Admin or auto rent updates).
     */
    public function update(Request $request, Material $material)
    {
        $validated = $request->validate([
            'name_fr' => 'sometimes|required|string|max:255',
            'name_ar' => 'sometimes|required|string|max:255',
            'description_fr' => 'nullable|string',
            'description_ar' => 'nullable|string',
            'price' => 'sometimes|required|numeric|min:0',
            'unit' => 'sometimes|required|string|max:50',
            'is_available' => 'required|boolean',
        ]);

        $material->update($validated);

        return redirect()->route('materials.index')
            ->with('success', 'Matériel agricole mis à jour avec succès !');
    }

    /**
     * Handle mock renting (Farmer locks/requests equipment).
     */
    public function rent(Material $material)
    {
        if ($material->is_available) {
            $material->update(['is_available' => false]);
            return redirect()->route('materials.index')
                ->with('success', 'Votre demande de réservation a été enregistrée. L\'administration vous contactera rapidement !');
        }

        return redirect()->route('materials.index')
            ->with('error', 'Ce matériel n\'est pas disponible pour le moment.');
    }

    /**
     * Delete an item (Admin only).
     */
    public function destroy(Material $material)
    {
        $material->delete();

        return redirect()->route('materials.index')
            ->with('success', 'Le matériel a été retiré du catalogue.');
    }
}
