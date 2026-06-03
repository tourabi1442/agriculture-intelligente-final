import { Head, Link, useForm } from '@inertiajs/react';
import { useLanguage } from '@/hooks/useLanguage';

const REGIONS = [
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

function LeafIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 20c0-9 7-15 16-15 0 9-6 15-15 15"/><path d="M5 19C9 14 13 11 17 9"/>
        </svg>
    );
}

function LangToggle({ lang, setLang }) {
    return (
        <div style={{ display: 'flex', background: 'rgba(255,255,255,.14)', border: '1px solid rgba(255,255,255,.22)', borderRadius: 999, padding: 3, gap: 2 }}>
            {[['fr','FR'],['ar','ع']].map(([k, lbl]) => (
                <button key={k} onClick={() => setLang(k)} style={{
                    border: 'none', cursor: 'pointer', borderRadius: 999,
                    padding: '5px 12px', fontWeight: 700, fontSize: 13,
                    fontFamily: k === 'ar' ? "'Cairo', sans-serif" : 'var(--mono)',
                    background: lang === k ? '#fff' : 'transparent',
                    color: lang === k ? 'var(--green-700)' : 'rgba(255,255,255,.75)',
                    transition: 'all .15s',
                }}>{lbl}</button>
            ))}
        </div>
    );
}

export default function Register() {
    const { t, lang, setLang, dir, isAr } = useLanguage();
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '', email: '', password: '', password_confirmation: '',
        role: 'farmer', region: '', phone: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    const inputSt = {
        fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
        fontSize: 14, color: 'var(--ink)',
        background: '#fff', border: '1px solid var(--line-2)',
        borderRadius: 10, padding: '11px 14px', width: '100%',
        outline: 'none', transition: 'border-color .15s',
        boxSizing: 'border-box', textAlign: isAr ? 'right' : 'left',
    };

    const labelSt = { fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' };

    const features = [
        { emoji: '🌱', key: 'reg.f1' },
        { emoji: '💧', key: 'reg.f2' },
        { emoji: '📊', key: 'reg.f3' },
        { emoji: '🚜', key: 'reg.f4' },
    ];

    return (
        <>
            <Head title={t('reg.title')} />
            <div dir={dir} style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', background: 'var(--bg)' }}>

                {/* ── Left panel ── */}
                <div style={{ background: 'linear-gradient(160deg, var(--green-700) 0%, var(--green) 100%)', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 56px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 48 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,.15)', display: 'grid', placeItems: 'center' }}>
                                <LeafIcon />
                            </div>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-.02em', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>{t('reg.app_name')}</div>
                                <div style={{ fontSize: 11, color: 'rgba(255,255,255,.6)', fontFamily: 'var(--mono)', letterSpacing: '.04em' }}>{t('reg.morocco')}</div>
                            </div>
                        </div>
                        <LangToggle lang={lang} setLang={setLang} />
                    </div>

                    <h1 style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-.02em', marginBottom: 14, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                        {t('reg.hero_title')}
                    </h1>
                    <p style={{ fontSize: 14, color: 'rgba(255,255,255,.75)', lineHeight: 1.65, marginBottom: 36, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                        {t('reg.hero_sub')}
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {features.map(({ emoji, key }) => (
                            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 14, color: 'rgba(255,255,255,.82)' }}>
                                <span style={{ width: 32, height: 32, borderRadius: 9, background: 'rgba(255,255,255,.12)', display: 'grid', placeItems: 'center', fontSize: 16, flexShrink: 0 }}>{emoji}</span>
                                <span style={{ fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>{t(key)}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Right panel ── */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 48px', overflowY: 'auto' }}>
                    <div style={{ width: '100%', maxWidth: 460 }}>

                        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-.02em', marginBottom: 4, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                            {t('reg.title')}
                        </h2>
                        <p style={{ fontSize: 14, color: 'var(--ink-3)', marginBottom: 24, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                            {t('reg.already')}{' '}
                            <Link href={route('login')} style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'none' }}>
                                {t('reg.login_link')}
                            </Link>
                        </p>

                        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                            {/* Role selector */}
                            <div>
                                <label style={labelSt}>{t('reg.iam')}</label>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                    {[
                                        { value: 'farmer', labelKey: 'reg.farmer', subKey: 'reg.farmer_sub', emoji: '🧑‍🌾' },
                                        { value: 'admin',  labelKey: 'reg.admin',  subKey: 'reg.admin_sub',  emoji: '🛡️' },
                                    ].map(({ value, labelKey, subKey, emoji }) => {
                                        const active = data.role === value;
                                        return (
                                            <button key={value} type="button" onClick={() => setData('role', value)} style={{
                                                padding: '14px 12px', borderRadius: 12, textAlign: isAr ? 'right' : 'left', cursor: 'pointer',
                                                border: `2px solid ${active ? 'var(--green)' : 'var(--line-2)'}`,
                                                background: active ? 'var(--green-tint)' : '#fff',
                                                transition: 'all .15s',
                                            }}>
                                                <div style={{ fontSize: 22, marginBottom: 6 }}>{emoji}</div>
                                                <div style={{ fontWeight: 700, fontSize: 14, color: active ? 'var(--green-deep)' : 'var(--ink)', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>{t(labelKey)}</div>
                                                <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 2, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>{t(subKey)}</div>
                                            </button>
                                        );
                                    })}
                                </div>
                                {errors.role && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.role}</span>}
                            </div>

                            {/* Name */}
                            <div>
                                <label style={labelSt}>{t('reg.name')}</label>
                                <input style={inputSt} type="text" value={data.name} onChange={e => setData('name', e.target.value)} placeholder={t('reg.name_ph')} autoFocus />
                                {errors.name && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.name}</span>}
                            </div>

                            {/* Email */}
                            <div>
                                <label style={labelSt}>{t('reg.email')}</label>
                                <input style={inputSt} type="email" value={data.email} onChange={e => setData('email', e.target.value)} placeholder="vous@exemple.ma" />
                                {errors.email && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.email}</span>}
                            </div>

                            {/* Region (farmer only) */}
                            {data.role === 'farmer' && (
                                <div>
                                    <label style={labelSt}>{t('reg.region')}</label>
                                    <select style={inputSt} value={data.region} onChange={e => setData('region', e.target.value)}>
                                        <option value="">{t('reg.select_region')}</option>
                                        {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                                    </select>
                                    {errors.region && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.region}</span>}
                                </div>
                            )}

                            {/* Phone */}
                            <div>
                                <label style={labelSt}>{t('reg.phone')}</label>
                                <input style={inputSt} type="tel" value={data.phone} onChange={e => setData('phone', e.target.value)} placeholder="0612 345 678" />
                            </div>

                            {/* Password */}
                            <div>
                                <label style={labelSt}>{t('reg.password')}</label>
                                <input style={inputSt} type="password" value={data.password} onChange={e => setData('password', e.target.value)} placeholder={t('reg.password_ph')} />
                                {errors.password && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.password}</span>}
                            </div>

                            {/* Confirm */}
                            <div>
                                <label style={labelSt}>{t('reg.confirm')}</label>
                                <input style={inputSt} type="password" value={data.password_confirmation} onChange={e => setData('password_confirmation', e.target.value)} placeholder={t('reg.confirm_ph')} />
                                {errors.password_confirmation && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.password_confirmation}</span>}
                            </div>

                            <button type="submit" disabled={processing} style={{
                                marginTop: 4, padding: '13px 0', borderRadius: 999, border: 'none',
                                cursor: processing ? 'not-allowed' : 'pointer',
                                background: processing ? 'var(--green-soft)' : 'var(--green)',
                                color: '#fff', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
                                fontWeight: 700, fontSize: 15, transition: 'background .15s',
                            }}>
                                {processing ? t('reg.processing') : t('reg.submit')}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}
