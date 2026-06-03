import { Link, useForm, usePage } from '@inertiajs/react';
import { useLanguage } from '@/hooks/useLanguage';
import { useState } from 'react';

export default function UpdateProfileInformationForm({ mustVerifyEmail, status }) {
    const user = usePage().props.auth.user;
    const { t, isAr } = useLanguage();
    const [saved, setSaved] = useState(false);

    const { data, setData, patch, errors, processing } = useForm({
        name: user.name,
        email: user.email,
    });

    const submit = (e) => {
        e.preventDefault();
        patch(route('profile.update'), {
            onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 2500); },
        });
    };

    const inputSt = {
        fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
        fontSize: 14, color: 'var(--ink)',
        background: '#fff', border: '1px solid var(--line-2)',
        borderRadius: 10, padding: '11px 14px', width: '100%',
        outline: 'none', boxSizing: 'border-box',
        textAlign: isAr ? 'right' : 'left',
    };

    const labelSt = { fontSize: 13, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 6, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' };

    return (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid var(--line)', padding: '24px 28px' }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink)', margin: '0 0 4px', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                {t('profile.info_title')}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--ink-3)', marginBottom: 20, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                {t('profile.info_desc')}
            </p>

            <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                    <label style={labelSt}>{t('reg.name')}</label>
                    <input style={inputSt} type="text" value={data.name} onChange={e => setData('name', e.target.value)} autoComplete="name" />
                    {errors.name && <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>{errors.name}</span>}
                </div>

                <div>
                    <label style={labelSt}>{t('login.email')}</label>
                    <input style={inputSt} type="email" value={data.email} onChange={e => setData('email', e.target.value)} autoComplete="username" />
                    {errors.email && <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>{errors.email}</span>}
                </div>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div style={{ padding: '10px 14px', background: 'var(--warn-tint, #fffbe6)', border: '1px solid #f0e09a', borderRadius: 10, fontSize: 13 }}>
                        <span style={{ color: 'var(--ink-2)', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                            {t('profile.unverified')}{' '}
                        </span>
                        <Link
                            href={route('verification.send')} method="post" as="button"
                            style={{ color: 'var(--green)', fontWeight: 700, textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}
                        >
                            {t('profile.resend')}
                        </Link>
                        {status === 'verification-link-sent' && (
                            <div style={{ marginTop: 6, fontSize: 12, color: 'var(--green-deep)', fontWeight: 600 }}>{t('profile.link_sent')}</div>
                        )}
                    </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                    <button type="submit" disabled={processing} style={{
                        padding: '10px 24px', borderRadius: 999, border: 'none',
                        cursor: processing ? 'not-allowed' : 'pointer',
                        background: processing ? 'var(--green-soft)' : 'var(--green)',
                        color: '#fff', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
                        fontWeight: 700, fontSize: 14, transition: 'background .15s',
                    }}>
                        {processing ? t('cult.processing') : t('common.save')}
                    </button>
                    {saved && (
                        <span style={{ fontSize: 13, color: 'var(--green-deep)', fontWeight: 600, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                            ✓ {t('profile.saved')}
                        </span>
                    )}
                </div>
            </form>
        </div>
    );
}
