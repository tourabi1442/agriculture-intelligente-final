import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import axios from 'axios';
import { useLanguage } from '@/hooks/useLanguage';

function Icon({ name, size = 16 }) {
    const paths = {
        plus:    <><path d="M12 5v14M5 12h14"/></>,
        x:       <><path d="M6 6l12 12M18 6 6 18"/></>,
        droplet: <><path d="M12 3s6 6.2 6 10.2A6 6 0 0 1 6 13.2C6 9.2 12 3 12 3Z"/></>,
        check:   <><path d="M5 12.5 10 17l9-10"/></>,
        trash:   <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></>,
        rain:    <><path d="M7 15h9a4 4 0 0 0 .4-7.98A6 6 0 0 0 4.2 8"/><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2"/></>,
        leaf:    <><path d="M4 20c0-9 7-15 16-15 0 9-6 15-15 15"/><path d="M5 19C9 14 13 11 17 9"/></>,
        clock:   <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></>,
        calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></>,
        layers:  <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></>,
    };
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {paths[name] || null}
        </svg>
    );
}

const inputSt = {
    fontFamily: 'inherit', fontSize: 14, color: 'var(--ink)',
    background: '#fff', border: '1px solid var(--line-2)',
    borderRadius: 10, padding: '10px 13px', width: '100%',
    outline: 'none', boxSizing: 'border-box', transition: 'border-color .15s',
};

export default function IrrigationCalendar({ irrigations, cultures, todayRecommendations, todayDate }) {
    const { t, isAr } = useLanguage();
    const arFont = isAr ? { fontFamily: "'Cairo', sans-serif" } : {};

    // Localized helpers for DB-sourced content.
    const cropName = (ct) => (isAr ? ct.name_ar : ct.name_fr);
    const fmtDate  = (d, opts) => new Date(d).toLocaleDateString(isAr ? 'ar-MA' : 'fr-FR', opts);

    const [showForm, setShowForm]         = useState(false);
    const [recommendation, setRec]        = useState(null);
    const [loadingRec, setLoadingRec]     = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        culture_id: '', water_quantity: '', scheduled_date: todayDate, notes: '',
    });

    const fetchRecommendation = async (cultureId, date) => {
        if (!cultureId || !date) return;
        setLoadingRec(true);
        try {
            const res = await axios.get(route('irrigations.recommendation'), { params: { culture_id: cultureId, date } });
            setRec(res.data);
            setData('water_quantity', res.data.recommended_mm);
        } catch { /* ignore */ }
        setLoadingRec(false);
    };

    const handleCultureChange = (e) => { const v = e.target.value; setData('culture_id', v); fetchRecommendation(v, data.scheduled_date); };
    const handleDateChange    = (e) => { const v = e.target.value; setData('scheduled_date', v); if (data.culture_id) fetchRecommendation(data.culture_id, v); };

    const submit = (e) => {
        e.preventDefault();
        post(route('irrigations.store'), { onSuccess: () => { setShowForm(false); reset(); setRec(null); } });
    };

    const completeIrrigation = (id) => router.post(route('irrigations.complete', id));
    const deleteIrrigation   = (id) => { if (confirm(t('irr.delete_confirm'))) router.delete(route('irrigations.destroy', id)); };

    const scheduled = irrigations.filter(i => i.status === 'Scheduled');
    const completed  = irrigations.filter(i => i.status === 'Completed');

    const totalWater = completed.reduce((s, i) => s + parseFloat(i.water_quantity || 0), 0).toFixed(1);

    return (
        <AuthenticatedLayout
            header={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-.02em', ...arFont }}>
                            {t('irr.title')}
                        </h2>
                        <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2, ...arFont }}>
                            {scheduled.length} {t('irr.sub')} · {completed.length} {t('irr.completed_label')} · {totalWater} mm {t('irr.total')}
                        </p>
                    </div>
                    <button onClick={() => { setShowForm(true); reset(); setRec(null); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 18px', borderRadius: 999, border: 'none', background: 'var(--water)', color: '#fff', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 2px 8px rgba(47,159,181,.3)' }}>
                        <Icon name="plus" size={16} /> {t('irr.plan')}
                    </button>
                </div>
            }
        >
            <Head title="Smart Irrigation" />

            {/* Modal */}
            {showForm && (
                <div onClick={() => { setShowForm(false); setRec(null); }} style={{ position: 'fixed', inset: 0, background: 'rgba(22,35,27,.45)', backdropFilter: 'blur(4px)', display: 'grid', placeItems: 'center', zIndex: 100 }}>
                    <div onClick={e => e.stopPropagation()} className="agri-card agri-route" style={{ width: 500, padding: 28, boxShadow: 'var(--shadow-lg)', ...arFont }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
                            <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--water)' }}>{t('irr.modal_title')}</h3>
                            <button onClick={() => { setShowForm(false); setRec(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-3)', display: 'grid', placeItems: 'center' }}><Icon name="x" size={18} /></button>
                        </div>

                        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div>
                                <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6 }}>{t('irr.culture')}</label>
                                <select style={inputSt} value={data.culture_id} onChange={handleCultureChange}>
                                    <option value="">{t('irr.select_cult')}</option>
                                    {cultures.map(c => <option key={c.id} value={c.id}>{cropName(c.crop_type)} — {c.surface} ha</option>)}
                                </select>
                                {errors.culture_id && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.culture_id}</span>}
                            </div>

                            <div>
                                <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6 }}>{t('irr.date')}</label>
                                <input type="date" style={inputSt} value={data.scheduled_date} onChange={handleDateChange} />
                            </div>

                            {/* AI recommendation banner */}
                            {loadingRec && (
                                <div style={{ padding: '14px 16px', background: 'var(--water-tint)', borderRadius: 12, fontSize: 13, color: 'var(--water)', fontWeight: 600, textAlign: 'center' }}>
                                    {t('irr.smart_calc')}
                                </div>
                            )}

                            {recommendation && !loadingRec && (
                                <div style={{ padding: '16px', background: recommendation.is_smart_adjusted ? 'var(--sky-tint)' : 'var(--green-tint)', borderRadius: 14, border: `1px solid ${recommendation.is_smart_adjusted ? 'rgba(47,116,181,.2)' : 'var(--green-soft)'}` }}>
                                    <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        {recommendation.is_smart_adjusted ? t('irr.smart_adj') : t('irr.smart_std')}
                                    </div>
                                    <p style={{ fontSize: 13, color: 'var(--ink-2)', marginBottom: 12, lineHeight: 1.5 }}>{recommendation.reason}</p>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, textAlign: 'center' }}>
                                        {[
                                            { label: t('irr.water_mm'), value: recommendation.recommended_mm, color: 'var(--water)' },
                                            { label: t('irr.total_l'),  value: recommendation.total_liters?.toLocaleString(), color: 'var(--ink)' },
                                            { label: t('irr.rain'),     value: `${recommendation.rain_forecast_mm} mm`, color: 'var(--sky)' },
                                        ].map(({ label, value, color }) => (
                                            <div key={label} style={{ background: 'rgba(255,255,255,.7)', borderRadius: 10, padding: '10px' }}>
                                                <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--ink-3)', letterSpacing: '.06em', textTransform: 'uppercase', ...arFont }}>{label}</div>
                                                <div style={{ fontSize: 18, fontWeight: 800, color, marginTop: 4 }}>{value}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6 }}>{t('irr.qty')}</label>
                                <input type="number" step="0.01" style={inputSt} value={data.water_quantity} onChange={e => setData('water_quantity', e.target.value)} placeholder="Ex: 5.50" />
                                {errors.water_quantity && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.water_quantity}</span>}
                            </div>

                            <div>
                                <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6 }}>{t('irr.notes')}</label>
                                <textarea style={{ ...inputSt, resize: 'none' }} rows={2} value={data.notes} onChange={e => setData('notes', e.target.value)} placeholder={t('irr.notes_ph')} />
                            </div>

                            <button type="submit" disabled={processing} style={{ padding: '12px', borderRadius: 999, border: 'none', background: 'var(--water)', color: '#fff', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, cursor: processing ? 'not-allowed' : 'pointer', opacity: processing ? .6 : 1, marginTop: 4 }}>
                                {processing ? t('irr.processing') : `💧 ${t('irr.submit')}`}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* AI recommendations */}
            {Object.keys(todayRecommendations).length > 0 && (
                <div style={{ marginBottom: 24 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--water)', display: 'inline-block' }} />
                        <p style={{ fontSize: 11.5, fontFamily: 'var(--mono)', color: 'var(--ink-3)', letterSpacing: '.06em', textTransform: 'uppercase', ...arFont }}>
                            {t('irr.reco_day')} — {todayDate}
                        </p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
                        {cultures.map(c => {
                            const rec = todayRecommendations[c.id];
                            if (!rec) return null;
                            const isAdjusted = rec.is_smart_adjusted;
                            return (
                                <div key={c.id} className="agri-card" style={{ padding: 18, background: isAdjusted ? 'var(--sky-tint)' : 'var(--surface)', borderColor: isAdjusted ? 'rgba(47,116,181,.2)' : 'var(--line)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)', ...arFont }}>{cropName(c.crop_type)}</div>
                                        {isAdjusted && (
                                            <span style={{ padding: '3px 9px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: 'var(--sky)', color: '#fff', ...arFont }}>
                                                🌧️ {t('irr.optimised')}
                                            </span>
                                        )}
                                    </div>
                                    <p style={{ fontSize: 12.5, color: 'var(--ink-3)', marginBottom: 12, lineHeight: 1.5 }}>{rec.reason}</p>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <Icon name="droplet" size={14} />
                                            <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--water)', fontFamily: 'var(--mono)' }}>{rec.recommended_mm} mm</span>
                                        </div>
                                        <span style={{ fontSize: 12, fontWeight: 700, color: rec.should_water ? 'var(--green)' : 'var(--warn)', ...arFont }}>
                                            {rec.should_water ? t('irr.water_btn') : t('irr.no_water')}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Scheduled irrigations */}
            <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--warn)', display: 'inline-block', animation: 'pulse 2s infinite' }} />
                    <p style={{ fontSize: 11.5, fontFamily: 'var(--mono)', color: 'var(--ink-3)', letterSpacing: '.06em', textTransform: 'uppercase', ...arFont }}>
                        {t('irr.scheduled')} ({scheduled.length})
                    </p>
                </div>

                {scheduled.length === 0 ? (
                    <div className="agri-card" style={{ padding: '32px', textAlign: 'center', color: 'var(--ink-3)', ...arFont }}>
                        <Icon name="calendar" size={36} />
                        <p style={{ marginTop: 10, fontSize: 14 }}>{t('irr.none_scheduled')}</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {scheduled.map(ir => (
                            <div key={ir.id} className="agri-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                    <div style={{ width: 44, height: 44, borderRadius: 12, background: ir.is_smart_adjusted ? 'var(--sky-tint)' : 'var(--water-tint)', color: ir.is_smart_adjusted ? 'var(--sky)' : 'var(--water)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                                        <Icon name={ir.is_smart_adjusted ? 'rain' : 'droplet'} size={20} />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)', ...arFont }}>
                                            {cropName(ir.culture.crop_type)}
                                            {ir.is_smart_adjusted && <span style={{ marginInlineStart: 8, fontSize: 11, color: 'var(--sky)', fontWeight: 700 }}>({t('irr.optimised')})</span>}
                                        </div>
                                        <div style={{ fontSize: 12.5, color: 'var(--ink-3)', marginTop: 3, fontFamily: 'var(--mono)' }}>
                                            📅 {fmtDate(ir.scheduled_date, { weekday: 'long', day: 'numeric', month: 'long' })} · {ir.water_quantity} mm
                                            {ir.rain_forecast_mm > 0 && ` · ${t('irr.rain')}: ${ir.rain_forecast_mm} mm`}
                                        </div>
                                        {ir.notes && <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 3 }}>{ir.notes}</div>}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                                    <button onClick={() => completeIrrigation(ir.id)} style={{ padding: '8px 14px', borderRadius: 999, border: 'none', background: 'var(--green)', color: '#fff', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
                                        <Icon name="check" size={13} /> {t('irr.done')}
                                    </button>
                                    <button onClick={() => deleteIrrigation(ir.id)} style={{ padding: '8px 12px', borderRadius: 999, border: '1px solid var(--danger-tint)', background: 'var(--danger-tint)', color: 'var(--danger)', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
                                        <Icon name="trash" size={13} /> {t('irr.cancel')}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Completed history */}
            <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
                    <p style={{ fontSize: 11.5, fontFamily: 'var(--mono)', color: 'var(--ink-3)', letterSpacing: '.06em', textTransform: 'uppercase', ...arFont }}>
                        {t('irr.completed')} ({completed.length})
                    </p>
                </div>
                {completed.length === 0 ? (
                    <div className="agri-card" style={{ padding: '24px', textAlign: 'center', color: 'var(--ink-3)', fontSize: 14, ...arFont }}>
                        {t('irr.none_completed')}
                    </div>
                ) : (
                    <div className="agri-card" style={{ overflow: 'hidden' }}>
                        {completed.slice(0, 10).map((ir, i) => (
                            <div key={ir.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderTop: i > 0 ? '1px solid var(--line)' : 'none', background: i % 2 === 0 ? 'transparent' : 'var(--surface-2)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span style={{ color: 'var(--green)', display: 'flex' }}><Icon name="check" size={16} /></span>
                                    <div>
                                        <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink-2)', ...arFont }}>{cropName(ir.culture.crop_type)}</div>
                                        <div style={{ fontSize: 12, color: 'var(--ink-3)', fontFamily: 'var(--mono)' }}>
                                            {fmtDate(ir.scheduled_date)} · {ir.water_quantity} mm
                                        </div>
                                    </div>
                                </div>
                                {ir.is_smart_adjusted && (
                                    <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: 'var(--sky-tint)', color: 'var(--sky)', ...arFont }}>
                                        {t('irr.water_saved')}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
