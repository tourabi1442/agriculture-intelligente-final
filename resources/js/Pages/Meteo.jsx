import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';

/* ── SVG icons ────────────────────────────────────────────── */
function Icon({ name, size = 20, color = 'currentColor', style: s }) {
    const paths = {
        sun:     <><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></>,
        cloud:   <><path d="M7 18h10a4 4 0 0 0 .4-7.98A6 6 0 0 0 5.2 11 3.5 3.5 0 0 0 6 18Z"/></>,
        rain:    <><path d="M7 15h9a4 4 0 0 0 .4-7.98A6 6 0 0 0 4.2 8"/><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2"/></>,
        droplet: <><path d="M12 3s6 6.2 6 10.2A6 6 0 0 1 6 13.2C6 9.2 12 3 12 3Z"/></>,
        wind:    <><path d="M3 9h11a2.5 2.5 0 1 0-2.5-2.5M3 14h15a2.5 2.5 0 1 1-2.5 2.5M3 12h7"/></>,
        thermo:  <><path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0Z"/></>,
        pin:     <><path d="M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></>,
        leaf:    <><path d="M4 20c0-9 7-15 16-15 0 9-6 15-15 15"/><path d="M5 19C9 14 13 11 17 9"/></>,
        bell:    <><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 20a2 2 0 0 0 4 0"/></>,
        check:   <><path d="M5 12.5 10 17l9-10"/></>,
        warning: <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0Z"/><path d="M12 9v4M12 17h.01"/></>,
        tractor: <><circle cx="7" cy="17" r="3"/><circle cx="18" cy="18" r="2"/><path d="M10 17h5M4 17V9h6l2 4h3V9"/><path d="M13 9V7h5"/></>,
    };
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true" style={s}>
            {paths[name] || null}
        </svg>
    );
}

/* ── weather condition → icon name mapping ────────────────── */
function weatherIcon(iconCode) {
    if (!iconCode) return 'sun';
    if (iconCode.startsWith('09') || iconCode.startsWith('10')) return 'rain';
    if (iconCode.startsWith('02') || iconCode.startsWith('03') || iconCode.startsWith('04')) return 'cloud';
    return 'sun';
}

function weatherIconColor(iconCode) {
    if (!iconCode) return 'var(--gold, #c9a227)';
    if (iconCode.startsWith('09') || iconCode.startsWith('10')) return 'var(--sky, #2f74b5)';
    if (iconCode.startsWith('02') || iconCode.startsWith('03') || iconCode.startsWith('04')) return 'var(--ink-3, #6b7a70)';
    return 'var(--gold, #c9a227)';
}

/* ── agricultural advice logic ────────────────────────────── */
function getAdvice(weather) {
    const { current, forecast } = weather;
    const advice = [];

    const rainTomorrow = forecast?.[1]?.rain_mm > 0;
    const rainHeavy    = forecast?.[1]?.rain_mm >= 5;

    if (rainHeavy) {
        advice.push({ type: 'water', icon: 'droplet', color: 'var(--sky)', bg: 'var(--sky-tint)', text: `Pluie de ${forecast[1].rain_mm} mm prévue demain — irrigation non nécessaire. Économisez l'eau.` });
    } else if (rainTomorrow) {
        advice.push({ type: 'water', icon: 'droplet', color: 'var(--water)', bg: 'var(--water-tint)', text: `Légère pluie prévue demain (${forecast[1].rain_mm} mm). Réduisez l'irrigation de 30%.` });
    } else {
        advice.push({ type: 'water', icon: 'droplet', color: 'var(--green)', bg: 'var(--green-tint)', text: 'Pas de pluie prévue. Maintenez votre programme d\'irrigation normal.' });
    }

    if (current.temp >= 35) {
        advice.push({ type: 'heat', icon: 'warning', color: 'var(--danger)', bg: 'var(--danger-tint)', text: `Alerte chaleur : ${current.temp}°C. Arrosez tôt le matin (avant 8h) et évitez tout traitement phytosanitaire.` });
    } else if (current.temp >= 30) {
        advice.push({ type: 'heat', icon: 'warning', color: 'var(--warn)', bg: 'var(--warn-tint)', text: `Température élevée (${current.temp}°C). Privilegiez l'irrigation en soirée pour limiter l'évaporation.` });
    }

    if (current.humidity >= 80) {
        advice.push({ type: 'disease', icon: 'bell', color: 'var(--soil)', bg: 'var(--soil-tint)', text: `Humidité élevée (${current.humidity}%). Risque accru de maladies fongiques — surveillez mildiou et oïdium.` });
    }

    if (current.wind_speed >= 30) {
        advice.push({ type: 'wind', icon: 'wind', color: 'var(--ink-2)', bg: 'var(--surface-2)', text: `Vent fort (${current.wind_speed} km/h). Évitez les traitements par pulvérisation aujourd'hui.` });
    }

    if (advice.length < 2) {
        advice.push({ type: 'general', icon: 'leaf', color: 'var(--green)', bg: 'var(--green-tint)', text: 'Conditions favorables. Bonne journée pour les travaux de plein champ et la taille.' });
    }

    return advice;
}

/* ── Region info (descriptions) ──────────────────────────── */
// Official 12 regions of Morocco (2015 administrative reform)
const REGION_INFO = {
    'Tanger-Tétouan-Al Hoceïma': { emoji: '🌊', desc: 'Région du Nord. Cultures maraîchères, élevage, pêche. Climat méditerranéen humide.' },
    "L'Oriental":                { emoji: '🌻', desc: 'Région de l\'Est. Agrumes, raisins, céréales. Plaine de Triffa et vallée de la Moulouya.' },
    'Fès-Meknès':                { emoji: '🫒', desc: 'Région du Saïss. Olives, vignes, céréales. Chef-lieu Fès. Climat sub-humide.' },
    'Rabat-Salé-Kénitra':        { emoji: '🌾', desc: 'Région du Gharb et côte atlantique. Grande céréaliculture, betterave sucrière.' },
    'Béni Mellal-Khénifra':      { emoji: '🍊', desc: 'Région du Tadla. Agrumes irrigués, céréales. Bassin hydraulique important.' },
    'Casablanca-Settat':         { emoji: '🏙️', desc: 'Région économique principale. Maraîchage, élevage laitier. Chaouia-Ourdigha.' },
    'Marrakech-Safi':            { emoji: '🌹', desc: 'Haouz et Tensift. Oliviers, roses, maraîchage. Très chaud en été.' },
    'Drâa-Tafilalet':            { emoji: '🌴', desc: 'Région aride et saharienne. Palmiers dattiers, safran, cultures oasiennes.' },
    'Souss-Massa':               { emoji: '🥑', desc: 'Région d\'Agadir. Agrumes, avocats, tomates. Leader de l\'exportation horticole.' },
    'Guelmim-Oued Noun':         { emoji: '🐪', desc: 'Région pré-saharienne. Élevage camelin, cultures oasiennes. Porte du Sahara.' },
    'Laâyoune-Sakia El Hamra':   { emoji: '🐠', desc: 'Région du Sahara atlantique. Pêche, élevage ovin. Brume côtière fréquente.' },
    'Dakhla-Oued Ed-Dahab':      { emoji: '🌬️', desc: 'Extrême sud. Pêche hauturière, aquaculture. Alizé côtier permanent.' },
};

/* ── Main page ────────────────────────────────────────────── */
export default function Meteo({ weatherData, regions, defaultRegion }) {
    const [activeRegion, setActiveRegion] = useState(defaultRegion);
    const { t, isAr } = useLanguage();
    const arFont = isAr ? { fontFamily: "'Cairo', sans-serif" } : {};

    const weather = weatherData[activeRegion];
    const { current, forecast } = weather;
    const advice = getAdvice(weather);
    const regionInfo = REGION_INFO[activeRegion] || { emoji: '🌍', desc: '' };

    const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-.02em', ...arFont }}>
                        {t('meteo.title')}
                    </h2>
                    <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2 }}>
                        {today} · {weather.source?.includes('API') ? '🟢 En direct (OpenWeather)' : '🔵 Données simulées'}
                    </p>
                </div>
            }
        >
            <Head title="Météo Agricole" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                {/* ── Region selector ───────────────────────── */}
                <div>
                    <p style={{ fontSize: 11.5, fontFamily: 'var(--mono)', color: 'var(--ink-3)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 10 }}>
                        {t('meteo.select')}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {regions.map((region) => {
                            const active = activeRegion === region;
                            const info = REGION_INFO[region] || {};
                            return (
                                <button
                                    key={region}
                                    onClick={() => setActiveRegion(region)}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: 7,
                                        padding: '9px 16px', borderRadius: 999, fontSize: 13.5, fontWeight: 600,
                                        cursor: 'pointer', border: '1px solid', transition: 'all .15s',
                                        background: active ? 'var(--green, #2f7d4f)' : '#fff',
                                        color: active ? '#fff' : 'var(--ink-2, #3a4a40)',
                                        borderColor: active ? 'var(--green)' : 'var(--line-2, #ccd6c5)',
                                        boxShadow: active ? '0 2px 8px rgba(47,125,79,.25)' : 'none',
                                    }}
                                >
                                    <span>{info.emoji}</span>
                                    {region}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Main grid: current + advice ───────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 18 }}>

                    {/* Current weather card */}
                    <div style={{
                        padding: 28,
                        background: 'linear-gradient(150deg, var(--sky-tint, #e2eef7), var(--surface, #fff))',
                        border: '1px solid var(--line, #dde4d8)',
                        borderRadius: 'var(--r-xl, 28px)',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex', flexDirection: 'column', gap: 20,
                    }}>
                        {/* Region header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
                                    <Icon name="pin" size={16} color="var(--sky)" />
                                    <span style={{ fontWeight: 800, fontSize: 17, color: 'var(--ink)' }}>{activeRegion}</span>
                                </div>
                                <p style={{ fontSize: 13, color: 'var(--ink-3)', maxWidth: 300 }}>{regionInfo.desc}</p>
                            </div>
                            <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--ink-3)', background: 'rgba(255,255,255,.8)', padding: '4px 10px', borderRadius: 999, border: '1px solid var(--line)' }}>
                                Aujourd'hui
                            </span>
                        </div>

                        {/* Temperature */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                            <div style={{ flexShrink: 0 }}>
                                <img
                                    src={`https://openweathermap.org/img/wn/${current.icon}@2x.png`}
                                    alt={current.description}
                                    style={{ width: 80, height: 80, background: 'rgba(255,255,255,.6)', borderRadius: '50%' }}
                                    onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                />
                                <div style={{ display: 'none', width: 80, height: 80, alignItems: 'center', justifyContent: 'center' }}>
                                    <Icon name={weatherIcon(current.icon)} size={60} color={weatherIconColor(current.icon)} />
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1, letterSpacing: '-.03em', color: 'var(--ink)' }}>
                                    {current.temp}°
                                </div>
                                <div style={{ fontSize: 15, color: 'var(--ink-2)', marginTop: 4, fontWeight: 600 }}>{current.description}</div>
                            </div>
                        </div>

                        {/* Metrics row */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                            {[
                                { icon: 'droplet', label: 'Humidité',    value: `${current.humidity}%`,           color: 'var(--water)' },
                                { icon: 'wind',    label: 'Vent',        value: `${current.wind_speed} km/h`,      color: 'var(--green)' },
                                { icon: 'rain',    label: 'Risque pluie', value: `${current.rain_prob}%`,          color: 'var(--sky)' },
                            ].map(({ icon, label, value, color }) => (
                                <div key={label} style={{ background: 'rgba(255,255,255,.7)', borderRadius: 14, padding: '13px 14px', backdropFilter: 'blur(4px)' }}>
                                    <Icon name={icon} size={18} color={color} />
                                    <div style={{ fontSize: 18, fontWeight: 800, marginTop: 6, color: 'var(--ink)' }}>{value}</div>
                                    <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2 }}>{label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Agricultural advice */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)', marginBottom: 2 }}>
                            {t('meteo.advice')}
                        </h3>
                        {advice.map((item, i) => (
                            <div key={i} style={{
                                padding: '14px 16px',
                                background: item.bg,
                                border: `1px solid ${item.color}33`,
                                borderRadius: 16,
                                display: 'flex', alignItems: 'flex-start', gap: 12,
                            }}>
                                <div style={{ width: 34, height: 34, borderRadius: 9, background: item.color + '22', color: item.color, display: 'grid', placeItems: 'center', flexShrink: 0, marginTop: 1 }}>
                                    <Icon name={item.icon} size={17} color={item.color} />
                                </div>
                                <p style={{ fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.55 }}>{item.text}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── 5-day forecast ────────────────────────── */}
                <div className="agri-card" style={{ padding: 22 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)', marginBottom: 18 }}>
                        {t('meteo.forecast')}
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 10 }}>
                        {forecast?.slice(0, 5).map((day, i) => {
                            const isToday = i === 0;
                            const dayName = new Date(day.date).toLocaleDateString('fr-FR', { weekday: 'short' });
                            const dayNum  = new Date(day.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
                            const ic   = weatherIcon(day.icon);
                            const icColor = weatherIconColor(day.icon);
                            return (
                                <div key={day.date} style={{
                                    textAlign: 'center', padding: '16px 10px', borderRadius: 18,
                                    background: isToday ? 'var(--green-tint)' : 'var(--surface-2)',
                                    border: isToday ? '1px solid var(--green-soft)' : '1px solid transparent',
                                }}>
                                    <div style={{ fontSize: 13, fontWeight: 800, color: isToday ? 'var(--green-deep)' : 'var(--ink-3)', fontFamily: 'var(--mono)', textTransform: 'uppercase', letterSpacing: '.04em' }}>
                                        {isToday ? 'Auj.' : dayName}
                                    </div>
                                    <div style={{ fontSize: 11, color: 'var(--ink-3)', marginBottom: 10, marginTop: 2 }}>{dayNum}</div>

                                    <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
                                        <Icon name={ic} size={32} color={icColor} />
                                    </div>

                                    <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>{day.temp_max}°</div>
                                    <div style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2 }}>{day.temp_min}°</div>

                                    {day.rain_mm > 0 && (
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 8, fontSize: 12, fontWeight: 700, color: 'var(--sky)' }}>
                                            <Icon name="droplet" size={11} color="var(--sky)" />
                                            {day.rain_mm} mm
                                        </div>
                                    )}

                                    <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 6, fontFamily: 'var(--mono)' }}>
                                        💧 {day.humidity}%
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* ── Irrigation summary ────────────────────── */}
                <div className="agri-card" style={{ padding: 22 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)', marginBottom: 16 }}>
                        {t('meteo.irr_sum')}
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                        {forecast?.slice(0, 5).map((day, i) => {
                            const needsIrrigation = day.rain_mm < 3;
                            const reduced = day.rain_mm >= 1 && day.rain_mm < 3;
                            const skip = day.rain_mm >= 3;
                            const dayLabel = i === 0 ? "Aujourd'hui"
                                : i === 1 ? 'Demain'
                                : new Date(day.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' });
                            return (
                                <div key={day.date} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderTop: i > 0 ? '1px solid var(--line)' : 'none' }}>
                                    <div style={{ width: 90, fontSize: 13, fontWeight: 700, color: 'var(--ink-2)' }}>{dayLabel}</div>
                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <Icon name={skip ? 'rain' : 'droplet'} size={15} color={skip ? 'var(--sky)' : 'var(--water)'} />
                                        <span style={{ fontSize: 13, color: 'var(--ink-2)' }}>
                                            {skip ? `Pluie ${day.rain_mm} mm — Irrigation non requise` : reduced ? `Pluie légère ${day.rain_mm} mm — Réduire l'irrigation` : "Pas de pluie — Irrigation normale"}
                                        </span>
                                    </div>
                                    <span style={{
                                        padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700,
                                        background: skip ? 'var(--sky-tint)' : reduced ? 'var(--warn-tint)' : 'var(--green-tint)',
                                        color: skip ? 'var(--sky)' : reduced ? 'var(--warn)' : 'var(--green-deep)',
                                    }}>
                                        {skip ? '⏭ Sauter' : reduced ? '⬇ Réduire' : '✓ Normal'}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>
        </AuthenticatedLayout>
    );
}
