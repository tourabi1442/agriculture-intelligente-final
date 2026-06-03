import { useForm } from '@inertiajs/react';
import { useLanguage } from '@/hooks/useLanguage';
import { useRef, useState } from 'react';

export default function UpdatePasswordForm() {
    const { t, isAr } = useLanguage();
    const [saved, setSaved] = useState(false);
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    const { data, setData, errors, put, reset, processing } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword = (e) => {
        e.preventDefault();
        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => { reset(); setSaved(true); setTimeout(() => setSaved(false), 2500); },
            onError: (errs) => {
                if (errs.password) { reset('password', 'password_confirmation'); passwordInput.current?.focus(); }
                if (errs.current_password) { reset('current_password'); currentPasswordInput.current?.focus(); }
            },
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
                {t('profile.password_title')}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--ink-3)', marginBottom: 20, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                {t('profile.password_desc')}
            </p>

            <form onSubmit={updatePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                    <label style={labelSt}>{t('profile.current_pw')}</label>
                    <input ref={currentPasswordInput} style={inputSt} type="password" value={data.current_password} onChange={e => setData('current_password', e.target.value)} autoComplete="current-password" placeholder="••••••••" />
                    {errors.current_password && <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>{errors.current_password}</span>}
                </div>

                <div>
                    <label style={labelSt}>{t('profile.new_pw')}</label>
                    <input ref={passwordInput} style={inputSt} type="password" value={data.password} onChange={e => setData('password', e.target.value)} autoComplete="new-password" placeholder={t('reg.password_ph')} />
                    {errors.password && <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>{errors.password}</span>}
                </div>

                <div>
                    <label style={labelSt}>{t('reg.confirm')}</label>
                    <input style={inputSt} type="password" value={data.password_confirmation} onChange={e => setData('password_confirmation', e.target.value)} autoComplete="new-password" placeholder={t('reg.confirm_ph')} />
                    {errors.password_confirmation && <span style={{ fontSize: 12, color: 'var(--danger)', marginTop: 4, display: 'block' }}>{errors.password_confirmation}</span>}
                </div>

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
