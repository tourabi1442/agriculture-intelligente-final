import { useForm } from '@inertiajs/react';
import { useLanguage } from '@/hooks/useLanguage';
import { useRef, useState } from 'react';

export default function DeleteUserForm() {
    const { t, isAr } = useLanguage();
    const [confirming, setConfirming] = useState(false);
    const passwordInput = useRef();

    const { data, setData, delete: destroy, processing, reset, errors, clearErrors } = useForm({ password: '' });

    const deleteUser = (e) => {
        e.preventDefault();
        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset(),
        });
    };

    const closeModal = () => {
        setConfirming(false);
        clearErrors();
        reset();
    };

    const inputSt = {
        fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
        fontSize: 14, color: 'var(--ink)',
        background: '#fff', border: '1px solid var(--line-2)',
        borderRadius: 10, padding: '11px 14px', width: '100%',
        outline: 'none', boxSizing: 'border-box',
        textAlign: isAr ? 'right' : 'left',
    };

    return (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #f5c6c0', padding: '24px 28px' }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--danger)', margin: '0 0 4px', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                {t('profile.delete_title')}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--ink-3)', marginBottom: 20, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                {t('profile.delete_desc')}
            </p>

            <button onClick={() => setConfirming(true)} style={{
                padding: '10px 22px', borderRadius: 999, border: '1.5px solid var(--danger)',
                cursor: 'pointer', background: 'transparent', color: 'var(--danger)',
                fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
                fontWeight: 700, fontSize: 14, transition: 'all .15s',
            }}>
                {t('profile.delete_btn')}
            </button>

            {/* Inline confirmation panel */}
            {confirming && (
                <div style={{ marginTop: 20, padding: '20px', background: 'var(--danger-tint, #fff5f4)', border: '1px solid #f5c6c0', borderRadius: 12 }}>
                    <h4 style={{ fontSize: 15, fontWeight: 800, color: 'var(--danger)', margin: '0 0 8px', fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                        {t('profile.delete_confirm')}
                    </h4>
                    <p style={{ fontSize: 13, color: 'var(--ink-3)', marginBottom: 16, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                        {t('profile.delete_warn')}
                    </p>

                    <form onSubmit={deleteUser} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <input
                            ref={passwordInput}
                            style={inputSt} type="password" value={data.password}
                            onChange={e => setData('password', e.target.value)}
                            placeholder="••••••••" autoFocus
                        />
                        {errors.password && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.password}</span>}

                        <div style={{ display: 'flex', gap: 10, justifyContent: isAr ? 'flex-start' : 'flex-end' }}>
                            <button type="button" onClick={closeModal} style={{
                                padding: '9px 20px', borderRadius: 999, border: '1px solid var(--line-2)',
                                cursor: 'pointer', background: '#fff', color: 'var(--ink-2)',
                                fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
                                fontWeight: 600, fontSize: 14,
                            }}>
                                {t('common.cancel')}
                            </button>
                            <button type="submit" disabled={processing} style={{
                                padding: '9px 20px', borderRadius: 999, border: 'none',
                                cursor: processing ? 'not-allowed' : 'pointer',
                                background: 'var(--danger)', color: '#fff',
                                fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit',
                                fontWeight: 700, fontSize: 14,
                            }}>
                                {processing ? '…' : t('profile.delete_yes')}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
