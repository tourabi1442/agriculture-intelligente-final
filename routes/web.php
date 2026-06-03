<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\CropController;
use App\Http\Controllers\IrrigationController;
use App\Http\Controllers\PriceController;
use App\Http\Controllers\MaterialController;
use App\Http\Controllers\ToolController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\MeteoController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Redirect root to login if guest, dashboard if authenticated
Route::get('/', function () {
    return auth()->check() 
        ? redirect()->route('dashboard') 
        : redirect()->route('login');
});

// Authenticated Routes
Route::middleware(['auth'])->group(function () {
    
    // Unified Dynamic Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Notifications
    Route::post('/notifications/read-all', [DashboardController::class, 'markAllAsRead'])->name('notifications.readAll');
    Route::patch('/notifications/{notification}/read', [DashboardController::class, 'markAsRead'])->name('notifications.read');

    // Crop Management (Farmer only can access, and resource methods enforce ownership)
    Route::resource('cultures', CropController::class)->except(['create', 'show', 'edit']);

    // Irrigation Planner & Smart Calculator
    Route::get('/irrigations/recommendation', [IrrigationController::class, 'getRecommendation'])->name('irrigations.recommendation');
    Route::post('/irrigations/{irrigation}/complete', [IrrigationController::class, 'complete'])->name('irrigations.complete');
    Route::resource('irrigations', IrrigationController::class)->only(['index', 'store', 'destroy']);

    // Météo agricole (all authenticated users)
    Route::get('/meteo', [MeteoController::class, 'index'])->name('meteo.index');

    // Price index (Both roles can view, admin can edit)
    Route::get('/prices', [PriceController::class, 'index'])->name('prices.index');
    
    // Legacy redirect: /materials → /tools (merged catalog)
    Route::get('/materials', fn() => redirect()->route('tools.index'))->name('materials.index');
    Route::post('/materials/{material}/rent', [MaterialController::class, 'rent'])->name('materials.rent');

    // Tools & Equipment (Both roles can view, farmer can borrow)
    Route::get('/tools', [ToolController::class, 'index'])->name('tools.index');
    Route::post('/tools/{tool}/borrow', [ToolController::class, 'borrow'])->name('tools.borrow');

    // Profile Management
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Admin Only
    Route::middleware('role:admin')->group(function () {
        // Catalog management
        Route::post('/prices', [PriceController::class, 'store'])->name('prices.store');
        Route::patch('/prices/{price}', [PriceController::class, 'update'])->name('prices.update');
        Route::delete('/prices/{price}', [PriceController::class, 'destroy'])->name('prices.destroy');

        Route::post('/materials', [MaterialController::class, 'store'])->name('materials.store');
        Route::patch('/materials/{material}', [MaterialController::class, 'update'])->name('materials.update');
        Route::delete('/materials/{material}', [MaterialController::class, 'destroy'])->name('materials.destroy');

        Route::post('/tools', [ToolController::class, 'store'])->name('tools.store');
        Route::patch('/tools/{tool}', [ToolController::class, 'update'])->name('tools.update');
        Route::delete('/tools/{tool}', [ToolController::class, 'destroy'])->name('tools.destroy');

        // Admin user management & stats
        Route::prefix('admin')->name('admin.')->group(function () {
            Route::get('/users', [AdminController::class, 'users'])->name('users');
            Route::patch('/users/{user}/role', [AdminController::class, 'updateRole'])->name('users.role');
            Route::delete('/users/{user}', [AdminController::class, 'destroyUser'])->name('users.destroy');
            Route::get('/stats', [AdminController::class, 'stats'])->name('stats');
        });
    });
});

require __DIR__.'/auth.php';

