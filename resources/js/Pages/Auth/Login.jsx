import { Head, Link, useForm } from '@inertiajs/react';
import { useLanguage } from '@/hooks/useLanguage';

const DEMO_ACCOUNTS = [
    { label: { fr: 'Admin',      ar: 'مدير' },      email: 'admin@agri-intel.ma',  color: '#2f74b5' },
    { label: { fr: 'Agriculteur',ar: 'فلاح' },      email: 'farmer@agri-intel.ma', color: '#2f7d4f' },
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

export default function Login({ status, canResetPassword }) {
    const { t, lang, setLang, dir, isAr } = useLanguage();
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '', password: '', remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    const fillDemo = (email) => setData({ ...data, email, password: 'password' });

    const inputSt = {
        fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
        fontSize: 14, color: 'var(--ink)',
        background: '#fff', border: '1px solid var(--line-2)',
        borderRadius: 10, padding: '11px 14px', width: '100%',
        outline: 'none', transition: 'border-color .15s',
        boxSizing: 'border-box', textAlign: isAr ? 'right' : 'left',
    };

    return (
        <>
            <Head title={t('login.title')} />
            <div dir={dir} style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr', background: 'var(--bg)' }}>

                {/* ── Left panel ── */}
                <div style={{ background: 'linear-gradient(160deg, var(--green-700) 0%, var(--green) 100%)', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 56px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 48 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,.15)', display: 'grid', placeItems: 'center' }}>
                                <LeafIcon />
                            </div>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-.02em', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>{t('login.app_name')}</div>
                                <div style={{ fontSize: 11, color: 'rgba(255,255,255,.6)', fontFamily: 'var(--mono)', letterSpacing: '.04em' }}>{t('login.morocco')}</div>
                            </div>
                        </div>
                        <LangToggle lang={lang} setLang={setLang} />
                    </div>

                    <h1 style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.1, letterSpacing: '-.02em', marginBottom: 16, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                        {t('login.tagline')}
                    </h1>
                    <p style={{ fontSize: 15, color: 'rgba(255,255,255,.75)', lineHeight: 1.65, marginBottom: 48, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                        {t('reg.hero_sub')}
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
                        {[
                            { value: '14+', key: 'login.stat_crops' },
                            { value: '40+', key: 'login.stat_equip' },
                            { value: '12',  key: 'login.stat_regions' },
                        ].map(({ value, key }) => (
                            <div key={key} style={{ background: 'rgba(255,255,255,.1)', borderRadius: 12, padding: '14px 16px', textAlign: 'center' }}>
                                <div style={{ fontSize: 24, fontWeight: 800 }}>{value}</div>
                                <div style={{ fontSize: 12, color: 'rgba(255,255,255,.65)', marginTop: 3, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>{t(key)}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Right panel ── */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 48px', overflowY: 'auto' }}>
                    <div style={{ width: '100%', maxWidth: 400 }}>

                        <h2 style={{ fontSize: 26, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-.02em', marginBottom: 4, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                            {t('login.title')}
                        </h2>
                        <p style={{ fontSize: 14, color: 'var(--ink-3)', marginBottom: 28, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                            {t('login.no_account')}{' '}
                            <Link href={route('register')} style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'none' }}>
                                {t('login.create')}
                            </Link>
                        </p>

                        {status && (
                            <div style={{ marginBottom: 18, padding: '11px 16px', background: 'var(--green-tint)', border: '1px solid var(--green-soft)', borderRadius: 10, fontSize: 13, fontWeight: 600, color: 'var(--green-deep)' }}>
                                {status}
                            </div>
                        )}

                        {/* Demo quick-fill */}
                        <div style={{ marginBottom: 22 }}>
                            <p style={{ fontSize: 12, color: 'var(--ink-3)', fontFamily: 'var(--mono)', marginBottom: 8, letterSpacing: '.04em' }}>
                                {t('login.demo')}
                            </p>
                            <div style={{ display: 'flex', gap: 8 }}>
                                {DEMO_ACCOUNTS.map(({ label, email, color }) => (
                                    <button key={email} type="button" onClick={() => fillDemo(email)} style={{
                                        flex: 1, padding: '9px 12px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                                        cursor: 'pointer', border: `1px solid ${color}33`,
                                        background: `${color}11`, color,
                                        fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
                                        transition: 'all .14s',
                                    }}>
                                        {label[lang] || label.fr}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>{t('login.email')}</label>
                                <input style={inputSt} type="email" value={data.email} onChange={e => setData('email', e.target.value)} placeholder="vous@exemple.ma" autoFocus autoComplete="username" />
                                {errors.email && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.email}</span>}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <label style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>{t('login.password')}</label>
                                    {canResetPassword && (
                                        <Link href={route('password.request')} style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600, textDecoration: 'none', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                                            {t('login.forgot')}
                                        </Link>
                                    )}
                                </div>
                                <input style={inputSt} type="password" value={data.password} onChange={e => setData('password', e.target.value)} placeholder="••••••••" autoComplete="current-password" />
                                {errors.password && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.password}</span>}
                            </div>

                            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', userSelect: 'none' }}>
                                <input type="checkbox" checked={data.remember} onChange={e => setData('remember', e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--green)', cursor: 'pointer' }} />
                                <span style={{ fontSize: 13, color: 'var(--ink-2)', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>{t('login.remember')}</span>
                            </label>

                            <button type="submit" disabled={processing} style={{
                                marginTop: 4, padding: '13px 0', borderRadius: 999, border: 'none',
                                cursor: processing ? 'not-allowed' : 'pointer',
                                background: processing ? 'var(--green-soft)' : 'var(--green)',
                                color: '#fff', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
                                fontWeight: 700, fontSize: 15, transition: 'background .15s',
                            }}>
                                {processing ? t('login.processing') : t('login.submit')}
                            </button>
                        </form>

                        <p style={{ marginTop: 24, fontSize: 11.5, color: 'var(--ink-3)', textAlign: 'center', fontFamily: 'var(--mono)', lineHeight: 1.6 }}>
                            Projet de Fin d'Études · Agriculture Intelligente · Maroc 2025–2026
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
