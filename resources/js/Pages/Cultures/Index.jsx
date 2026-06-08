import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';

function Icon({ name, size = 16 }) {
    const paths = {
        plus:   <><path d="M12 5v14M5 12h14"/></>,
        x:      <><path d="M6 6l12 12M18 6 6 18"/></>,
        edit:   <><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M14 6l4 4"/></>,
        trash:  <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></>,
        sprout: <><path d="M12 21v-7"/><path d="M12 14c0-3-2-5-6-5 0 3 2 5 6 5Z"/><path d="M12 12c0-3 2-5 6-5 0 3-2 5-6 5Z"/></>,
        droplet:<><path d="M12 3s6 6.2 6 10.2A6 6 0 0 1 6 13.2C6 9.2 12 3 12 3Z"/></>,
        layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></>,
        clock:  <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></>,
        sun:    <><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></>,
    };
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {paths[name] || null}
        </svg>
    );
}

// Colors per status; the label text comes from the dictionary (STATUS_KEY).
const STATUS_STYLE = {
    Planted:   { bg: 'var(--sky-tint)',   color: 'var(--sky)' },
    Growing:   { bg: 'var(--green-tint)', color: 'var(--green-deep)' },
    Harvested: { bg: 'var(--gold-tint)',  color: '#a8841a' },
};
const STATUS_KEY = { Planted: 'cult.planted', Growing: 'cult.growing', Harvested: 'cult.harvested' };

const inputSt = {
    fontFamily: 'inherit', fontSize: 14, color: 'var(--ink)',
    background: '#fff', border: '1px solid var(--line-2)',
    borderRadius: 10, padding: '10px 13px', width: '100%',
    outline: 'none', boxSizing: 'border-box',
    transition: 'border-color .15s',
};

export default function CulturesIndex({ cultures, cropTypes }) {
    const [showForm, setShowForm]             = useState(false);
    const [editingCulture, setEditingCulture] = useState(null);
    const { t, isAr } = useLanguage();
    const arFont = isAr ? { fontFamily: "'Cairo', sans-serif" } : {};

    // Localized helpers for DB-sourced content.
    const cropName     = (ct) => (isAr ? ct.name_ar : ct.name_fr);
    const cropAlt      = (ct) => (isAr ? ct.name_fr : ct.name_ar);
    const seasonLabel  = (s)  => (s ? t('season.' + s) : 'N/A');
    const fmtDate      = (d, opts) => new Date(d).toLocaleDateString(isAr ? 'ar-MA' : 'fr-FR', opts);

    const { data, setData, post, put, processing, errors, reset } = useForm({
        crop_type_id: '', surface: '', plantation_date: '', status: 'Growing',
    });

    const openCreate = () => { reset(); setEditingCulture(null); setShowForm(true); };

    const openEdit = (c) => {
        setEditingCulture(c);
        setData({ crop_type_id: c.crop_type_id, surface: c.surface, plantation_date: c.plantation_date.split('T')[0], status: c.status });
        setShowForm(true);
    };

    const submit = (e) => {
        e.preventDefault();
        if (editingCulture) {
            put(route('cultures.update', editingCulture.id), { onSuccess: () => { setShowForm(false); reset(); setEditingCulture(null); } });
        } else {
            post(route('cultures.store'), { onSuccess: () => { setShowForm(false); reset(); } });
        }
    };

    const deleteCulture = (id) => {
        if (confirm(t('cult.delete_confirm'))) router.delete(route('cultures.destroy', id));
    };

    const totalArea = cultures.reduce((s, c) => s + parseFloat(c.surface || 0), 0).toFixed(1);
    const growing   = cultures.filter(c => c.status === 'Growing').length;

    return (
        <AuthenticatedLayout
            header={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-.02em', ...arFont }}>
                            {t('cult.title')}
                        </h2>
                        <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2, ...arFont }}>
                            {cultures.length} {t('cult.sub')} · {totalArea} ha · {growing} {t('cult.growing_label')}
                        </p>
                    </div>
                    <button onClick={openCreate} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 18px', borderRadius: 999, border: 'none', background: 'var(--green)', color: '#fff', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: '0 2px 8px rgba(47,125,79,.3)' }}>
                        <Icon name="plus" size={16} /> {t('cult.add')}
                    </button>
                </div>
            }
        >
            <Head title="Mes Cultures" />

            {/* Modal */}
            {showForm && (
                <div onClick={() => { setShowForm(false); setEditingCulture(null); }} style={{ position: 'fixed', inset: 0, background: 'rgba(22,35,27,.45)', backdropFilter: 'blur(4px)', display: 'grid', placeItems: 'center', zIndex: 100 }}>
                    <div onClick={e => e.stopPropagation()} className="agri-card agri-route" style={{ width: 480, padding: 28, boxShadow: 'var(--shadow-lg)', ...arFont }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
                            <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--green-deep)' }}>
                                {editingCulture ? '✏️ ' + t('cult.edit_title') : t('cult.new_title')}
                            </h3>
                            <button onClick={() => { setShowForm(false); setEditingCulture(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-3)', display: 'grid', placeItems: 'center' }}><Icon name="x" size={18} /></button>
                        </div>

                        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {!editingCulture && (
                                <div>
                                    <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6 }}>{t('cult.type')}</label>
                                    <select style={inputSt} value={data.crop_type_id} onChange={e => setData('crop_type_id', e.target.value)}>
                                        <option value="">{t('cult.select_type')}</option>
                                        {cropTypes.map(ct => (
                                            <option key={ct.id} value={ct.id}>{cropName(ct)} ({cropAlt(ct)}) — {ct.base_water_requirement} mm/j</option>
                                        ))}
                                    </select>
                                    {errors.crop_type_id && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.crop_type_id}</span>}
                                </div>
                            )}

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div>
                                    <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6 }}>{t('cult.surface')}</label>
                                    <input type="number" step="0.01" style={inputSt} value={data.surface} onChange={e => setData('surface', e.target.value)} placeholder="Ex: 3.50" />
                                    {errors.surface && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.surface}</span>}
                                </div>
                                <div>
                                    <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6 }}>{t('cult.date')}</label>
                                    <input type="date" style={inputSt} value={data.plantation_date} onChange={e => setData('plantation_date', e.target.value)} />
                                    {errors.plantation_date && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.plantation_date}</span>}
                                </div>
                            </div>

                            <div>
                                <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6 }}>{t('cult.status')}</label>
                                <select style={inputSt} value={data.status} onChange={e => setData('status', e.target.value)}>
                                    <option value="Planted">{t('cult.planted')}</option>
                                    <option value="Growing">{t('cult.growing')}</option>
                                    <option value="Harvested">{t('cult.harvested')}</option>
                                </select>
                            </div>

                            <button type="submit" disabled={processing} style={{ padding: '12px', borderRadius: 999, border: 'none', background: 'var(--green)', color: '#fff', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, cursor: processing ? 'not-allowed' : 'pointer', opacity: processing ? .6 : 1, marginTop: 4 }}>
                                {processing ? t('cult.processing') : editingCulture ? t('cult.update') : t('cult.submit')}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
                {[
                    { icon: 'sprout', label: t('cult.total'),         value: cultures.length,    tone: ['var(--green-tint)', 'var(--green-deep)'] },
                    { icon: 'sun',    label: t('cult.growing_label'), value: growing,            tone: ['var(--water-tint)', 'var(--water)'] },
                    { icon: 'layers', label: t('cult.surface_total'), value: `${totalArea} ha`,  tone: ['var(--soil-tint)', 'var(--soil)'] },
                    { icon: 'droplet',label: t('cult.types_label'),   value: cropTypes.length,   tone: ['var(--gold-tint)', '#a8841a'] },
                ].map(({ icon, label, value, tone }) => (
                    <div key={label} className="agri-stat">
                        <div style={{ width: 40, height: 40, borderRadius: 11, background: tone[0], color: tone[1], display: 'grid', placeItems: 'center' }}>
                            <Icon name={icon} size={20} />
                        </div>
                        <div>
                            <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-.02em' }}>{value}</div>
                            <div style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2, ...arFont }}>{label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Cultures grid */}
            {cultures.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '64px 0', background: 'var(--surface)', borderRadius: 'var(--r-xl)', border: '1px solid var(--line)', ...arFont }}>
                    <div style={{ fontSize: 56, marginBottom: 12 }}>🌱</div>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink-2)', marginBottom: 8 }}>{t('cult.empty_title')}</h3>
                    <p style={{ fontSize: 14, color: 'var(--ink-3)', marginBottom: 20 }}>{t('cult.empty_sub')}</p>
                    <button onClick={openCreate} style={{ padding: '11px 24px', borderRadius: 999, border: 'none', background: 'var(--green)', color: '#fff', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
                        {t('cult.empty_btn')}
                    </button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                    {cultures.map((culture) => {
                        const st = STATUS_STYLE[culture.status] || STATUS_STYLE.Growing;
                        return (
                            <div key={culture.id} className="agri-card" style={{ overflow: 'hidden', transition: 'box-shadow .2s' }}
                                onMouseOver={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
                                onMouseOut={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}>

                                {/* Header strip */}
                                <div style={{ height: 6, background: `linear-gradient(90deg, ${st.color}, ${st.bg})` }} />

                                <div style={{ padding: '18px 18px 0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                                        <div>
                                            <h3 style={{ fontWeight: 800, fontSize: 16, color: 'var(--ink)', ...arFont }}>{cropName(culture.crop_type)}</h3>
                                            <p style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2, fontFamily: 'var(--mono)' }} dir={isAr ? 'ltr' : 'rtl'}>{cropAlt(culture.crop_type)}</p>
                                        </div>
                                        <span style={{ padding: '5px 11px', borderRadius: 999, fontSize: 12, fontWeight: 700, background: st.bg, color: st.color, flexShrink: 0, ...arFont }}>
                                            {t(STATUS_KEY[culture.status] || 'cult.growing')}
                                        </span>
                                    </div>

                                    {/* Detail grid */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                                        {[
                                            { icon: 'layers', label: t('cult.surface_short'),   value: `${culture.surface} ha`,                          color: 'var(--green)' },
                                            { icon: 'clock',  label: t('cult.plantation_short'), value: fmtDate(culture.plantation_date, { day: '2-digit', month: 'short', year: 'numeric' }), color: 'var(--ink-2)' },
                                            { icon: 'droplet',label: t('cult.water_day'),        value: `${culture.crop_type.base_water_requirement} mm`,  color: 'var(--water)' },
                                            { icon: 'sun',    label: t('cult.season'),           value: seasonLabel(culture.crop_type.growing_season),    color: 'var(--gold)' },
                                        ].map(({ icon, label, value, color }) => (
                                            <div key={label} style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '10px 12px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4, color }}>
                                                    <Icon name={icon} size={13} />
                                                    <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--ink-3)', fontFamily: 'var(--mono)', ...arFont }}>{label}</span>
                                                </div>
                                                <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--ink)', ...arFont }}>{value}</div>
                                            </div>
                                        ))}
                                    </div>

                                    {culture.last_watered_at && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink-3)', marginBottom: 14, ...arFont }}>
                                            <Icon name="droplet" size={13} />
                                            <span>{t('cult.last_water')} : {fmtDate(culture.last_watered_at)}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Actions footer */}
                                <div style={{ display: 'flex', borderTop: '1px solid var(--line)' }}>
                                    <button onClick={() => openEdit(culture)} style={{ flex: 1, padding: '11px 0', fontSize: 13, fontWeight: 700, color: 'var(--green-deep)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'background .12s', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}
                                        onMouseOver={e => e.currentTarget.style.background = 'var(--green-tint)'}
                                        onMouseOut={e => e.currentTarget.style.background = 'none'}>
                                        <Icon name="edit" size={14} /> {t('cult.edit')}
                                    </button>
                                    <div style={{ width: 1, background: 'var(--line)' }} />
                                    <button onClick={() => deleteCulture(culture.id)} style={{ flex: 1, padding: '11px 0', fontSize: 13, fontWeight: 700, color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'background .12s', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}
                                        onMouseOver={e => e.currentTarget.style.background = 'var(--danger-tint)'}
                                        onMouseOut={e => e.currentTarget.style.background = 'none'}>
                                        <Icon name="trash" size={14} /> {t('cult.delete')}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </AuthenticatedLayout>
    );
}
