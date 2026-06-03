import { Head, useForm } from '@inertiajs/react';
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

export default function ResetPassword({ token, email }) {
    const { t, lang, setLang, dir, isAr } = useLanguage();
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), { onFinish: () => reset('password', 'password_confirmation') });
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

    return (
        <>
            <Head title={t('reset.title')} />
            <div dir={dir} style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '40px 20px' }}>
                <div style={{ width: '100%', maxWidth: 440 }}>

                    <div style={{ background: 'linear-gradient(135deg, var(--green-700) 0%, var(--green) 100%)', borderRadius: '16px 16px 0 0', padding: '28px 32px', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ fontSize: 13, fontFamily: 'var(--mono)', color: 'rgba(255,255,255,.6)', letterSpacing: '.04em', marginBottom: 6 }}>
                                Agri Intelligente · {t('login.morocco')}
                            </div>
                            <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-.02em', margin: 0, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                                {t('reset.title')}
                            </h1>
                        </div>
                        <LangToggle lang={lang} setLang={setLang} />
                    </div>

                    <div style={{ background: '#fff', borderRadius: '0 0 16px 16px', padding: '32px', boxShadow: '0 8px 40px rgba(0,0,0,.08)', border: '1px solid var(--line)', borderTop: 'none' }}>
                        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                            <div>
                                <label style={labelSt}>{t('login.email')}</label>
                                <input
                                    style={inputSt} type="email" value={data.email}
                                    onChange={e => setData('email', e.target.value)}
                                    autoComplete="username"
                                />
                                {errors.email && <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>{errors.email}</span>}
                            </div>

                            <div>
                                <label style={labelSt}>{t('reset.new_password')}</label>
                                <input
                                    style={inputSt} type="password" value={data.password}
                                    onChange={e => setData('password', e.target.value)}
                                    placeholder={t('reg.password_ph')} autoFocus autoComplete="new-password"
                                />
                                {errors.password && <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>{errors.password}</span>}
                            </div>

                            <div>
                                <label style={labelSt}>{t('reg.confirm')}</label>
                                <input
                                    style={inputSt} type="password" value={data.password_confirmation}
                                    onChange={e => setData('password_confirmation', e.target.value)}
                                    placeholder={t('reg.confirm_ph')} autoComplete="new-password"
                                />
                                {errors.password_confirmation && <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>{errors.password_confirmation}</span>}
                            </div>

                            <button type="submit" disabled={processing} style={{
                                marginTop: 4, padding: '13px 0', borderRadius: 999, border: 'none',
                                cursor: processing ? 'not-allowed' : 'pointer',
                                background: processing ? 'var(--green-soft)' : 'var(--green)',
                                color: '#fff', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
                                fontWeight: 700, fontSize: 15, transition: 'background .15s',
                            }}>
                                {processing ? t('reset.processing') : t('reset.submit')}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}
