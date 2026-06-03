<?php

namespace App\Http\Controllers;

use App\Models\Price;
use App\Models\PriceHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Support\Str;

class PriceController extends Controller
{
    /**
     * Display market prices & trends.
     */
    public function index()
    {
        // Load all prices along with their 10-day history for the interactive charts
        $prices = Price::with('histories')
            ->orderBy('category', 'asc')
            ->orderBy('product_name_fr', 'asc')
            ->get();

        return Inertia::render('Prices', [
            'prices' => $prices,
            'userRole' => Auth::user()?->role ?? 'guest',
           // 'userRole' => Auth::user()->role,
        ]);
    }

    /**
     * Store/create a new market price (Admin only).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'product_name_fr' => 'required|string|max:255',
            'product_name_ar' => 'required|string|max:255',
            'category' => 'required|string|in:Légumes,Fruits,Céréales',
            'current_price' => 'required|numeric|min:0.1',
            'unit' => 'required|string|max:50',
            'region' => 'required|string|max:255',
        ]);

        $validated['slug'] = Str::slug($validated['product_name_fr']) . '-' . rand(100, 999);

        $price = Price::create($validated);

        // Record the first price history entry
        PriceHistory::create([
            'price_id' => $price->id,
            'price' => $price->current_price,
            'recorded_date' => now()->toDateString(),
        ]);

        return redirect()->route('prices.index')
            ->with('success', 'Nouveau produit agricole ajouté aux index de prix !');
    }

    /**
     * Update an existing price index (Admin only).
     * Automatically registers a new daily history entry if the price changed.
     */
    public function update(Request $request, Price $price)
    {
        $validated = $request->validate([
            'current_price' => 'required|numeric|min:0.1',
        ]);

        $oldPrice = (float) $price->current_price;
        $newPrice = (float) $validated['current_price'];

        $price->update([
            'current_price' => $newPrice,
        ]);

        // If the price changed, register a new entry in price history
        if ($oldPrice !== $newPrice) {
            PriceHistory::create([
                'price_id' => $price->id,
                'price' => $newPrice,
                'recorded_date' => now()->toDateString(),
            ]);
        }

        return redirect()->route('prices.index')
            ->with('success', 'Prix agricole mis à jour avec succès !');
    }

    /**
     * Remove a price index (Admin only).
     */
    public function destroy(Price $price)
    {
        $price->delete();

        return redirect()->route('prices.index')
            ->with('success', 'Le produit a été retiré des index.');
    }
}
