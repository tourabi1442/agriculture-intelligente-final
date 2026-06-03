import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';

/* ── tiny icon helper ─────────────────────────────────────── */
function Icon({ name, size = 16 }) {
    const paths = {
        search:  <><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></>,
        users:   <><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.2A3 3 0 0 1 16 11M21 20c0-2.6-1.6-4.8-4-5.6"/></>,
        user:    <><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/></>,
        shield:  <><path d="M12 3 5 6v6c0 4 3 6.5 7 9 4-2.5 7-5 7-9V6l-7-3Z"/></>,
        sprout:  <><path d="M12 21v-7"/><path d="M12 14c0-3-2-5-6-5 0 3 2 5 6 5Z"/><path d="M12 12c0-3 2-5 6-5 0 3-2 5-6 5Z"/></>,
        trash:   <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></>,
        check:   <><path d="M5 12.5 10 17l9-10"/></>,
        x:       <><path d="M6 6l12 12M18 6 6 18"/></>,
        arrowL:  <><path d="M19 12H5M11 6l-6 6 6 6"/></>,
        arrowR:  <><path d="M5 12h14M13 6l6 6-6 6"/></>,
        filter:  <><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3Z"/></>,
        pin:     <><path d="M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></>,
        leaf:    <><path d="M4 20c0-9 7-15 16-15 0 9-6 15-15 15"/><path d="M5 19C9 14 13 11 17 9"/></>,
    };
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            {paths[name] || null}
        </svg>
    );
}

/* ── role badge ───────────────────────────────────────────── */
function RoleBadge({ role }) {
    const isAdmin = role === 'admin';
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 5,
            padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700,
            background: isAdmin ? 'var(--sky-tint, #e2eef7)' : 'var(--green-tint, #e3efe2)',
            color: isAdmin ? 'var(--sky, #2f74b5)' : 'var(--green-deep, #1f5d39)',
        }}>
            <Icon name={isAdmin ? 'shield' : 'leaf'} size={12} />
            {isAdmin ? 'Admin' : 'Agriculteur'}
        </span>
    );
}

/* ── initials avatar ──────────────────────────────────────── */
function Avatar({ name, role }) {
    const initials = name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '??';
    const isAdmin = role === 'admin';
    return (
        <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: isAdmin ? 'var(--sky-tint, #e2eef7)' : 'var(--green-tint, #e3efe2)',
            color: isAdmin ? 'var(--sky, #2f74b5)' : 'var(--green-deep, #1f5d39)',
            display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13,
        }}>
            {initials}
        </div>
    );
}

/* ── Main page ────────────────────────────────────────────── */
export default function AdminUsers({ users, filters, stats }) {
    const [search, setSearch]     = useState(filters?.search || '');
    const [roleFilter, setRoleFilter] = useState(filters?.role || '');
    const [confirmDelete, setConfirmDelete] = useState(null);
    const { t, isAr } = useLanguage();
    const arFont = isAr ? { fontFamily: "'Cairo', sans-serif" } : {};

    /* server-side search/filter */
    const applyFilters = (newSearch, newRole) => {
        router.get(route('admin.users'), {
            search: newSearch,
            role:   newRole,
        }, { preserveState: true, replace: true });
    };

    const handleSearch = (e) => {
        const v = e.target.value;
        setSearch(v);
        clearTimeout(window._searchTimer);
        window._searchTimer = setTimeout(() => applyFilters(v, roleFilter), 350);
    };

    const handleRoleFilter = (r) => {
        const next = roleFilter === r ? '' : r;
        setRoleFilter(next);
        applyFilters(search, next);
    };

    /* role update */
    const changeRole = (user, newRole) => {
        router.patch(route('admin.users.role', user.id), { role: newRole }, {
            preserveScroll: true,
        });
    };

    /* delete */
    const deleteUser = (user) => {
        router.delete(route('admin.users.destroy', user.id), {
            preserveScroll: true,
            onSuccess: () => setConfirmDelete(null),
        });
    };

    const thStyle = {
        padding: '11px 18px', fontWeight: 600, fontSize: 11.5,
        color: 'var(--ink-3, #6b7a70)', textAlign: 'left',
        fontFamily: 'var(--mono, monospace)', letterSpacing: '.04em',
        textTransform: 'uppercase', background: 'var(--surface-2, #f6f8f3)',
        borderBottom: '1px solid var(--line, #dde4d8)',
        whiteSpace: 'nowrap',
    };
    const tdStyle = {
        padding: '13px 18px', borderTop: '1px solid var(--line, #dde4d8)',
        fontSize: 14, color: 'var(--ink, #16231b)', verticalAlign: 'middle',
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-.02em', ...arFont }}>
                        {t('admin.title')}
                    </h2>
                    <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2, ...arFont }}>
                        {stats.total} {t('admin.sub_counts')} · {stats.farmers} {t('admin.sub_f')} · {stats.admins} {t('admin.sub_a')}
                    </p>
                </div>
            }
        >
            <Head title="Gestion Utilisateurs" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                {/* ── Stats row ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
                    {[
                        { icon: 'users',  label: t('admin.total_users'), value: stats.total,   tone: ['var(--green-tint)', 'var(--green-deep)'] },
                        { icon: 'leaf',   label: t('admin.farmers'),     value: stats.farmers, tone: ['var(--soil-tint, #f6ead7)', 'var(--soil, #b5762f)'] },
                        { icon: 'shield', label: t('admin.admins'),      value: stats.admins,  tone: ['var(--sky-tint)', 'var(--sky)'] },
                    ].map(({ icon, label, value, tone }) => (
                        <div key={label} className="agri-stat">
                            <div style={{ width: 42, height: 42, borderRadius: 12, background: tone[0], color: tone[1], display: 'grid', placeItems: 'center' }}>
                                <Icon name={icon} size={20} />
                            </div>
                            <div>
                                <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-.02em' }}>{value}</div>
                                <div style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2 }}>{label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Filters ── */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    {/* Search */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', border: '1px solid var(--line-2, #ccd6c5)', borderRadius: 999, padding: '9px 16px', flex: 1, minWidth: 240, maxWidth: 380 }}>
                        <Icon name="search" size={16} />
                        <input
                            type="text"
                            value={search}
                            onChange={handleSearch}
                            placeholder="Rechercher par nom, email, région…"
                            style={{ border: 'none', outline: 'none', fontFamily: 'inherit', fontSize: 14, color: 'var(--ink)', background: 'transparent', flex: 1 }}
                        />
                    </div>

                    {/* Role filter chips */}
                    <div style={{ display: 'flex', gap: 8 }}>
                        {[
                            { key: 'farmer', label: '🌱 Agriculteurs' },
                            { key: 'admin',  label: '🛡️ Admins' },
                        ].map(({ key, label }) => (
                            <button key={key} onClick={() => handleRoleFilter(key)} style={{
                                padding: '8px 16px', borderRadius: 999, fontSize: 13, fontWeight: 700,
                                cursor: 'pointer', border: '1px solid',
                                background: roleFilter === key ? 'var(--green)' : '#fff',
                                color: roleFilter === key ? '#fff' : 'var(--ink-2)',
                                borderColor: roleFilter === key ? 'var(--green)' : 'var(--line-2)',
                                transition: 'all .14s',
                            }}>
                                {label}
                            </button>
                        ))}
                        {(search || roleFilter) && (
                            <button onClick={() => { setSearch(''); setRoleFilter(''); applyFilters('', ''); }} style={{
                                padding: '8px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700,
                                cursor: 'pointer', border: '1px solid var(--line-2)', background: '#fff',
                                color: 'var(--ink-3)', display: 'flex', alignItems: 'center', gap: 5,
                            }}>
                                <Icon name="x" size={13} /> Effacer
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Table ── */}
                <div className="agri-card" style={{ overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={thStyle}>Utilisateur</th>
                                <th style={thStyle}>Rôle</th>
                                <th style={thStyle}>Région</th>
                                <th style={thStyle}>Cultures</th>
                                <th style={thStyle}>Inscrit le</th>
                                <th style={{ ...thStyle, textAlign: 'center' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} style={{ padding: '48px', textAlign: 'center', color: 'var(--ink-3)' }}>
                                        <div style={{ fontSize: 32, marginBottom: 8 }}>🔍</div>
                                        Aucun utilisateur trouvé
                                    </td>
                                </tr>
                            ) : users.data.map((u) => (
                                <tr key={u.id} style={{ transition: 'background .1s' }}
                                    onMouseOver={e => e.currentTarget.style.background = 'var(--surface-2)'}
                                    onMouseOut={e => e.currentTarget.style.background = 'transparent'}>

                                    {/* Name + email */}
                                    <td style={tdStyle}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <Avatar name={u.name} role={u.role} />
                                            <div>
                                                <div style={{ fontWeight: 700, fontSize: 14 }}>{u.name}</div>
                                                <div style={{ fontSize: 12, color: 'var(--ink-3)', fontFamily: 'var(--mono)', marginTop: 1 }}>{u.email}</div>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Role */}
                                    <td style={tdStyle}>
                                        <RoleBadge role={u.role} />
                                    </td>

                                    {/* Region */}
                                    <td style={tdStyle}>
                                        {u.region ? (
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--ink-2)' }}>
                                                <Icon name="pin" size={13} />
                                                {u.region}
                                            </span>
                                        ) : (
                                            <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>—</span>
                                        )}
                                    </td>

                                    {/* Cultures count */}
                                    <td style={tdStyle}>
                                        {u.cultures_count > 0 ? (
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, background: 'var(--green-tint)', color: 'var(--green-deep)', padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                                                <Icon name="sprout" size={12} />
                                                {u.cultures_count}
                                            </span>
                                        ) : (
                                            <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>0</span>
                                        )}
                                    </td>

                                    {/* Joined date */}
                                    <td style={{ ...tdStyle, fontFamily: 'var(--mono)', fontSize: 12.5, color: 'var(--ink-2)' }}>
                                        {new Date(u.created_at).toLocaleDateString('fr-FR', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </td>

                                    {/* Actions */}
                                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                            {/* Role toggle */}
                                            <button
                                                onClick={() => changeRole(u, u.role === 'farmer' ? 'admin' : 'farmer')}
                                                title={u.role === 'farmer' ? 'Passer admin' : 'Passer agriculteur'}
                                                style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--line-2)', background: '#fff', cursor: 'pointer', color: 'var(--ink-2)', display: 'grid', placeItems: 'center' }}
                                            >
                                                <Icon name={u.role === 'farmer' ? 'shield' : 'leaf'} size={14} />
                                            </button>

                                            {/* Delete */}
                                            <button
                                                onClick={() => setConfirmDelete(u)}
                                                title="Supprimer"
                                                style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--danger-tint, #f7e3dd)', background: 'var(--danger-tint, #f7e3dd)', cursor: 'pointer', color: 'var(--danger, #c0492f)', display: 'grid', placeItems: 'center' }}
                                            >
                                                <Icon name="trash" size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Pagination */}
                    {users.last_page > 1 && (
                        <div style={{ padding: '14px 18px', borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--surface-2)' }}>
                            <span style={{ fontSize: 13, color: 'var(--ink-3)', fontFamily: 'var(--mono)' }}>
                                Page {users.current_page} / {users.last_page} · {users.total} utilisateurs
                            </span>
                            <div style={{ display: 'flex', gap: 6 }}>
                                {users.links.map((link, i) => (
                                    <Link
                                        key={i}
                                        href={link.url || '#'}
                                        preserveScroll
                                        style={{
                                            padding: '6px 12px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                                            textDecoration: 'none', border: '1px solid',
                                            pointerEvents: link.url ? 'auto' : 'none',
                                            background: link.active ? 'var(--green)' : '#fff',
                                            color: link.active ? '#fff' : link.url ? 'var(--ink-2)' : 'var(--ink-3)',
                                            borderColor: link.active ? 'var(--green)' : 'var(--line-2)',
                                        }}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── Delete confirm modal ── */}
            {confirmDelete && (
                <div
                    onClick={() => setConfirmDelete(null)}
                    style={{ position: 'fixed', inset: 0, background: 'rgba(22,35,27,.45)', backdropFilter: 'blur(4px)', display: 'grid', placeItems: 'center', zIndex: 100 }}
                >
                    <div
                        onClick={e => e.stopPropagation()}
                        className="agri-card agri-route"
                        style={{ width: 420, padding: 28, boxShadow: 'var(--shadow-lg)' }}
                    >
                        <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--danger-tint, #f7e3dd)', color: 'var(--danger, #c0492f)', display: 'grid', placeItems: 'center', marginBottom: 16 }}>
                            <Icon name="trash" size={24} />
                        </div>
                        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 8 }}>Supprimer cet utilisateur ?</h3>
                        <p style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.55, marginBottom: 6 }}>
                            Vous êtes sur le point de supprimer <strong>{confirmDelete.name}</strong>.
                        </p>
                        <p style={{ fontSize: 13, color: 'var(--ink-3)', marginBottom: 24 }}>
                            Cette action supprimera également toutes ses cultures, irrigations et notifications. Elle est irréversible.
                        </p>
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button
                                onClick={() => deleteUser(confirmDelete)}
                                style={{ flex: 1, padding: '12px', borderRadius: 12, border: 'none', background: 'var(--danger, #c0492f)', color: '#fff', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                            >
                                Oui, supprimer
                            </button>
                            <button
                                onClick={() => setConfirmDelete(null)}
                                style={{ flex: 1, padding: '12px', borderRadius: 12, border: '1px solid var(--line-2)', background: '#fff', color: 'var(--ink)', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
