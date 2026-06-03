import { Link, usePage } from '@inertiajs/react';
import { useLanguage } from '@/hooks/useLanguage';

/* ── SVG icon set ─────────────────────────────────────────── */
const PATHS = {
    grid:    <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    sprout:  <><path d="M12 21v-7"/><path d="M12 14c0-3-2-5-6-5 0 3 2 5 6 5Z"/><path d="M12 12c0-3 2-5 6-5 0 3-2 5-6 5Z"/></>,
    droplet: <><path d="M12 3s6 6.2 6 10.2A6 6 0 0 1 6 13.2C6 9.2 12 3 12 3Z"/></>,
    tractor: <><circle cx="7" cy="17" r="3"/><circle cx="18" cy="18" r="2"/><path d="M10 17h5M4 17V9h6l2 4h3V9"/><path d="M13 9V7h5"/></>,
    chart:   <><path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="14" width="3" height="3"/></>,
    leaf:    <><path d="M4 20c0-9 7-15 16-15 0 9-6 15-15 15"/><path d="M5 19C9 14 13 11 17 9"/></>,
    bell:    <><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 20a2 2 0 0 0 4 0"/></>,
    logout:  <><path d="M14 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2"/><path d="M10 12h11M18 9l3 3-3 3"/></>,
    users:   <><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2A3 3 0 0 1 16 11M21 20c0-2.6-1.6-4.8-4-5.6"/></>,
    profile: <><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/></>,
    sun:     <><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></>,
    globe:   <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 2.5 15 0 18M12 3c-2.5 2.5-2.5 15 0 18"/></>,
};

function NavIcon({ name, size = 18 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            {PATHS[name] || null}
        </svg>
    );
}

/* ── Nav items (use translation keys) ────────────────────── */
const NAV_FARMER = [
    { href: 'dashboard',         labelKey: 'nav.dashboard',  icon: 'grid',    match: 'dashboard' },
    { href: 'cultures.index',    labelKey: 'nav.cultures',   icon: 'sprout',  match: 'cultures.*' },
    { href: 'irrigations.index', labelKey: 'nav.irrigation', icon: 'droplet', match: 'irrigations.*' },
    { href: 'meteo.index',       labelKey: 'nav.meteo',      icon: 'sun',     match: 'meteo.*' },
    { href: 'tools.index',       labelKey: 'nav.tools',      icon: 'tractor', match: 'tools.*' },
    { href: 'prices.index',      labelKey: 'nav.prices',     icon: 'chart',   match: 'prices.*' },
];

const NAV_ADMIN = [
    { href: 'dashboard',         labelKey: 'nav.dashboard',  icon: 'grid',    match: 'dashboard' },
    { href: 'admin.users',       labelKey: 'nav.users',      icon: 'users',   match: 'admin.users*' },
    { href: 'meteo.index',       labelKey: 'nav.meteo',      icon: 'sun',     match: 'meteo.*' },
    { href: 'tools.index',       labelKey: 'nav.catalogue',  icon: 'tractor', match: 'tools.*' },
    { href: 'prices.index',      labelKey: 'nav.prices',     icon: 'chart',   match: 'prices.*' },
    { href: 'profile.edit',      labelKey: 'nav.profile',    icon: 'profile', match: 'profile.*' },
];

/* ── Language toggle component ───────────────────────────── */
function LangToggle({ lang, setLang, light = true }) {
    return (
        <div style={{
            display: 'flex', background: light ? 'rgba(255,255,255,.12)' : 'var(--surface-2)',
            border: `1px solid ${light ? 'rgba(255,255,255,.2)' : 'var(--line-2)'}`,
            borderRadius: 999, padding: 3, gap: 2,
        }}>
            {[['fr', 'FR'], ['ar', 'ع']].map(([key, lbl]) => (
                <button key={key} onClick={() => setLang(key)} style={{
                    border: 'none', cursor: 'pointer', borderRadius: 999,
                    padding: '5px 12px',
                    fontFamily: key === 'ar' ? "'Cairo', var(--sans)" : 'var(--mono)',
                    fontWeight: 700, fontSize: 13,
                    background: lang === key
                        ? (light ? '#fff' : 'var(--green)')
                        : 'transparent',
                    color: lang === key
                        ? (light ? 'var(--green-700)' : '#fff')
                        : (light ? 'rgba(255,255,255,.75)' : 'var(--ink-2)'),
                    transition: 'all .15s',
                }}>
                    {lbl}
                </button>
            ))}
        </div>
    );
}

/* ── Layout ───────────────────────────────────────────────── */
export default function AuthenticatedLayout({ header, children }) {
    const { auth, flash } = usePage().props;
    const user = auth?.user;
    const isAdmin = user?.role === 'admin';
    const navItems = isAdmin ? NAV_ADMIN : NAV_FARMER;
    const { t, lang, setLang, dir, isAr } = useLanguage();

    const initials = user?.name
        ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
        : '??';

    const isActive = (match) => { try { return route().current(match); } catch { return false; } };
    const sidebarBg = isAdmin ? 'var(--green-700, #19492d)' : 'var(--ink, #16231b)';

    return (
        <div className="agri-shell" dir={dir}>

            {/* ─── Sidebar ───────────────────────────────── */}
            <aside className="agri-sidebar" style={{ background: sidebarBg, color: 'rgba(255,255,255,.85)' }}>

                {/* Logo */}
                <div style={{ padding: '22px 18px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--green)', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                            <NavIcon name="leaf" size={20} />
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#fff', letterSpacing: '-.02em', lineHeight: 1.1, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                                {t('login.app_name')}
                            </div>
                            <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'rgba(255,255,255,.5)', letterSpacing: '.04em', marginTop: 2 }}>
                                {t('login.morocco')}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Admin badge */}
                {isAdmin && (
                    <div style={{ margin: '0 14px 12px', padding: '6px 12px', background: 'rgba(181,118,47,.22)', border: '1px solid rgba(181,118,47,.4)', borderRadius: 8, fontSize: 11, fontWeight: 700, fontFamily: 'var(--mono)', color: '#f0c690', letterSpacing: '.04em', textTransform: 'uppercase', textAlign: 'center' }}>
                        {t('role.admin_badge')}
                    </div>
                )}

                <div style={{ height: 1, background: 'rgba(255,255,255,.08)', margin: '0 14px 8px' }} />

                {/* Nav */}
                <nav style={{ padding: '4px 10px', flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
                    {navItems.map(({ href, labelKey, icon, match }) => {
                        const active = isActive(match);
                        return (
                            <Link
                                key={href}
                                href={route(href)}
                                className={`agri-sidebar-nav-link${active ? ' active' : ''}`}
                                style={{ fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}
                            >
                                <NavIcon name={icon} size={18} />
                                <span>{t(labelKey)}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Language toggle */}
                <div style={{ padding: '10px 14px 6px', borderTop: '1px solid rgba(255,255,255,.09)' }}>
                    <p style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'rgba(255,255,255,.4)', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 8, textAlign: 'center' }}>
                        <NavIcon name="globe" size={11} /> LANGUE / اللغة
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <LangToggle lang={lang} setLang={setLang} light={true} />
                    </div>
                </div>

                {/* User card */}
                <div style={{ padding: '8px 12px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,.06)' }}>
                        <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--green-soft)', color: 'var(--green-700)', display: 'grid', placeItems: 'center', fontWeight: 800, flexShrink: 0, fontSize: 12 }}>
                            {initials}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {user?.name}
                            </div>
                            <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.5)', marginTop: 1, fontFamily: isAr ? "'Cairo', sans-serif" : 'inherit' }}>
                                {isAdmin ? t('role.admin') : `${t('role.farmer')} · ${user?.region || ''}`}
                            </div>
                        </div>
                        <Link
                            href={route('logout')} method="post" as="button"
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,.55)', padding: '4px', display: 'flex', alignItems: 'center', flexShrink: 0 }}
                            title={t('auth.logout')}
                        >
                            <NavIcon name="logout" size={16} />
                        </Link>
                    </div>
                </div>
            </aside>

            {/* ─── Main area ─────────────────────────────── */}
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>

                {/* Sticky top bar */}
                <header style={{
                    position: 'sticky', top: 0, zIndex: 30,
                    background: 'rgba(238,242,234,.92)', backdropFilter: 'blur(12px)',
                    borderBottom: '1px solid var(--line)',
                    padding: '12px 28px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
                }}>
                    <div style={{ flex: 1, minWidth: 0 }}>{header}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <Link
                            href={route('profile.edit')}
                            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px 6px 8px', borderRadius: 999, background: 'var(--surface)', border: '1px solid var(--line-2)', textDecoration: 'none', color: 'var(--ink-2)' }}
                        >
                            <div style={{ width: 26, height: 26, borderRadius: 7, background: 'var(--green-tint)', color: 'var(--green-deep)', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 11, flexShrink: 0 }}>
                                {initials}
                            </div>
                            <span style={{ fontSize: 13, fontWeight: 600, maxWidth: 120, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                                {user?.name?.split(' ')[0]}
                            </span>
                        </Link>
                    </div>
                </header>

                {/* Page content */}
                <main style={{ padding: '28px', flex: 1 }} className="agri-route">
                    {flash?.success && (
                        <div style={{ marginBottom: 20, padding: '12px 18px', background: 'var(--green-tint)', border: '1px solid var(--green-soft)', borderRadius: 12, color: 'var(--green-deep)', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 10 17l9-10"/></svg>
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div style={{ marginBottom: 20, padding: '12px 18px', background: 'var(--danger-tint)', border: '1px solid #e8b4a5', borderRadius: 12, color: 'var(--danger)', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
                            {flash.error}
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
