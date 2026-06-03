import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useLanguage } from '@/hooks/useLanguage';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import DeleteUserForm from './Partials/DeleteUserForm';

export default function Edit({ mustVerifyEmail, status }) {
    const { t, isAr } = useLanguage();

    return (
        <AuthenticatedLayout
            header={
                <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', margin: 0, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                    {t('profile.title')}
                </h2>
            }
        >
            <Head title={t('profile.title')} />

            <div style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
                <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} />
                <UpdatePasswordForm />
                <DeleteUserForm />
            </div>
        </AuthenticatedLayout>
    );
}
