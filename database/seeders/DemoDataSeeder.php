<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\CropType;
use App\Models\Culture;
use App\Models\Irrigation;
use App\Models\Price;
use App\Models\PriceHistory;
use App\Models\Notification;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Carbon\Carbon;

/**
 * Bulk demo data so every page of the app looks full.
 *
 * This seeder ADDS to whatever DatabaseSeeder already created — it never
 * touches the hand-crafted core records. It generates extra farmers, each
 * with several cultures, a deep irrigation history, and notifications, plus
 * additional market products with 30 days of price history.
 *
 * Run after the core data:  php artisan db:seed --class=DemoDataSeeder
 * (DatabaseSeeder already calls it automatically at the end.)
 */
class DemoDataSeeder extends Seeder
{
    /** The official 12 regions of Morocco (2015 reform). */
    protected array $regions = [
        'Tanger-Tétouan-Al Hoceïma',
        "L'Oriental",
        'Fès-Meknès',
        'Rabat-Salé-Kénitra',
        'Béni Mellal-Khénifra',
        'Casablanca-Settat',
        'Marrakech-Safi',
        'Drâa-Tafilalet',
        'Souss-Massa',
        'Guelmim-Oued Noun',
        'Laâyoune-Sakia El Hamra',
        'Dakhla-Oued Ed-Dahab',
    ];

    /** Realistic Moroccan farmer names (first + last). */
    protected array $firstNames = [
        'Abdellah', 'Said', 'Brahim', 'Karim', 'Omar', 'Rachida', 'Naima',
        'Samira', 'Latifa', 'Mustapha', 'Driss', 'Hamid', 'Nadia', 'Soufiane',
        'Imane', 'Yassine', 'Hind', 'Kamal', 'Zineb', 'Anas', 'Salma',
        'Abderrahim', 'Fouad', 'Malika', 'Hicham',
    ];

    protected array $lastNames = [
        'Tazi', 'El Fassi', 'Berrada', 'Lahlou', 'Chraibi', 'Bennani',
        'Amrani', 'Sefrioui', 'El Khattabi', 'Bouchta', 'Ait Said',
        'Oubella', 'Sahraoui', 'El Mansouri', 'Naciri', 'Belkadi',
        'Hajji', 'El Gharbi', 'Daoudi', 'Skalli',
    ];

    /** Cultivation notes used on irrigation rows. */
    protected array $notes = [
        'Arrosage goutte-à-goutte matinal.',
        'Irrigation par aspersion.',
        'Cycle régulier selon les besoins de la culture.',
        'Arrosage en soirée pour limiter l\'évaporation.',
        'Apport hydrique calculé sur la météo locale.',
        'Irrigation localisée optimisée.',
        'Maintien de l\'humidité du sol.',
        'Arrosage de complément après contrôle du sol.',
    ];

    public function run(): void
    {
        $cropTypes = CropType::all();
        if ($cropTypes->isEmpty()) {
            $this->command->warn('DemoDataSeeder: no crop types found — run DatabaseSeeder first.');
            return;
        }

        // 1. Enrich the EXISTING login farmer accounts so their own Cultures &
        //    Irrigation pages look full when you log in (these pages are scoped
        //    to the authenticated user).
        $this->enrichExistingFarmers($cropTypes);

        // 2. Add brand-new demo farmers (visible in the Admin user list & stats).
        $this->seedFarmers($cropTypes);

        // 3. Extra market products.
        $this->seedExtraPrices();

        $this->command->info('DemoDataSeeder: bulk demo data created.');
    }

    /**
     * Add extra cultures + irrigation history to every farmer that already
     * exists (the real login accounts created by DatabaseSeeder).
     */
    protected function enrichExistingFarmers($cropTypes): void
    {
        $farmers = User::where('role', 'farmer')->get();
        $statuses = ['Growing', 'Growing', 'Growing', 'Planted', 'Harvested'];

        foreach ($farmers as $farmer) {
            // Give each existing farmer 3 more cultures with full histories
            $chosen = $cropTypes->random(min(3, $cropTypes->count()));

            foreach ($chosen as $crop) {
                $surface = round(rand(30, 1200) / 100, 2);
                $culture = Culture::create([
                    'user_id'         => $farmer->id,
                    'crop_type_id'    => $crop->id,
                    'surface'         => $surface,
                    'plantation_date' => Carbon::now()->subDays(rand(40, 400)),
                    'status'          => $statuses[array_rand($statuses)],
                    'last_watered_at' => Carbon::now()->subHours(rand(2, 120)),
                ]);

                $this->seedIrrigations($culture, $crop, $surface);
            }
        }
    }

    /**
     * Create 14 extra farmers, each with 2–4 cultures, irrigation history and
     * notifications.
     */
    protected function seedFarmers($cropTypes): void
    {
        $statuses = ['Growing', 'Growing', 'Growing', 'Planted', 'Harvested'];

        for ($f = 0; $f < 14; $f++) {
            $name = $this->firstNames[array_rand($this->firstNames)]
                . ' ' . $this->lastNames[array_rand($this->lastNames)];

            $farmer = User::create([
                'name'              => $name,
                'email'             => 'demo' . ($f + 1) . '_' . Str::random(4) . '@agri-intel.ma',
                'email_verified_at' => now(),
                'password'          => Hash::make('password'),
                'role'              => 'farmer',
                'phone'             => '06' . rand(10000000, 99999999),
                'region'            => $this->regions[array_rand($this->regions)],
            ]);

            // Each farmer grows 2–4 different crops
            $cropCount = rand(2, 4);
            $chosen = $cropTypes->random(min($cropCount, $cropTypes->count()));

            foreach ($chosen as $crop) {
                $surface = round(rand(30, 1200) / 100, 2); // 0.3 – 12.0 ha
                $status  = $statuses[array_rand($statuses)];

                $culture = Culture::create([
                    'user_id'         => $farmer->id,
                    'crop_type_id'    => $crop->id,
                    'surface'         => $surface,
                    'plantation_date' => Carbon::now()->subDays(rand(40, 400)),
                    'status'          => $status,
                    'last_watered_at' => Carbon::now()->subHours(rand(2, 120)),
                ]);

                $this->seedIrrigations($culture, $crop, $surface);
            }

            $this->seedNotifications($farmer);
        }
    }

    /**
     * Build a deep irrigation timeline for one culture: several completed
     * waterings in the past + a few scheduled in the future.
     */
    protected function seedIrrigations(Culture $culture, CropType $crop, float $surface): void
    {
        // base water need (mm) ≈ crop requirement × surface
        $baseQty = max(1.0, round(((float) $crop->base_water_requirement) * $surface, 2));

        // 6–10 completed waterings, one roughly every 4 days going back in time
        $past = rand(6, 10);
        for ($i = $past; $i >= 1; $i--) {
            Irrigation::create([
                'culture_id'     => $culture->id,
                'water_quantity' => round($baseQty * (rand(85, 115) / 100), 2),
                'scheduled_date' => Carbon::now()->subDays($i * 4)->toDateString(),
                'status'         => 'Completed',
                'notes'          => $this->notes[array_rand($this->notes)],
            ]);
        }

        // 2–4 upcoming scheduled waterings
        $future = rand(2, 4);
        for ($i = 1; $i <= $future; $i++) {
            // ~30% chance the upcoming watering was smart-reduced for rain
            $smart = rand(1, 100) <= 30;
            $rain  = $smart ? round(rand(20, 180) / 10, 2) : 0.00;
            $qty   = $smart
                ? round($baseQty * (rand(20, 50) / 100), 2) // reduced
                : $baseQty;

            Irrigation::create([
                'culture_id'        => $culture->id,
                'water_quantity'    => $qty,
                'scheduled_date'    => Carbon::now()->addDays($i * 3)->toDateString(),
                'status'            => 'Scheduled',
                'is_smart_adjusted' => $smart,
                'rain_forecast_mm'  => $rain,
                'notes'             => $smart
                    ? "Quantité réduite automatiquement : pluie de {$rain} mm prévue."
                    : $this->notes[array_rand($this->notes)],
            ]);
        }
    }

    /**
     * A handful of bilingual notifications per farmer.
     */
    protected function seedNotifications(User $farmer): void
    {
        $templates = [
            [
                'type' => 'weather',
                'title_fr' => 'Prévision de pluie 🌧️',
                'title_ar' => 'توقعات المطر 🌧️',
                'content_fr' => 'De la pluie est prévue dans votre région. Le planning d\'irrigation a été optimisé pour économiser l\'eau.',
                'content_ar' => 'يُتوقع نزول المطر في منطقتك. تم تحسين جدول الري لتوفير المياه.',
            ],
            [
                'type' => 'price',
                'title_fr' => 'Évolution des prix du marché 📈',
                'title_ar' => 'تطور أسعار السوق 📈',
                'content_fr' => 'Les prix de plusieurs produits ont évolué cette semaine. Consultez la page Marché pour optimiser vos ventes.',
                'content_ar' => 'تغيرت أسعار عدة منتجات هذا الأسبوع. اطّلع على صفحة السوق لتحسين مبيعاتك.',
            ],
            [
                'type' => 'irrigation',
                'title_fr' => 'Rappel d\'irrigation 💧',
                'title_ar' => 'تذكير بالري 💧',
                'content_fr' => 'Un arrosage est programmé prochainement pour l\'une de vos parcelles.',
                'content_ar' => 'تمت برمجة عملية ري قريباً لإحدى قطعك الأرضية.',
            ],
            [
                'type' => 'info',
                'title_fr' => 'Conseil agronomique 🌱',
                'title_ar' => 'نصيحة فلاحية 🌱',
                'content_fr' => 'Pensez à surveiller l\'état sanitaire de vos cultures et à ajuster la fertilisation selon le stade de croissance.',
                'content_ar' => 'احرص على مراقبة الحالة الصحية لمحاصيلك وتعديل التسميد حسب مرحلة النمو.',
            ],
            [
                'type' => 'success',
                'title_fr' => 'Objectif d\'économie d\'eau atteint ✅',
                'title_ar' => 'تحقق هدف توفير المياه ✅',
                'content_fr' => 'Grâce à l\'irrigation intelligente, vous avez réduit votre consommation d\'eau ce mois-ci. Bravo !',
                'content_ar' => 'بفضل الري الذكي، قمت بتقليل استهلاك المياه هذا الشهر. أحسنت!',
            ],
        ];

        $count = rand(3, 5);
        for ($i = 0; $i < $count; $i++) {
            $tpl = $templates[array_rand($templates)];
            Notification::create([
                'user_id'    => $farmer->id,
                'title_fr'   => $tpl['title_fr'],
                'title_ar'   => $tpl['title_ar'],
                'content_fr' => $tpl['content_fr'],
                'content_ar' => $tpl['content_ar'],
                'type'       => $tpl['type'],
                'is_read'    => rand(0, 1) === 1,
                'created_at' => Carbon::now()->subDays(rand(0, 20))->subHours(rand(0, 23)),
            ]);
        }
    }

    /**
     * Additional market products, each with 30 days of price history.
     */
    protected function seedExtraPrices(): void
    {
        $products = [
            ['Carottes', 'جزر', 'Légumes', 3.80, 'kg', 'Casablanca'],
            ['Oignons', 'بصل', 'Légumes', 4.50, 'kg', 'El Jadida'],
            ['Haricots Verts', 'لوبيا خضراء', 'Légumes', 11.00, 'kg', 'Agadir'],
            ['Aubergines', 'باذنجان', 'Légumes', 5.00, 'kg', 'Marrakech'],
            ['Concombres', 'خيار', 'Légumes', 4.00, 'kg', 'Agadir'],
            ['Citrons', 'ليمون', 'Fruits', 7.50, 'kg', 'Berkane'],
            ['Pommes', 'تفاح', 'Fruits', 9.00, 'kg', 'Midelt'],
            ['Raisins', 'عنب', 'Fruits', 8.50, 'kg', 'Doukkala'],
            ['Dattes Mejhoul', 'تمر مجهول', 'Fruits', 60.00, 'kg', 'Errachidia'],
            ['Pastèques', 'دلاح', 'Fruits', 3.20, 'kg', 'Zagora'],
            ['Lentilles', 'عدس', 'Légumineuses', 22.00, 'kg', 'Meknès'],
            ['Pois Chiches', 'حمص', 'Légumineuses', 18.50, 'kg', 'Fès'],
            ['Sucre Granulé', 'سكر', 'Intrants', 6.50, 'kg', 'National'],
            ['Aliment de Bétail', 'علف الماشية', 'Intrants', 280.00, 'Quintal (100kg)', 'National'],
            ['Miel d\'Oranger', 'عسل الزهر', 'Produits du terroir', 180.00, 'kg', 'Beni Mellal'],
        ];

        foreach ($products as [$nameFr, $nameAr, $category, $price, $unit, $region]) {
            $slug = Str::slug($nameFr) . '-' . Str::random(4);

            $priceObj = Price::create([
                'product_name_fr' => $nameFr,
                'product_name_ar' => $nameAr,
                'slug'            => $slug,
                'category'        => $category,
                'current_price'   => $price,
                'unit'            => $unit,
                'region'          => $region,
            ]);

            // 30 days of price history with a gentle random walk
            $walk = (float) $price;
            for ($i = 30; $i >= 0; $i--) {
                if ($i === 0) {
                    $historic = (float) $price; // today = current price
                } else {
                    $walk += ($price * 0.04) * (rand(-100, 100) / 100);
                    $walk = max($price * 0.7, min($price * 1.3, $walk)); // keep within ±30%
                    $historic = round($walk, 2);
                }

                PriceHistory::create([
                    'price_id'      => $priceObj->id,
                    'price'         => $historic,
                    'recorded_date' => Carbon::now()->subDays($i)->toDateString(),
                ]);
            }
        }
    }
}
