# Claude Code — Agriculture Intelligente: Full Upgrade Plan

## Project Context

This is a Laravel 11 + React (Inertia.js) app for smart Moroccan agriculture management.  
Stack: PHP/Laravel backend, React JSX frontend via Inertia, Tailwind or custom CSS variables.

The goal is to fix bugs, complete missing features, and align the UI with the target design (green agricultural theme, professional sidebar layout, card-based UI).

---

## PHASE 1 — Fix Critical Bugs (Do This First)

### 1.1 — Fix User Model

`app/Models/User.php` is missing `role` and `region` in `$fillable`. The entire app depends on these.

```php
protected $fillable = [
    'name',
    'email',
    'password',
    'role',      // 'farmer' | 'admin'
    'region',    // e.g. 'Souss-Massa', 'Gharb', etc.
    'phone',     // optional contact
];
```

Also add a migration if it doesn't exist:
```
php artisan make:migration add_role_region_to_users_table
```

Migration content:
```php
Schema::table('users', function (Blueprint $table) {
    $table->string('role')->default('farmer')->after('email');
    $table->string('region')->nullable()->after('role');
    $table->string('phone')->nullable()->after('region');
});
```

### 1.2 — Fix Registration: Add Role + Region Selection

`app/Http/Controllers/Auth/RegisteredUserController.php` — update `store()`:

```php
$request->validate([
    'name'     => 'required|string|max:255',
    'email'    => 'required|string|lowercase|email|max:255|unique:users',
    'password' => ['required', 'confirmed', Rules\Password::defaults()],
    'role'     => 'required|in:farmer,admin',
    'region'   => 'required_if:role,farmer|nullable|string',
    'phone'    => 'nullable|string|max:20',
]);

$user = User::create([
    'name'     => $request->name,
    'email'    => $request->email,
    'password' => Hash::make($request->password),
    'role'     => $request->role,
    'region'   => $request->region,
    'phone'    => $request->phone,
]);
```

### 1.3 — Add Role Middleware

Create `app/Http/Middleware/RoleMiddleware.php`:
```php
<?php
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string $role): mixed
    {
        if (!auth()->check() || auth()->user()->role !== $role) {
            abort(403, 'Accès refusé.');
        }
        return $next($request);
    }
}
```

Register it in `bootstrap/app.php` (Laravel 11):
```php
->withMiddleware(function (Middleware $middleware) {
    $middleware->alias([
        'role' => \App\Http\Middleware\RoleMiddleware::class,
    ]);
})
```

---

## PHASE 2 — Admin Features

### 2.1 — Admin Routes

Add to `routes/web.php` inside the `role:admin` group:

```php
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/users', [AdminController::class, 'users'])->name('users');
    Route::patch('/users/{user}/role', [AdminController::class, 'updateRole'])->name('users.role');
    Route::delete('/users/{user}', [AdminController::class, 'destroyUser'])->name('users.destroy');
    
    Route::get('/stats', [AdminController::class, 'stats'])->name('stats');
});
```

### 2.2 — Create AdminController

`app/Http/Controllers/AdminController.php`:

```php
<?php
namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Culture;
use App\Models\Irrigation;
use App\Models\Price;
use App\Models\Material;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function users()
    {
        $users = User::withCount(['cultures'])->latest()->paginate(20);
        return Inertia::render('Admin/Users', ['users' => $users]);
    }

    public function updateRole(User $user, Request $request)
    {
        $request->validate(['role' => 'required|in:farmer,admin']);
        $user->update(['role' => $request->role]);
        return back()->with('success', 'Rôle mis à jour.');
    }

    public function destroyUser(User $user)
    {
        $user->delete();
        return back()->with('success', 'Utilisateur supprimé.');
    }

    public function stats()
    {
        return Inertia::render('Admin/Stats', [
            'totalFarmers'     => User::where('role', 'farmer')->count(),
            'totalCrops'       => Culture::count(),
            'totalIrrigations' => Irrigation::count(),
            'byRegion'         => User::where('role', 'farmer')
                                       ->selectRaw('region, count(*) as count')
                                       ->groupBy('region')
                                       ->get(),
        ]);
    }
}
```

### 2.3 — User Model: Add Relationships

```php
public function cultures()
{
    return $this->hasMany(Culture::class);
}

public function irrigations()
{
    return $this->hasManyThrough(Irrigation::class, Culture::class);
}
```

---

## PHASE 3 — New Pages (React/Inertia)

### 3.1 — Redesign Registration Page

`resources/js/Pages/Auth/Register.jsx` — rewrite to match the agricultural green design:

- Two-column layout: left side green gradient with logo/tagline, right side form
- Role selector: two cards — "Agriculteur" (farmer icon) and "Administrateur" (shield icon)
- Show region dropdown only when "Agriculteur" is selected
- Regions: Souss-Massa, Gharb, Saïss, Haouz, Moulouya
- Phone field (optional)
- Green primary button "Créer mon compte"
- Design uses: font 'Plus Jakarta Sans', green palette (#2f7d4f primary), card style with shadows

### 3.2 — Redesign Login Page

`resources/js/Pages/Auth/Login.jsx`:
- Same two-column layout as Register
- Left: green panel with app logo "AgriMaroc", tagline "L'agriculture intelligente au Maroc"
- Right: clean login form
- "Se connecter" button in green

### 3.3 — Admin Users Management Page

Create `resources/js/Pages/Admin/Users.jsx`:
- Table of all users with: name, email, role badge, region, cultures count, joined date
- Role badge: green pill for "Agriculteur", blue for "Admin"
- Actions: change role (dropdown), delete user (with confirm dialog)
- Search bar at top
- Pagination

### 3.4 — Dedicated Météo Page

Create `resources/js/Pages/Meteo.jsx` and add route:
```php
Route::get('/meteo', [MeteoController::class, 'index'])->name('meteo.index');
```

Create `app/Http/Controllers/MeteoController.php`:
```php
public function index()
{
    $user = auth()->user();
    $regions = ['Souss-Massa', 'Gharb', 'Saïss', 'Haouz', 'Moulouya'];
    
    $weatherData = [];
    foreach ($regions as $region) {
        $weatherData[$region] = $this->weatherService->getWeather($region);
    }
    
    return Inertia::render('Meteo', [
        'weatherData' => $weatherData,
        'userRegion'  => $user->region ?? 'Souss-Massa',
    ]);
}
```

The Météo page should show:
- Region tabs/selector at top
- Large current weather card (temp, humidity, wind, description, icon)
- 5-day forecast row with day name, icon, min/max temp, rain
- Agricultural advice panel: "Conseil irrigations" based on weather (if rain > 5mm → no irrigation needed)

### 3.5 — Update AuthenticatedLayout Navigation

`resources/js/Layouts/AuthenticatedLayout.jsx` — redesign sidebar/navbar to include:

**For Farmers:**
- Dashboard
- Mes Cultures
- Irrigation
- Météo (new)
- Prix du Marché
- Équipements

**For Admins:**
- Dashboard
- Gestion Utilisateurs (new)
- Catalogue Matériel
- Prix & Indices
- Météo (new)
- Statistiques (new)

---

## PHASE 4 — UI Design System

All pages should use these consistent CSS variables (add to `resources/css/app.css`):

```css
:root {
    --green: #2f7d4f;
    --green-deep: #1e5c37;
    --green-700: #1a4d2e;
    --green-tint: #e8f5ee;
    --green-wash: #f0faf4;
    --water: #2f9fb5;
    --water-tint: #e6f6fa;
    --soil: #8b5e3c;
    --soil-tint: #f5ede6;
    --sky: #3b82f6;
    --sky-tint: #eff6ff;
    --gold: #c9951a;
    --gold-tint: #fef9ec;
    --warn: #e67e22;
    --warn-tint: #fef3ea;
    --danger: #dc2626;
    --ink: #1a1f1a;
    --ink-2: #3d4a3d;
    --ink-3: #6b7a6b;
    --surface: #ffffff;
    --surface-2: #f7faf8;
    --line: #e5ede8;
    --shadow: 0 2px 12px rgba(0,0,0,.08);
    --mono: 'IBM Plex Mono', monospace;
    --r-lg: 14px;
    --r-xl: 20px;
}
```

Key component classes to add:
```css
.agri-card {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--r-xl);
    box-shadow: var(--shadow);
}
.agri-stat {
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--r-xl);
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}
.agri-chip {
    display: inline-flex;
    align-items: center;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
}
.agri-btn {
    background: var(--green);
    color: #fff;
    border: none;
    border-radius: 10px;
    padding: 10px 20px;
    font-weight: 700;
    cursor: pointer;
    transition: background .15s;
}
.agri-btn:hover { background: var(--green-deep); }
.agri-btn-outline {
    background: transparent;
    color: var(--green);
    border: 1.5px solid var(--green);
    border-radius: 10px;
    padding: 9px 18px;
    font-weight: 700;
    cursor: pointer;
}
```

---

## PHASE 5 — Additional Professional Features

### 5.1 — Seeders for Demo Data

Create `database/seeders/DatabaseSeeder.php` with:
- 1 admin user: email `admin@agrimaroc.ma`, password `admin123`
- 5 farmer users across different regions
- 10 crop types (tomates, olives, blé, orge, agrumes, etc.)
- Sample cultures, irrigations, prices, materials

Run with: `php artisan db:seed`

### 5.2 — Notifications: Add Admin Alerts

When a farmer creates a culture, send admin a notification.
Create an Observer: `app/Observers/CultureObserver.php`

### 5.3 — Price Trends API

Add `GET /api/prices/trends` endpoint that returns 6-month price history per crop for chart visualization.

### 5.4 — Export Feature (Admin)

Add `GET /admin/export/farmers` route that exports farmer list as CSV using Laravel Excel or simple CSV response.

---

## PHASE 6 — Final Checklist

After implementing all phases, verify:

- [ ] `php artisan migrate:fresh --seed` runs without errors
- [ ] Farmer can register with region selection
- [ ] Admin can register (role=admin selected on form)
- [ ] Farmer dashboard shows weather, stats, crops, next irrigation
- [ ] Admin dashboard shows platform-wide stats (farmers count, crops, materials)
- [ ] `/meteo` page works for all 5 regions
- [ ] `/admin/users` shows all users with role management
- [ ] Navigation shows correct links per role
- [ ] All pages use the green design system (CSS variables)
- [ ] Mobile responsive (use CSS grid with auto-fit or media queries)

---

## How to Run Locally

```bash
cd agriculture-intellegente
composer install
npm install
cp .env.example .env
php artisan key:generate
# Set DB_* in .env, then:
php artisan migrate --seed
npm run dev
php artisan serve
```

Optional: Add `OPENWEATHER_API_KEY=your_key` in `.env` for live weather.

---

## Notes for Claude Code

- All React pages use Inertia.js — use `usePage().props` to access shared data
- Use `<Link>` from `@inertiajs/react` for navigation (not `<a>`)
- Laravel uses `Inertia::render('PageName', [...props])` to pass data
- Do NOT use localStorage (not supported in this env)
- Keep all new React components as single JSX files in `resources/js/Pages/`
- Use the existing `AuthenticatedLayout` wrapper for all authenticated pages
- Validate with `php artisan test` after each phase if tests exist
