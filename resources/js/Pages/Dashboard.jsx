import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useLanguage } from '@/hooks/useLanguage';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend);

/* ── Tiny SVG icon helper ─────────────────────────────────── */
function Icon({ name, size = 20, color = 'currentColor' }) {
    const paths = {
        layers:  <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></>,
        droplet: <><path d="M12 3s6 6.2 6 10.2A6 6 0 0 1 6 13.2C6 9.2 12 3 12 3Z"/></>,
        sprout:  <><path d="M12 21v-7"/><path d="M12 14c0-3-2-5-6-5 0 3 2 5 6 5Z"/><path d="M12 12c0-3 2-5 6-5 0 3-2 5-6 5Z"/></>,
        bell:    <><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 20a2 2 0 0 0 4 0"/></>,
        users:   <><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2A3 3 0 0 1 16 11M21 20c0-2.6-1.6-4.8-4-5.6"/></>,
        chart:   <><path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="14" width="3" height="3"/></>,
        tractor: <><circle cx="7" cy="17" r="3"/><circle cx="18" cy="18" r="2"/><path d="M10 17h5M4 17V9h6l2 4h3V9"/><path d="M13 9V7h5"/></>,
        leaf:    <><path d="M4 20c0-9 7-15 16-15 0 9-6 15-15 15"/><path d="M5 19C9 14 13 11 17 9"/></>,
        trendUp: <><path d="M3 17l6-6 4 4 8-8"/><path d="M16 7h5v5"/></>,
        trendDn: <><path d="M3 7l6 6 4-4 8 8"/><path d="M16 17h5v-5"/></>,
        sun:     <><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></>,
        calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></>,
        arrowR:  <><path d="M5 12h14M13 6l6 6-6 6"/></>,
        check:   <><path d="M5 12.5 10 17l9-10"/></>,
        warning: <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0Z"/><path d="M12 9v4M12 17h.01"/></>,
    };
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            {paths[name] || null}
        </svg>
    );
}

/* ── Stat card ────────────────────────────────────────────── */
function StatCard({ icon, label, value, tone = 'green', trend, index = 0 }) {
    const tones = {
        green: ['var(--green-tint)', 'var(--green-deep)'],
        sky:   ['var(--sky-tint)',   'var(--sky)'],
        water: ['var(--water-tint)', 'var(--water)'],
        soil:  ['var(--soil-tint)',  'var(--soil)'],
        gold:  ['var(--gold-tint)',  '#a8841a'],
        warn:  ['var(--warn-tint)',  'var(--warn)'],
    };
    const [bg, fg] = tones[tone] || tones.green;
    const [displayValue, setDisplayValue] = useState(value);

    useEffect(() => {
        const raw = String(value);
        const num = parseFloat(raw.replace(/[^\d.]/g, ''));
        const suffix = raw.replace(/^[\d.,\s  ]+/, '');
        if (isNaN(num) || num === 0) return;

        const duration = 1000;
        const delay = index * 100;
        const easeOutQuart = t => 1 - Math.pow(1 - t, 4);
        let startTime = null;
        let rafId;

        const animate = (timestamp) => {
            if (startTime === null) startTime = timestamp + delay;
            if (timestamp < startTime) { rafId = requestAnimationFrame(animate); return; }
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const current = Math.round(easeOutQuart(progress) * num);
            setDisplayValue(suffix ? `${current} ${suffix}` : String(current));
            if (progress < 1) { rafId = requestAnimationFrame(animate); }
            else { setDisplayValue(value); }
        };

        rafId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(rafId);
    }, [value, index]);

    return (
        <div className={`agri-stat agri-stat-${index}`}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: bg, color: fg, display: 'grid', placeItems: 'center' }}>
                    <Icon name={icon} size={21} color={fg} />
                </div>
                {trend && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: trend.up ? 'var(--green)' : 'var(--danger)', fontSize: 12, fontWeight: 800 }}>
                        <Icon name={trend.up ? 'trendUp' : 'trendDn'} size={14} color={trend.up ? 'var(--green)' : 'var(--danger)'} />
                        {trend.v}
                    </span>
                )}
            </div>
            <div>
                <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-.02em', color: 'var(--ink)' }}>{displayValue}</div>
                <div style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2 }}>{label}</div>
            </div>
        </div>
    );
}

/* ── Main Dashboard component ─────────────────────────────── */
export default function Dashboard({ weather, stats, notifications, unreadCount }) {
    const { auth } = usePage().props;
    const user = auth.user;
    const [notifs, setNotifs] = useState(notifications);
    const [unread, setUnread] = useState(unreadCount);
    const { t, lang, isAr } = useLanguage();

    const markAsRead = (id) => {
        axios.patch(route('notifications.read', id))
            .then(() => {
                setNotifs(notifs.map(n => n.id === id ? { ...n, is_read: true } : n));
                setUnread(Math.max(0, unread - 1));
            })
            .catch(err => console.error(err));
    };

    const locale = lang === 'ar' ? 'ar-MA' : 'fr-FR';
    const today = new Date().toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    /* Chart data */
    const chartDataFarmer = {
        labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'],
        datasets: [
            {
                label: 'Eau Recommandée (m³)',
                data: [65, 59, 80, 81, 56, 40],
                backgroundColor: 'rgba(47,159,181,.25)',
                borderColor: 'rgba(47,159,181,.9)',
                borderWidth: 1.5,
                borderRadius: 6,
            },
            {
                label: 'Eau Réelle Utilisée (m³)',
                data: [60, 52, 72, 70, 48, 38],
                backgroundColor: 'rgba(47,125,79,.25)',
                borderColor: 'rgba(47,125,79,.9)',
                borderWidth: 1.5,
                borderRadius: 6,
            },
        ],
    };

    const chartDataAdmin = {
        labels: ['Souss-Massa', 'Gharb', 'Saïss', 'Haouz', 'Moulouya'],
        datasets: [{
            label: 'Cultures Actives (Hectares)',
            data: [450, 320, 290, 180, 210],
            backgroundColor: 'rgba(47,125,79,.3)',
            borderColor: 'rgba(47,125,79,.8)',
            borderWidth: 1.5,
            borderRadius: 6,
        }],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom', labels: { font: { family: "'Plus Jakarta Sans', sans-serif", size: 12 }, padding: 16 } },
        },
        scales: {
            x: { grid: { display: false }, ticks: { font: { family: "'IBM Plex Mono', monospace", size: 11 } } },
            y: { grid: { color: 'rgba(0,0,0,.04)' }, ticks: { font: { family: "'IBM Plex Mono', monospace", size: 11 } } },
        },
    };

    const notifTypeIcon = { weather: '🌧️', irrigation: '💧', info: '📢', success: '✅', price: '📈' };
    const arFont = isAr ? { fontFamily: "'Cairo', sans-serif" } : {};

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--ink-3)', letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 2 }}>
                        {today}
                    </p>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-.02em', ...arFont }}>
                        {t('dash.greeting')}, {user.name.split(' ')[0]} 👋
                    </h2>
                </div>
            }
        >
            <Head title="Tableau de Bord" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                {/* ── Greeting banner ──────────────────────────── */}
                <div style={{
                    padding: '24px 28px',
                    background: 'linear-gradient(120deg, var(--green-700) 0%, var(--green) 45%, #3a9e68 55%, var(--green-700) 100%)',
                    backgroundSize: '300% 100%',
                    animation: 'shimmer 8s linear infinite',
                    borderRadius: 'var(--r-xl)',
                    color: '#fff',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 16,
                    border: 'none',
                }}>
                    <div>
                        <div style={{ fontSize: 12, fontFamily: 'var(--mono)', color: 'rgba(255,255,255,.65)', marginBottom: 6, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                            {user.role === 'farmer' ? `Agriculteur · ${user.region || 'Maroc'}` : 'Plateforme Nationale'}
                        </div>
                        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#fff', marginBottom: 6, letterSpacing: '-.02em', ...arFont }}>
                            {user.role === 'farmer' ? t('dash.farmer_sub') : t('dash.admin_sub')}
                        </h1>
                        <p style={{ fontSize: 14, color: 'rgba(255,255,255,.78)', lineHeight: 1.5 }}>
                            {user.role === 'farmer'
                                ? 'Suivez vos cultures, optimisez l\'irrigation et consultez les prix du marché.'
                                : 'Gérez le catalogue, les prix et les équipements de la plateforme.'}
                        </p>
                    </div>

                    {/* Mini weather widget */}
                    {weather && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(255,255,255,.12)', borderRadius: 16, padding: '14px 20px', backdropFilter: 'blur(8px)', flexShrink: 0 }}>
                            <img
                                src={`https://openweathermap.org/img/wn/${weather.current?.icon}@2x.png`}
                                alt={weather.current?.description}
                                style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,.1)' }}
                                onError={e => { e.target.style.display = 'none'; }}
                            />
                            <div>
                                <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1 }}>{weather.current?.temp}°</div>
                                <div style={{ fontSize: 12, color: 'rgba(255,255,255,.72)', marginTop: 2 }}>{weather.region}</div>
                                <div style={{ fontSize: 11, color: 'rgba(255,255,255,.6)', marginTop: 2 }}>
                                    Humidité {weather.current?.humidity}% · Vent {weather.current?.wind_speed} km/h
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Stats row ─────────────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
                    {!stats ? (
                        [0,1,2,3].map(i => (
                            <div key={i} className="agri-stat" style={{ gap: 0 }}>
                                <div className="agri-skeleton" style={{ width: 42, height: 42, borderRadius: 12, marginBottom: 14 }} />
                                <div className="agri-skeleton" style={{ height: 28, width: '55%', marginBottom: 8 }} />
                                <div className="agri-skeleton" style={{ height: 13, width: '75%' }} />
                            </div>
                        ))
                    ) : user.role === 'farmer' ? (
                        <>
                            <StatCard index={0} icon="layers" label={t('dash.surface')} value={`${stats.totalSurface} ha`} tone="green" trend={{ up: true, v: '+2 ha' }} />
                            <StatCard index={1} icon="sprout" label={t('dash.crops')} value={stats.activeCropsCount} tone="soil" />
                            <StatCard index={2} icon="droplet" label={t('dash.irrigations')} value={stats.completedWaterings} tone="water" />
                            <StatCard index={3} icon="leaf" label={t('dash.water_saved')} value={`${stats.litersSaved.toLocaleString()} L`} tone="sky" trend={{ up: true, v: '-12%' }} />
                        </>
                    ) : (
                        <>
                            <StatCard index={0} icon="users" label={t('dash.farmers')} value={stats.totalFarmers} tone="green" trend={{ up: true, v: '+8%' }} />
                            <StatCard index={1} icon="sprout" label={t('dash.global_crops')} value={stats.totalCropsGlobal} tone="soil" />
                            <StatCard index={2} icon="tractor" label={t('dash.materials')} value={stats.totalMaterials} tone="water" />
                            <StatCard index={3} icon="chart" label={t('dash.prices_n')} value={stats.totalPriceIndexes} tone="gold" />
                        </>
                    )}
                </div>

                {/* ── Main grid ─────────────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 18 }}>

                    {/* Left: chart + optional next irrigation */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

                        {/* Chart card */}
                        <div className="agri-card" style={{ padding: 22 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                                <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)' }}>
                                    {user.role === 'farmer' ? t('dash.water_chart') : t('dash.region_chart')}
                                </h3>
                                <span className="agri-chip" style={{ background: 'var(--water-tint)', color: 'var(--water)' }}>
                                    {user.role === 'farmer' ? '6 mois' : 'Top 5 régions'}
                                </span>
                            </div>
                            <div style={{ height: 220 }}>
                                <Bar data={user.role === 'farmer' ? chartDataFarmer : chartDataAdmin} options={chartOptions} />
                            </div>
                        </div>

                        {/* Next irrigation banner (farmer only) */}
                        {user.role === 'farmer' && stats.nextWatering && (
                            <div style={{ padding: '16px 20px', background: 'var(--water-tint)', border: '1px solid rgba(47,159,181,.3)', borderRadius: 'var(--r-lg)', display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--water)', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                                        <Icon name="droplet" size={22} color="#fff" />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--ink)', ...arFont }}>{t('dash.next_irr')}</div>
                                        <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 2 }}>
                                            {stats.nextWatering.culture?.crop_type?.name_fr} · {stats.nextWatering.scheduled_date}
                                        </div>
                                    </div>
                                </div>
                                <Link href={route('irrigations.index')} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: 'var(--water)', textDecoration: 'none', background: '#fff', padding: '7px 14px', borderRadius: 999, border: '1px solid rgba(47,159,181,.3)', flexShrink: 0 }}>
                                    {t('dash.manage')} <Icon name="arrowR" size={14} color="var(--water)" />
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Right: weather + notifications */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

                        {/* Weather detail card */}
                        {weather && (
                            <div style={{ padding: 20, background: 'linear-gradient(135deg, var(--green-700) 0%, #2f7d4f 100%)', borderRadius: 'var(--r-xl)', color: '#fff', position: 'relative', overflow: 'hidden' }}>
                                {/* Background icon */}
                                <div style={{ position: 'absolute', top: -10, right: -10, opacity: .09, animation: 'float 6s ease-in-out infinite' }}>
                                    <Icon name="sun" size={130} color="#fff" />
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                                        <div>
                                            <div style={{ fontWeight: 800, fontSize: 15 }}>Météo Agricole</div>
                                            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.65)', marginTop: 2 }}>{weather.region}</div>
                                        </div>
                                        <span style={{ fontSize: 10.5, background: 'rgba(255,255,255,.15)', padding: '3px 10px', borderRadius: 999, fontFamily: 'var(--mono)' }}>
                                            {weather.source?.includes('API') ? 'En direct' : 'Simulé'}
                                        </span>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                                        <img
                                            src={`https://openweathermap.org/img/wn/${weather.current?.icon}@2x.png`}
                                            alt="" style={{ width: 52, height: 52, background: 'rgba(255,255,255,.1)', borderRadius: '50%' }}
                                            onError={e => { e.target.style.display = 'none'; }}
                                        />
                                        <div>
                                            <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1 }}>{weather.current?.temp}°C</div>
                                            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.7)', marginTop: 3 }}>{weather.current?.description}</div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, padding: '14px 0 0', borderTop: '1px solid rgba(255,255,255,.12)', textAlign: 'center', fontSize: 12 }}>
                                        <div>
                                            <div style={{ color: 'rgba(255,255,255,.55)', fontSize: 10, fontFamily: 'var(--mono)', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 4 }}>Humidité</div>
                                            <div style={{ fontWeight: 800 }}>{weather.current?.humidity}%</div>
                                        </div>
                                        <div>
                                            <div style={{ color: 'rgba(255,255,255,.55)', fontSize: 10, fontFamily: 'var(--mono)', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 4 }}>Vent</div>
                                            <div style={{ fontWeight: 800 }}>{weather.current?.wind_speed} <span style={{ fontSize: 10 }}>km/h</span></div>
                                        </div>
                                        <div>
                                            <div style={{ color: 'rgba(255,255,255,.55)', fontSize: 10, fontFamily: 'var(--mono)', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 4 }}>Pluie 24h</div>
                                            <div style={{ fontWeight: 800 }}>{weather.current?.rain_prob}%</div>
                                        </div>
                                    </div>

                                    {/* 4-day forecast */}
                                    {weather.forecast?.length > 1 && (
                                        <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,.12)' }}>
                                            <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'rgba(255,255,255,.5)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 10 }}>Prévisions 4 jours</div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                                {weather.forecast.slice(1, 5).map((f, i) => (
                                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                                                        <span style={{ color: 'rgba(255,255,255,.7)', width: 36 }}>
                                                            {new Date(f.date).toLocaleDateString('fr-FR', { weekday: 'short' })}
                                                        </span>
                                                        <span style={{ flex: 1, textAlign: 'center', fontSize: 11, color: f.rain_mm > 0 ? '#93c5fd' : 'rgba(255,255,255,.55)' }}>
                                                            {f.rain_mm > 0 ? `💧 ${f.rain_mm}mm` : '☀️ Ensoleillé'}
                                                        </span>
                                                        <span style={{ fontWeight: 700, fontFamily: 'var(--mono)', fontSize: 12 }}>
                                                            <span style={{ color: 'rgba(255,255,255,.6)' }}>{f.temp_min}°</span>
                                                            <span style={{ color: 'rgba(255,255,255,.3)', margin: '0 3px' }}>/</span>
                                                            {f.temp_max}°
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Notifications card */}
                        <div className="agri-card" style={{ padding: 20, flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--line)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14, color: 'var(--ink)' }}>
                                    {t('dash.alerts')}
                                    {unread > 0 && (
                                        <span style={{ background: 'var(--danger)', color: '#fff', fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 999 }}>
                                            {unread}
                                        </span>
                                    )}
                                </div>
                                {unread > 0 && (
                                    <Link href={route('notifications.readAll')} method="post" as="button"
                                        style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                                        {t('dash.read_all')}
                                    </Link>
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 300, overflowY: 'auto' }}>
                                {notifs.length === 0 ? (
                                    <p style={{ fontSize: 13, color: 'var(--ink-3)', textAlign: 'center', padding: '20px 0' }}>
                                        {t('dash.no_alerts')}
                                    </p>
                                ) : notifs.map((n, notifIndex) => (
                                    <div key={n.id} style={{
                                        padding: '12px 14px',
                                        borderRadius: 12,
                                        border: '1px solid',
                                        borderColor: n.is_read ? 'var(--line)' : 'rgba(47,125,79,.2)',
                                        background: n.is_read ? 'var(--surface-2)' : 'var(--green-wash)',
                                        position: 'relative',
                                        borderLeft: !n.is_read ? '3px solid var(--green)' : undefined,
                                        animation: !n.is_read
                                            ? `slideIn .25s ease ${notifIndex * 60}ms both, pulseUnread 2s .5s infinite`
                                            : `slideIn .25s ease ${notifIndex * 60}ms both`,
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
                                            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>
                                                {notifTypeIcon[n.type] || '📌'} {n.title_fr}
                                            </div>
                                            {!n.is_read && (
                                                <button onClick={() => markAsRead(n.id)}
                                                    style={{ fontSize: 11, color: 'var(--green)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, whiteSpace: 'nowrap', fontWeight: 600 }}>
                                                    ✓ Lu
                                                </button>
                                            )}
                                        </div>
                                        <p style={{ fontSize: 12, color: 'var(--ink-2)', lineHeight: 1.5 }}>{n.content_fr}</p>
                                        <span style={{ fontSize: 10.5, color: 'var(--ink-3)', marginTop: 6, display: 'block', fontFamily: 'var(--mono)' }}>
                                            {new Date(n.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Quick links row (farmer only) ─────────────── */}
                {user.role === 'farmer' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
                        {[
                            { href: 'cultures.index', label: t('dash.quick_cult'), sub: t('dash.quick_cult_sub'), icon: 'sprout', tone: ['var(--green-tint)', 'var(--green-deep)'] },
                            { href: 'irrigations.index', label: t('dash.quick_irr'), sub: t('dash.quick_irr_sub'), icon: 'droplet', tone: ['var(--water-tint)', 'var(--water)'] },
                            { href: 'tools.index', label: t('dash.quick_tools'), sub: t('dash.quick_tools_sub'), icon: 'tractor', tone: ['var(--soil-tint)', 'var(--soil)'] },
                        ].map(({ href, label, sub, icon, tone }) => (
                            <Link key={href} href={route(href)} style={{ padding: '18px 20px', background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 'var(--r-lg)', display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', transition: 'box-shadow .2s cubic-bezier(.4,0,.2,1), border-color .2s, border-bottom .2s' }}
                                onMouseOver={e => {
                                    e.currentTarget.style.boxShadow = 'var(--shadow)';
                                    e.currentTarget.style.borderColor = tone[1];
                                    e.currentTarget.style.borderBottom = `3px solid ${tone[1]}`;
                                    const ico = e.currentTarget.querySelector('.agri-quick-icon');
                                    if (ico) ico.style.animation = 'iconBounce .5s ease';
                                }}
                                onMouseOut={e => {
                                    e.currentTarget.style.boxShadow = 'none';
                                    e.currentTarget.style.borderColor = 'var(--line)';
                                    e.currentTarget.style.borderBottom = '';
                                    const ico = e.currentTarget.querySelector('.agri-quick-icon');
                                    if (ico) ico.style.animation = '';
                                }}>
                                <div className="agri-quick-icon" style={{ width: 44, height: 44, borderRadius: 12, background: tone[0], color: tone[1], display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                                    <Icon name={icon} size={22} color={tone[1]} />
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>{label}</div>
                                    <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>{sub}</div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

            </div>
        </AuthenticatedLayout>
    );
}
