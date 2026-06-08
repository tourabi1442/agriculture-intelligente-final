<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\CropType;
use App\Models\Culture;
use App\Models\Irrigation;
use App\Models\Price;
use App\Models\PriceHistory;
use App\Models\Material;
use App\Models\Notification;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ─── 1. USERS ────────────────────────────────────────────────────────

        $admin = User::create([
            'name'               => 'Rachid El Alami',
            'email'              => 'admin@agri-intel.ma',
            'email_verified_at'  => now(),
            'password'           => Hash::make('password'),
            'role'               => 'admin',
            'phone'              => '0661987654',
            'region'             => 'National',
        ]);

        $admin2 = User::create([
            'name'               => 'Fatima Ezzahra Benali',
            'email'              => 'conseillere@agri-intel.ma',
            'email_verified_at'  => now(),
            'password'           => Hash::make('password'),
            'role'               => 'admin',
            'phone'              => '0670123456',
            'region'             => 'Rabat-Salé-Kénitra',
        ]);

        $farmer1 = User::create([
            'name'               => 'Mohamed Bouzidi',
            'email'              => 'farmer@agri-intel.ma',
            'email_verified_at'  => now(),
            'password'           => Hash::make('password'),
            'role'               => 'farmer',
            'phone'              => '0612345678',
            'region'             => 'Souss-Massa',
        ]);

        $farmer2 = User::create([
            'name'               => 'Hassan Ouazzani',
            'email'              => 'hassan@agri-intel.ma',
            'email_verified_at'  => now(),
            'password'           => Hash::make('password'),
            'role'               => 'farmer',
            'phone'              => '0655221133',
            'region'             => 'Fès-Meknès',
        ]);

        $farmer3 = User::create([
            'name'               => 'Aicha Benkirane',
            'email'              => 'aicha@agri-intel.ma',
            'email_verified_at'  => now(),
            'password'           => Hash::make('password'),
            'role'               => 'farmer',
            'phone'              => '0699887766',
            'region'             => 'Béni Mellal-Khénifra',
        ]);

        $farmer4 = User::create([
            'name'               => 'Youssef El Idrissi',
            'email'              => 'youssef@agri-intel.ma',
            'email_verified_at'  => now(),
            'password'           => Hash::make('password'),
            'role'               => 'farmer',
            'phone'              => '0644556677',
            'region'             => 'Rabat-Salé-Kénitra',
        ]);

        $farmer5 = User::create([
            'name'               => 'Khadija Moussaoui',
            'email'              => 'khadija@agri-intel.ma',
            'email_verified_at'  => now(),
            'password'           => Hash::make('password'),
            'role'               => 'farmer',
            'phone'              => '0677334455',
            'region'             => 'Marrakech-Safi',
        ]);

        // ─── 2. CROP TYPES ───────────────────────────────────────────────────

        $cropTypesData = [
            [
                'name_fr' => 'Blé Dur',
                'name_ar' => 'قمح صلب',
                'slug' => 'ble-dur',
                'base_water_requirement' => 4.50,
                'optimal_temp_min' => 12.0,
                'optimal_temp_max' => 25.0,
                'growing_season' => 'Automne/Hiver',
            ],
            [
                'name_fr' => 'Blé Tendre',
                'name_ar' => 'قمح طري',
                'slug' => 'ble-tendre',
                'base_water_requirement' => 4.20,
                'optimal_temp_min' => 10.0,
                'optimal_temp_max' => 24.0,
                'growing_season' => 'Automne/Hiver',
            ],
            [
                'name_fr' => 'Olives (Olivier)',
                'name_ar' => 'زيتون',
                'slug' => 'olives',
                'base_water_requirement' => 3.00,
                'optimal_temp_min' => 15.0,
                'optimal_temp_max' => 35.0,
                'growing_season' => 'Toute l\'année',
            ],
            [
                'name_fr' => 'Tomates',
                'name_ar' => 'طماطم',
                'slug' => 'tomates',
                'base_water_requirement' => 5.50,
                'optimal_temp_min' => 18.0,
                'optimal_temp_max' => 30.0,
                'growing_season' => 'Printemps/Été',
            ],
            [
                'name_fr' => 'Pommes de terre',
                'name_ar' => 'بطاطس',
                'slug' => 'pommes-de-terre',
                'base_water_requirement' => 5.00,
                'optimal_temp_min' => 15.0,
                'optimal_temp_max' => 24.0,
                'growing_season' => 'Printemps',
            ],
            [
                'name_fr' => 'Oranges (Agrumes)',
                'name_ar' => 'برتقال (حمضيات)',
                'slug' => 'oranges',
                'base_water_requirement' => 4.80,
                'optimal_temp_min' => 13.0,
                'optimal_temp_max' => 32.0,
                'growing_season' => 'Toute l\'année',
            ],
            [
                'name_fr' => 'Menthe',
                'name_ar' => 'نعناع',
                'slug' => 'menthe',
                'base_water_requirement' => 6.00,
                'optimal_temp_min' => 14.0,
                'optimal_temp_max' => 28.0,
                'growing_season' => 'Printemps/Été',
            ],
            [
                'name_fr' => 'Orge',
                'name_ar' => 'شعير',
                'slug' => 'orge',
                'base_water_requirement' => 3.80,
                'optimal_temp_min' => 8.0,
                'optimal_temp_max' => 22.0,
                'growing_season' => 'Automne/Hiver',
            ],
            [
                'name_fr' => 'Maïs Grain',
                'name_ar' => 'ذرة حبة',
                'slug' => 'mais-grain',
                'base_water_requirement' => 6.50,
                'optimal_temp_min' => 18.0,
                'optimal_temp_max' => 35.0,
                'growing_season' => 'Printemps/Été',
            ],
            [
                'name_fr' => 'Poivrons',
                'name_ar' => 'فلفل',
                'slug' => 'poivrons',
                'base_water_requirement' => 5.20,
                'optimal_temp_min' => 20.0,
                'optimal_temp_max' => 32.0,
                'growing_season' => 'Printemps/Été',
            ],
            [
                'name_fr' => 'Courgettes',
                'name_ar' => 'كوسة',
                'slug' => 'courgettes',
                'base_water_requirement' => 4.80,
                'optimal_temp_min' => 18.0,
                'optimal_temp_max' => 30.0,
                'growing_season' => 'Printemps/Été',
            ],
            [
                'name_fr' => 'Amandier',
                'name_ar' => 'لوز',
                'slug' => 'amandier',
                'base_water_requirement' => 2.80,
                'optimal_temp_min' => 10.0,
                'optimal_temp_max' => 35.0,
                'growing_season' => 'Toute l\'année',
            ],
            [
                'name_fr' => 'Fraisier',
                'name_ar' => 'فراولة',
                'slug' => 'fraisier',
                'base_water_requirement' => 4.50,
                'optimal_temp_min' => 15.0,
                'optimal_temp_max' => 25.0,
                'growing_season' => 'Automne/Printemps',
            ],
            [
                'name_fr' => 'Arganier',
                'name_ar' => 'أركان',
                'slug' => 'arganier',
                'base_water_requirement' => 1.50,
                'optimal_temp_min' => 20.0,
                'optimal_temp_max' => 40.0,
                'growing_season' => 'Toute l\'année',
            ],
        ];

        $cropTypes = [];
        foreach ($cropTypesData as $data) {
            $cropTypes[$data['slug']] = CropType::create($data);
        }

        // ─── 3. CULTURES ─────────────────────────────────────────────────────

        // Mohamed (Souss-Massa) — olives, tomates, blé
        $cultureOlives = Culture::create([
            'user_id'         => $farmer1->id,
            'crop_type_id'    => $cropTypes['olives']->id,
            'surface'         => 3.50,
            'plantation_date' => Carbon::parse('2025-11-10'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subDays(2),
        ]);
        $cultureTomates = Culture::create([
            'user_id'         => $farmer1->id,
            'crop_type_id'    => $cropTypes['tomates']->id,
            'surface'         => 1.20,
            'plantation_date' => Carbon::parse('2026-03-05'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subHours(18),
        ]);
        $cultureBle = Culture::create([
            'user_id'         => $farmer1->id,
            'crop_type_id'    => $cropTypes['ble-dur']->id,
            'surface'         => 5.00,
            'plantation_date' => Carbon::parse('2025-12-15'),
            'status'          => 'Harvested',
            'last_watered_at' => Carbon::now()->subDays(10),
        ]);

        // Hassan (Meknès) — blé tendre, orge, maïs
        $cultureBleTendre = Culture::create([
            'user_id'         => $farmer2->id,
            'crop_type_id'    => $cropTypes['ble-tendre']->id,
            'surface'         => 8.00,
            'plantation_date' => Carbon::parse('2025-11-20'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subDays(3),
        ]);
        $cultureOrge = Culture::create([
            'user_id'         => $farmer2->id,
            'crop_type_id'    => $cropTypes['orge']->id,
            'surface'         => 4.50,
            'plantation_date' => Carbon::parse('2025-12-01'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subDays(5),
        ]);
        $cultureMais = Culture::create([
            'user_id'         => $farmer2->id,
            'crop_type_id'    => $cropTypes['mais-grain']->id,
            'surface'         => 3.00,
            'plantation_date' => Carbon::parse('2026-04-10'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subHours(12),
        ]);

        // Aicha (Tadla-Azilal) — betteraves sucrières remplacées par poivrons + courgettes + fraisier
        $culturePoivrons = Culture::create([
            'user_id'         => $farmer3->id,
            'crop_type_id'    => $cropTypes['poivrons']->id,
            'surface'         => 0.80,
            'plantation_date' => Carbon::parse('2026-02-20'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subHours(6),
        ]);
        $cultureCourgettes = Culture::create([
            'user_id'         => $farmer3->id,
            'crop_type_id'    => $cropTypes['courgettes']->id,
            'surface'         => 0.60,
            'plantation_date' => Carbon::parse('2026-03-10'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subHours(8),
        ]);
        $cultureFragola = Culture::create([
            'user_id'         => $farmer3->id,
            'crop_type_id'    => $cropTypes['fraisier']->id,
            'surface'         => 0.40,
            'plantation_date' => Carbon::parse('2025-10-15'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subHours(4),
        ]);

        // Youssef (Gharb) — oranges + menthe
        $cultureOranges = Culture::create([
            'user_id'         => $farmer4->id,
            'crop_type_id'    => $cropTypes['oranges']->id,
            'surface'         => 6.00,
            'plantation_date' => Carbon::parse('2024-08-01'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subDays(1),
        ]);
        $cultureMenthe = Culture::create([
            'user_id'         => $farmer4->id,
            'crop_type_id'    => $cropTypes['menthe']->id,
            'surface'         => 0.50,
            'plantation_date' => Carbon::parse('2026-03-01'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subHours(10),
        ]);

        // Khadija (Marrakech) — oliviers + amandiers + arganier
        $cultureOlivesK = Culture::create([
            'user_id'         => $farmer5->id,
            'crop_type_id'    => $cropTypes['olives']->id,
            'surface'         => 5.00,
            'plantation_date' => Carbon::parse('2024-01-15'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subDays(4),
        ]);
        $cultureAmandier = Culture::create([
            'user_id'         => $farmer5->id,
            'crop_type_id'    => $cropTypes['amandier']->id,
            'surface'         => 2.50,
            'plantation_date' => Carbon::parse('2023-11-01'),
            'status'          => 'Growing',
            'last_watered_at' => Carbon::now()->subDays(7),
        ]);

        // ─── 4. IRRIGATIONS ──────────────────────────────────────────────────

        // Mohamed — olives
        Irrigation::create([
            'culture_id'      => $cultureOlives->id,
            'water_quantity'  => 10.50,
            'scheduled_date'  => Carbon::now()->subDays(2)->toDateString(),
            'status'          => 'Completed',
            'notes'           => 'Arrosage périodique régulier.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureOlives->id,
            'water_quantity'  => 10.50,
            'scheduled_date'  => Carbon::now()->addDays(2)->toDateString(),
            'status'          => 'Scheduled',
            'notes'           => 'Calculé sur base des besoins de l\'olivier.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureOlives->id,
            'water_quantity'  => 10.50,
            'scheduled_date'  => Carbon::now()->addDays(6)->toDateString(),
            'status'          => 'Scheduled',
            'notes'           => 'Cycle bi-hebdomadaire.',
        ]);

        // Mohamed — tomates
        Irrigation::create([
            'culture_id'      => $cultureTomates->id,
            'water_quantity'  => 6.60,
            'scheduled_date'  => Carbon::now()->subHours(18)->toDateString(),
            'status'          => 'Completed',
            'notes'           => 'Arrosage matinal automatique.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureTomates->id,
            'water_quantity'  => 2.10,
            'scheduled_date'  => Carbon::now()->addDay()->toDateString(),
            'status'          => 'Scheduled',
            'is_smart_adjusted' => true,
            'rain_forecast_mm'  => 4.50,
            'notes'           => 'Quantité réduite automatiquement : pluie de 4.5mm prévue demain.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureTomates->id,
            'water_quantity'  => 6.60,
            'scheduled_date'  => Carbon::now()->addDays(3)->toDateString(),
            'status'          => 'Scheduled',
            'notes'           => 'Arrosage régulier J+3.',
        ]);

        // Hassan — blé tendre
        Irrigation::create([
            'culture_id'      => $cultureBleTendre->id,
            'water_quantity'  => 25.20,
            'scheduled_date'  => Carbon::now()->subDays(3)->toDateString(),
            'status'          => 'Completed',
            'notes'           => 'Irrigation par aspersion sur 8 ha.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureBleTendre->id,
            'water_quantity'  => 25.20,
            'scheduled_date'  => Carbon::now()->addDays(4)->toDateString(),
            'status'          => 'Scheduled',
            'notes'           => 'Prochain cycle d\'aspersion.',
        ]);

        // Hassan — maïs
        Irrigation::create([
            'culture_id'      => $cultureMais->id,
            'water_quantity'  => 19.50,
            'scheduled_date'  => Carbon::now()->subHours(12)->toDateString(),
            'status'          => 'Completed',
            'notes'           => 'Stade végétatif actif, besoins élevés.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureMais->id,
            'water_quantity'  => 4.00,
            'scheduled_date'  => Carbon::now()->addDays(1)->toDateString(),
            'status'          => 'Scheduled',
            'is_smart_adjusted' => true,
            'rain_forecast_mm'  => 15.50,
            'notes'           => 'Irrigation fortement réduite : pluie de 15.5mm prévue.',
        ]);

        // Aicha — poivrons
        Irrigation::create([
            'culture_id'      => $culturePoivrons->id,
            'water_quantity'  => 4.16,
            'scheduled_date'  => Carbon::now()->subHours(6)->toDateString(),
            'status'          => 'Completed',
            'notes'           => 'Goutte-à-goutte matin.',
        ]);
        Irrigation::create([
            'culture_id'      => $culturePoivrons->id,
            'water_quantity'  => 4.16,
            'scheduled_date'  => Carbon::now()->addDay()->toDateString(),
            'status'          => 'Scheduled',
            'notes'           => 'Goutte-à-goutte quotidien.',
        ]);

        // Aicha — fraisier
        Irrigation::create([
            'culture_id'      => $cultureFragola->id,
            'water_quantity'  => 1.80,
            'scheduled_date'  => Carbon::now()->subHours(4)->toDateString(),
            'status'          => 'Completed',
            'notes'           => 'Arrosage doux matin.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureFragola->id,
            'water_quantity'  => 1.80,
            'scheduled_date'  => Carbon::now()->addDay()->toDateString(),
            'status'          => 'Scheduled',
            'notes'           => 'Cycle quotidien fraisier.',
        ]);

        // Youssef — oranges
        Irrigation::create([
            'culture_id'      => $cultureOranges->id,
            'water_quantity'  => 28.80,
            'scheduled_date'  => Carbon::now()->subDay()->toDateString(),
            'status'          => 'Completed',
            'notes'           => 'Irrigation localisée sur 6 ha d\'agrumes.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureOranges->id,
            'water_quantity'  => 28.80,
            'scheduled_date'  => Carbon::now()->addDays(3)->toDateString(),
            'status'          => 'Scheduled',
            'notes'           => 'Prochain arrosage localisé.',
        ]);

        // Youssef — menthe
        Irrigation::create([
            'culture_id'      => $cultureMenthe->id,
            'water_quantity'  => 3.00,
            'scheduled_date'  => Carbon::now()->subHours(10)->toDateString(),
            'status'          => 'Completed',
            'notes'           => 'Arrosage quotidien menthe.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureMenthe->id,
            'water_quantity'  => 3.00,
            'scheduled_date'  => Carbon::now()->addDay()->toDateString(),
            'status'          => 'Scheduled',
            'notes'           => 'Arrosage quotidien menthe.',
        ]);

        // Khadija — oliviers
        Irrigation::create([
            'culture_id'      => $cultureOlivesK->id,
            'water_quantity'  => 15.00,
            'scheduled_date'  => Carbon::now()->subDays(4)->toDateString(),
            'status'          => 'Completed',
            'notes'           => 'Arrosage stratégique période floraison.',
        ]);
        Irrigation::create([
            'culture_id'      => $cultureOlivesK->id,
            'water_quantity'  => 15.00,
            'scheduled_date'  => Carbon::now()->addDays(3)->toDateString(),
            'status'          => 'Scheduled',
            'notes'           => 'Prochain arrosage noueison.',
        ]);

        // ─── 5. MARKET PRICES & HISTORY ──────────────────────────────────────

        $pricesData = [
            [
                'product_name_fr' => 'Tomates de Souss',
                'product_name_ar' => 'طماطم سوس',
                'slug'            => 'tomates-souss',
                'category'        => 'Légumes',
                'current_price'   => 6.50,
                'unit'            => 'kg',
                'region'          => 'Agadir',
            ],
            [
                'product_name_fr' => 'Pommes de Terre de Berkane',
                'product_name_ar' => 'بطاطس بركان',
                'slug'            => 'pommes-de-terre-berkane',
                'category'        => 'Légumes',
                'current_price'   => 5.20,
                'unit'            => 'kg',
                'region'          => 'Berkane',
            ],
            [
                'product_name_fr' => 'Poivrons Rouges (Souss)',
                'product_name_ar' => 'فلفل أحمر (سوس)',
                'slug'            => 'poivrons-rouges-souss',
                'category'        => 'Légumes',
                'current_price'   => 9.80,
                'unit'            => 'kg',
                'region'          => 'Taroudant',
            ],
            [
                'product_name_fr' => 'Courgettes Marché de Meknès',
                'product_name_ar' => 'كوسة سوق مكناس',
                'slug'            => 'courgettes-meknes',
                'category'        => 'Légumes',
                'current_price'   => 4.20,
                'unit'            => 'kg',
                'region'          => 'Meknès',
            ],
            [
                'product_name_fr' => 'Blé Tendre National',
                'product_name_ar' => 'قمح طري وطني',
                'slug'            => 'ble-tendre',
                'category'        => 'Céréales',
                'current_price'   => 380.00,
                'unit'            => 'Quintal (100kg)',
                'region'          => 'Meknès',
            ],
            [
                'product_name_fr' => 'Orge (Marché de Gros)',
                'product_name_ar' => 'شعير (سوق الجملة)',
                'slug'            => 'orge-gros',
                'category'        => 'Céréales',
                'current_price'   => 290.00,
                'unit'            => 'Quintal (100kg)',
                'region'          => 'Casablanca',
            ],
            [
                'product_name_fr' => 'Maïs Grain (Importé)',
                'product_name_ar' => 'ذرة حبة (مستوردة)',
                'slug'            => 'mais-grain-import',
                'category'        => 'Céréales',
                'current_price'   => 310.00,
                'unit'            => 'Quintal (100kg)',
                'region'          => 'Casablanca',
            ],
            [
                'product_name_fr' => 'Olives Vertes (Marché)',
                'product_name_ar' => 'زيتون أخضر',
                'slug'            => 'olives-vertes',
                'category'        => 'Fruits',
                'current_price'   => 12.00,
                'unit'            => 'kg',
                'region'          => 'Marrakech',
            ],
            [
                'product_name_fr' => 'Oranges Marocaines (Navel)',
                'product_name_ar' => 'برتقال مغربي نافل',
                'slug'            => 'oranges-maroc',
                'category'        => 'Fruits',
                'current_price'   => 4.50,
                'unit'            => 'kg',
                'region'          => 'Taroudant',
            ],
            [
                'product_name_fr' => 'Fraises Loukkos',
                'product_name_ar' => 'فراولة لوكوس',
                'slug'            => 'fraises-loukkos',
                'category'        => 'Fruits',
                'current_price'   => 18.00,
                'unit'            => 'kg',
                'region'          => 'Larache',
            ],
            [
                'product_name_fr' => 'Amandes (Coques)',
                'product_name_ar' => 'لوز (بقشره)',
                'slug'            => 'amandes-coques',
                'category'        => 'Fruits',
                'current_price'   => 28.00,
                'unit'            => 'kg',
                'region'          => 'Marrakech',
            ],
            [
                'product_name_fr' => 'Huile d\'Argan Alimentaire',
                'product_name_ar' => 'زيت أركان غذائي',
                'slug'            => 'huile-argan',
                'category'        => 'Huiles',
                'current_price'   => 450.00,
                'unit'            => 'Litre',
                'region'          => 'Essaouira',
            ],
            [
                'product_name_fr' => 'Menthe Fraîche (Botte)',
                'product_name_ar' => 'نعناع طازج (ضمة)',
                'slug'            => 'menthe-fraiche',
                'category'        => 'Plantes aromatiques',
                'current_price'   => 3.50,
                'unit'            => 'Botte',
                'region'          => 'Meknès',
            ],
            [
                'product_name_fr' => 'Engrais NPK 15-15-15 (50 kg)',
                'product_name_ar' => 'سماد NPK 50 كغ',
                'slug'            => 'engrais-npk-50kg',
                'category'        => 'Intrants',
                'current_price'   => 85.00,
                'unit'            => 'Sac 50 kg',
                'region'          => 'National',
            ],
            [
                'product_name_fr' => 'Semences Blé Tendre Certifiées (50 kg)',
                'product_name_ar' => 'بذور قمح طري معتمدة 50 كغ',
                'slug'            => 'semences-ble-certifiees',
                'category'        => 'Intrants',
                'current_price'   => 120.00,
                'unit'            => 'Sac 50 kg',
                'region'          => 'National',
            ],
        ];

        foreach ($pricesData as $pData) {
            $priceObj = Price::create($pData);
            $basePrice = (float) $pData['current_price'];

            for ($i = 14; $i >= 0; $i--) {
                $variance     = ($basePrice * 0.06) * (rand(-100, 100) / 100);
                $historicPrice = round($basePrice + $variance, 2);
                if ($i === 0) {
                    $historicPrice = $basePrice;
                }
                PriceHistory::create([
                    'price_id'      => $priceObj->id,
                    'price'         => $historicPrice,
                    'recorded_date' => Carbon::now()->subDays($i)->toDateString(),
                ]);
            }
        }

        // ─── 6. NOTIFICATIONS ────────────────────────────────────────────────

        // Mohamed
        Notification::create([
            'user_id'    => $farmer1->id,
            'title_fr'   => 'Prévision de Pluie Active 🌧️',
            'title_ar'   => 'توقعات المطر نشطة 🌧️',
            'content_fr' => 'Une pluie de 4.5 mm est prévue pour demain. Votre planning d\'irrigation pour les Tomates a été optimisé (arrosage réduit de 6.6 mm à 2.1 mm pour économiser l\'eau !).',
            'content_ar' => 'يتوقع نزول مطر بمعدل 4.5 ملم غدًا. تم تحسين جدول ري الطماطم الخاص بك (تم تقليل كمية الري من 6.6 ملم إلى 2.1 ملم لتوفير المياه!).',
            'type'       => 'weather',
            'is_read'    => false,
        ]);
        Notification::create([
            'user_id'    => $farmer1->id,
            'title_fr'   => 'Bienvenue sur la plateforme ! 👋',
            'title_ar'   => 'مرحباً بك في المنصة! 👋',
            'content_fr' => 'Bienvenue dans votre espace Agriculture Intelligente au Maroc. Complétez vos informations et commencez à suivre vos cultures et économiser l\'eau.',
            'content_ar' => 'مرحبًا بك في فضاء الفلاحة الذكية بالمغرب. أكمل معلوماتك وابدأ في تتبع محاصيلك وتوفير المياه.',
            'type'       => 'info',
            'is_read'    => true,
        ]);
        Notification::create([
            'user_id'    => $farmer1->id,
            'title_fr'   => 'Récolte de Blé Dur terminée ✅',
            'title_ar'   => 'اكتمل حصاد القمح الصلب ✅',
            'content_fr' => 'Votre parcelle de Blé Dur (5 ha) est marquée comme récoltée. Rendement estimé : 40 q/ha.',
            'content_ar' => 'تم تسجيل حصاد قطعة القمح الصلب (5 هكتار). الإنتاجية المقدرة: 40 ق/هكتار.',
            'type'       => 'success',
            'is_read'    => false,
        ]);

        // Hassan
        Notification::create([
            'user_id'    => $farmer2->id,
            'title_fr'   => 'Alerte Pluie Forte — Maïs 🌧️⚡',
            'title_ar'   => 'تنبيه مطر غزير — الذرة 🌧️⚡',
            'content_fr' => 'Précipitations de 15.5 mm prévues demain sur votre zone (Meknès). L\'irrigation du Maïs a été réduite à 4 mm automatiquement.',
            'content_ar' => 'هطول أمطار 15.5 ملم متوقعة غداً في منطقتك (مكناس). تم تقليل ري الذرة إلى 4 ملم تلقائياً.',
            'type'       => 'weather',
            'is_read'    => false,
        ]);
        Notification::create([
            'user_id'    => $farmer2->id,
            'title_fr'   => 'Rappel : Fertilisation Orge 🌾',
            'title_ar'   => 'تذكير: تسميد الشعير 🌾',
            'content_fr' => 'Stade tallage en cours sur votre parcelle d\'Orge. Moment idéal pour l\'apport azoté de couverture (40 unités N/ha recommandées).',
            'content_ar' => 'مرحلة التفريع جارية على قطعة الشعير الخاصة بك. الوقت المثالي لإضافة السماد الآزوتي.',
            'type'       => 'info',
            'is_read'    => false,
        ]);

        // Aicha
        Notification::create([
            'user_id'    => $farmer3->id,
            'title_fr'   => 'Fraisier : Pic de production attendu 🍓',
            'title_ar'   => 'الفراولة: ذروة الإنتاج متوقعة 🍓',
            'content_fr' => 'La période de production maximale de votre fraisier est prévue dans 15 jours. Préparez la logistique de collecte et les emballages.',
            'content_ar' => 'تُتوقع ذروة الإنتاج لفراولتك خلال 15 يوماً. جهّز لوجستيات الجمع والتعبئة.',
            'type'       => 'info',
            'is_read'    => false,
        ]);

        // Youssef
        Notification::create([
            'user_id'    => $farmer4->id,
            'title_fr'   => 'Prix Oranges en hausse 📈',
            'title_ar'   => 'ارتفاع أسعار البرتقال 📈',
            'content_fr' => 'Le prix des oranges Navel à Taroudant est passé à 4.50 MAD/kg (+12% cette semaine). Bon moment pour commercialiser.',
            'content_ar' => 'وصل سعر برتقال نافل في تارودانت إلى 4.50 درهم/كغ (ارتفاع 12% هذا الأسبوع). وقت مناسب للتسويق.',
            'type'       => 'price',
            'is_read'    => false,
        ]);

        // Khadija
        Notification::create([
            'user_id'    => $farmer5->id,
            'title_fr'   => 'Floraison Amandier en cours 🌸',
            'title_ar'   => 'تزهير اللوز جارٍ 🌸',
            'content_fr' => 'Période de floraison de vos amandiers en cours. Risque de gelée nocturne (<3°C) prévu cette semaine. Activez la protection anti-gel.',
            'content_ar' => 'مرحلة تزهير أشجار اللوز جارية. خطر الصقيع الليلي (<3°C) متوقع هذا الأسبوع. فعّل الحماية من الصقيع.',
            'type'       => 'weather',
            'is_read'    => false,
        ]);

        // ─── 7. SEEDERS ──────────────────────────────────────────────────────

        $this->call(MaterialSeeder::class);
        $this->call(ToolSeeder::class);

        // Bulk demo data so every page looks full (extra farmers, cultures,
        // irrigation history, notifications, and market products).
        $this->call(DemoDataSeeder::class);
    }
}
