<?php

namespace App\Http\Controllers;

use App\Models\Tool;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Str;

class ToolController extends Controller
{
    /**
     * Display the tools & equipment catalog.
     */
    public function index()
    {
        $tools = Tool::orderBy('category', 'asc')
            ->orderBy('name_fr', 'asc')
            ->get();

        return Inertia::render('Tools/Index', [
            'tools' => $tools,
            'userRole' => Auth::user()?->role ?? 'guest',
        ]);
    }

    /**
     * Create a new tool (Admin only).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name_fr' => 'required|string|max:255',
            'name_ar' => 'required|string|max:255',
            'description_fr' => 'nullable|string',
            'description_ar' => 'nullable|string',
            'specifications_fr' => 'nullable|string',
            'category' => 'required|string|in:Tracteurs & Engins,Pompes & Irrigation,Outils Manuels,Outils Électriques,Protection & Sécurité,Mesure & Contrôle,Engrais & Intrants,Semences',
            'price' => 'required|numeric|min:0',
            'unit' => 'required|string|max:50',
            'is_available' => 'required|boolean',
            'image_url' => 'nullable|url',
        ]);

        $validated['slug'] = Str::slug($validated['name_fr']) . '-' . rand(100, 999);

        Tool::create($validated);

        return redirect()->route('tools.index')
            ->with('success', 'Outil agricole ajouté avec succès au catalogue !');
    }

    /**
     * Update a tool's details or availability (Admin).
     */
    public function update(Request $request, Tool $tool)
    {
        $validated = $request->validate([
            'name_fr' => 'sometimes|required|string|max:255',
            'name_ar' => 'sometimes|required|string|max:255',
            'description_fr' => 'nullable|string',
            'description_ar' => 'nullable|string',
            'specifications_fr' => 'nullable|string',
            'price' => 'sometimes|required|numeric|min:0',
            'unit' => 'sometimes|required|string|max:50',
            'is_available' => 'required|boolean',
            'image_url' => 'nullable|url',
        ]);

        $tool->update($validated);

        return redirect()->route('tools.index')
            ->with('success', 'Outil agricole mis à jour avec succès !');
    }

    /**
     * Handle tool borrowing (Farmer borrows/requests tool).
     */
    public function borrow(Tool $tool)
    {
        if ($tool->is_available) {
            $tool->update(['is_available' => false]);
            return redirect()->route('tools.index')
                ->with('success', 'Votre demande d\'emprunt a été enregistrée. L\'administration vous contactera rapidement !');
        }

        return redirect()->route('tools.index')
            ->with('error', 'Cet outil n\'est pas disponible pour le moment.');
    }

    /**
     * Delete a tool (Admin only).
     */
    public function destroy(Tool $tool)
    {
        $tool->delete();

        return redirect()->route('tools.index')
            ->with('success', 'L\'outil a été retiré du catalogue.');
    }
}
