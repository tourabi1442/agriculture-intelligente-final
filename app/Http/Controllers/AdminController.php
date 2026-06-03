<?php

namespace App\Http\Controllers;

use App\Models\Culture;
use App\Models\Irrigation;
use App\Models\Price;
use App\Models\Tool;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function users(Request $request): Response
    {
        $query = User::withCount('cultures')
            ->orderByDesc('created_at');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('region', 'like', "%{$search}%");
            });
        }

        if ($role = $request->input('role')) {
            $query->where('role', $role);
        }

        $users = $query->paginate(15)->withQueryString();

        return Inertia::render('Admin/Users', [
            'users'   => $users,
            'filters' => $request->only(['search', 'role']),
            'stats'   => [
                'total'   => User::count(),
                'farmers' => User::where('role', 'farmer')->count(),
                'admins'  => User::where('role', 'admin')->count(),
            ],
        ]);
    }

    public function updateRole(Request $request, User $user): RedirectResponse
    {
        $request->validate(['role' => 'required|in:farmer,admin']);

        if ($user->id === auth()->id()) {
            return back()->with('error', 'Vous ne pouvez pas modifier votre propre rôle.');
        }

        $user->update(['role' => $request->role]);

        return back()->with('success', "Rôle de {$user->name} mis à jour en « {$request->role} ».");
    }

    public function destroyUser(User $user): RedirectResponse
    {
        if ($user->id === auth()->id()) {
            return back()->with('error', 'Vous ne pouvez pas supprimer votre propre compte.');
        }

        $name = $user->name;
        $user->delete();

        return back()->with('success', "L'utilisateur « {$name} » a été supprimé.");
    }

    public function stats(): Response
    {
        $byRegion = User::where('role', 'farmer')
            ->selectRaw('region, count(*) as total')
            ->whereNotNull('region')
            ->groupBy('region')
            ->orderByDesc('total')
            ->get();

        return Inertia::render('Admin/Stats', [
            'totalFarmers'     => User::where('role', 'farmer')->count(),
            'totalAdmins'      => User::where('role', 'admin')->count(),
            'totalCrops'       => Culture::count(),
            'totalIrrigations' => Irrigation::count(),
            'totalTools'       => Tool::count(),
            'totalPrices'      => Price::count(),
            'byRegion'         => $byRegion,
            'recentUsers'      => User::latest()->take(5)->get(['id', 'name', 'email', 'role', 'region', 'created_at']),
        ]);
    }
}
