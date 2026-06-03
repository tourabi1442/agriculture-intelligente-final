import { Head, Link, useForm } from '@inertiajs/react';
import { useLanguage } from '@/hooks/useLanguage';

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

export default function VerifyEmail({ status }) {
    const { t, lang, setLang, dir, isAr } = useLanguage();
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <>
            <Head title={t('verify.title')} />
            <div dir={dir} style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '40px 20px' }}>
                <div style={{ width: '100%', maxWidth: 440 }}>

                    <div style={{ background: 'linear-gradient(135deg, var(--green-700) 0%, var(--green) 100%)', borderRadius: '16px 16px 0 0', padding: '28px 32px', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontSize: 13, fontFamily: 'var(--mono)', color: 'rgba(255,255,255,.6)', letterSpacing: '.04em', marginBottom: 6 }}>
                                Agri Intelligente · {t('login.morocco')}
                            </div>
                            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', margin: 0, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                                {t('verify.title')}
                            </h1>
                        </div>
                        <LangToggle lang={lang} setLang={setLang} />
                    </div>

                    <div style={{ background: '#fff', borderRadius: '0 0 16px 16px', padding: '32px', boxShadow: '0 8px 40px rgba(0,0,0,.08)', border: '1px solid var(--line)', borderTop: 'none' }}>

                        {/* Email icon */}
                        <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--green-tint)', display: 'grid', placeItems: 'center', margin: '0 auto 20px' }}>
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="4" width="20" height="16" rx="2"/>
                                <path d="m2 7 10 7 10-7"/>
                            </svg>
                        </div>

                        <p style={{ fontSize: 14, color: 'var(--ink-3)', lineHeight: 1.65, marginBottom: 20, textAlign: 'center', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                            {t('verify.desc')}
                        </p>

                        {status === 'verification-link-sent' && (
                            <div style={{ marginBottom: 20, padding: '11px 16px', background: 'var(--green-tint)', border: '1px solid var(--green-soft)', borderRadius: 10, fontSize: 13, fontWeight: 600, color: 'var(--green-deep)', textAlign: 'center', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                                {t('verify.link_sent')}
                            </div>
                        )}

                        <form onSubmit={submit}>
                            <button type="submit" disabled={processing} style={{
                                width: '100%', padding: '13px 0', borderRadius: 999, border: 'none',
                                cursor: processing ? 'not-allowed' : 'pointer',
                                background: processing ? 'var(--green-soft)' : 'var(--green)',
                                color: '#fff', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
                                fontWeight: 700, fontSize: 15, transition: 'background .15s',
                            }}>
                                {processing ? t('verify.processing') : t('verify.resend')}
                            </button>
                        </form>

                        <div style={{ marginTop: 16, textAlign: 'center' }}>
                            <Link
                                href={route('logout')} method="post" as="button"
                                style={{ fontSize: 13, color: 'var(--ink-3)', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer', background: 'none', border: 'none', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}
                            >
                                {t('auth.logout')}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
