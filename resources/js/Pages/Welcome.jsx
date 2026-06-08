import { Head, Link } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';

function Icon({ name, size = 24 }) {
    const paths = {
        leaf:    <><path d="M4 20c0-9 7-15 16-15 0 9-6 15-15 15"/><path d="M5 19C9 14 13 11 17 9"/></>,
        sprout:  <><path d="M12 21v-7"/><path d="M12 14c0-3-2-5-6-5 0 3 2 5 6 5Z"/><path d="M12 12c0-3 2-5 6-5 0 3-2 5-6 5Z"/></>,
        droplet: <><path d="M12 3s6 6.2 6 10.2A6 6 0 0 1 6 13.2C6 9.2 12 3 12 3Z"/></>,
        sun:     <><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8"/></>,
        arrowR:  <><path d="M5 12h14M13 6l6 6-6 6"/></>,
        check:   <><path d="M5 12.5 10 17l9-10"/></>,
        chart:   <><path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" y="8" width="3" height="9"/><rect x="17" y="14" width="3" height="3"/></>,
    };
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            {paths[name] || null}
        </svg>
    );
}

const FEATURES = [
    {
        icon: 'sprout',
        color: 'var(--green)',
        bg: 'var(--green-tint)',
        title: 'Cultures',
        desc: 'Suivez vos cultures, gérez les rotations et planifiez vos récoltes avec précision grâce aux données agronomiques.',
    },
    {
        icon: 'droplet',
        color: 'var(--water)',
        bg: 'var(--water-tint)',
        title: 'Irrigation',
        desc: "Optimisez vos apports en eau selon les prévisions météo et les besoins réels de chaque culture.",
    },
    {
        icon: 'sun',
        color: 'var(--gold)',
        bg: 'var(--gold-tint)',
        title: 'Météo',
        desc: 'Accédez aux prévisions météo agricoles détaillées, adaptées à votre région et à votre saison.',
    },
];

const STATS = [
    { v: '500+',     l: 'Agriculteurs' },
    { v: '12',       l: 'Régions du Maroc' },
    { v: '1 200 ha', l: 'Terres gérées' },
    { v: '24/7',     l: 'Disponibilité' },
];

export default function Welcome({ canLogin, canRegister }) {
    const [visible, setVisible] = useState([false, false, false]);
    const cardRefs = useRef([]);

    useEffect(() => {
        const observers = cardRefs.current.map((el, i) => {
            if (!el) return null;
            const obs = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) {
                        setVisible(v => { const n = [...v]; n[i] = true; return n; });
                        obs.disconnect();
                    }
                },
                { threshold: 0.15 }
            );
            obs.observe(el);
            return obs;
        });
        return () => observers.forEach(o => o?.disconnect());
    }, []);

    return (
        <>
            <Head title="Agriculture Intelligente — Accueil" />
            <div style={{ minHeight: '100vh', fontFamily: 'var(--sans)', background: 'var(--bg)', color: 'var(--ink)' }}>

                {/* ── Hero ──────────────────────────────────────── */}
                <section style={{
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(120deg, var(--green-700) 0%, var(--green) 45%, #3a9e68 55%, var(--green-700) 100%)',
                    backgroundSize: '300% 100%',
                    animation: 'shimmer 8s linear infinite',
                    padding: '100px 24px 60px',
                    textAlign: 'center',
                    color: '#fff',
                    position: 'relative',
                    overflow: 'hidden',
                }}>
                    {/* Decorative blobs */}
                    <div style={{ position: 'absolute', top: -120, right: -120, width: 420, height: 420, borderRadius: '50%', background: 'rgba(255,255,255,.05)', pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', bottom: -80, left: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(255,255,255,.04)', pointerEvents: 'none' }} />

                    {/* Nav */}
                    <nav style={{
                        position: 'absolute', top: 0, left: 0, right: 0,
                        padding: '18px 36px',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        background: 'rgba(0,0,0,.1)',
                        backdropFilter: 'blur(10px)',
                        borderBottom: '1px solid rgba(255,255,255,.08)',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(255,255,255,.18)', display: 'grid', placeItems: 'center' }}>
                                <Icon name="leaf" size={18} />
                            </div>
                            <span style={{ fontWeight: 800, fontSize: 15, letterSpacing: '-.01em', color: '#fff' }}>
                                Agriculture Intelligente
                            </span>
                        </div>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                            {canLogin && (
                                <Link href={route('login')}
                                    className="agri-btn"
                                    style={{ color: 'rgba(255,255,255,.9)', borderColor: 'rgba(255,255,255,.3)', background: 'rgba(255,255,255,.1)', padding: '9px 20px', fontSize: 14 }}>
                                    Se connecter
                                </Link>
                            )}
                            {canRegister && (
                                <Link href={route('register')}
                                    className="agri-btn agri-btn-primary"
                                    style={{ background: 'rgba(255,255,255,.92)', color: 'var(--green-700)', padding: '9px 20px', fontSize: 14 }}>
                                    S'inscrire
                                </Link>
                            )}
                        </div>
                    </nav>

                    {/* Hero content */}
                    <div style={{ position: 'relative', maxWidth: 680 }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.12)', borderRadius: 999, padding: '6px 18px', marginBottom: 30, fontSize: 12, fontFamily: 'var(--mono)', letterSpacing: '.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,.85)', border: '1px solid rgba(255,255,255,.15)' }}>
                            🌱 Plateforme Agritech · Maroc
                        </div>
                        <h1 style={{ fontSize: 'clamp(36px, 6.5vw, 70px)', fontWeight: 800, lineHeight: 1.05, letterSpacing: '-.03em', marginBottom: 22, color: '#fff' }}>
                            Agriculture<br />Intelligente 🌿
                        </h1>
                        <p style={{ fontSize: 18, color: 'rgba(255,255,255,.82)', lineHeight: 1.7, maxWidth: 520, margin: '0 auto 38px' }}>
                            Gérez vos cultures, optimisez l'irrigation et consultez les données météo agricoles en temps réel pour une agriculture durable.
                        </p>
                        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
                            {canLogin && (
                                <Link href={route('login')}
                                    className="agri-btn agri-btn-primary"
                                    style={{ fontSize: 15, padding: '14px 30px', background: '#fff', color: 'var(--green-700)' }}>
                                    Se connecter <Icon name="arrowR" size={16} />
                                </Link>
                            )}
                            {canRegister && (
                                <Link href={route('register')}
                                    className="agri-btn"
                                    style={{ fontSize: 15, padding: '14px 30px', color: 'rgba(255,255,255,.92)', borderColor: 'rgba(255,255,255,.35)', background: 'rgba(255,255,255,.1)' }}>
                                    Créer un compte
                                </Link>
                            )}
                        </div>
                    </div>

                    {/* Scroll hint */}
                    <div style={{ position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,.45)', fontSize: 11, fontFamily: 'var(--mono)', letterSpacing: '.06em' }}>
                        <span>DÉCOUVRIR</span>
                        <div style={{ width: 1, height: 28, background: 'rgba(255,255,255,.3)' }} />
                    </div>
                </section>

                {/* ── Features ─────────────────────────────────── */}
                <section style={{ padding: '80px 24px', maxWidth: 1100, margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: 52 }}>
                        <h2 style={{ fontSize: 34, fontWeight: 800, color: 'var(--ink)', marginBottom: 12, letterSpacing: '-.02em' }}>
                            Fonctionnalités Clés
                        </h2>
                        <p style={{ fontSize: 16, color: 'var(--ink-3)', maxWidth: 460, margin: '0 auto', lineHeight: 1.6 }}>
                            Tout ce dont vous avez besoin pour piloter votre exploitation avec intelligence
                        </p>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>
                        {FEATURES.map((card, i) => (
                            <div
                                key={card.title}
                                ref={el => { cardRefs.current[i] = el; }}
                                className="agri-card"
                                style={{
                                    padding: '32px 28px',
                                    opacity: visible[i] ? 1 : 0,
                                    transform: visible[i] ? 'none' : 'translateY(28px)',
                                    transition: `opacity .5s ease ${i * 120}ms, transform .5s cubic-bezier(.2,.7,.2,1) ${i * 120}ms`,
                                }}
                            >
                                <div style={{
                                    width: 54, height: 54, borderRadius: 14,
                                    background: card.bg, color: card.color,
                                    display: 'grid', placeItems: 'center', marginBottom: 20,
                                }}>
                                    <Icon name={card.icon} size={26} />
                                </div>
                                <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 10, color: 'var(--ink)', letterSpacing: '-.01em' }}>
                                    {card.title}
                                </h3>
                                <p style={{ fontSize: 15, color: 'var(--ink-3)', lineHeight: 1.65, margin: 0 }}>
                                    {card.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Stats bar ─────────────────────────────────── */}
                <div style={{ background: 'var(--green-700)', padding: '44px 24px' }}>
                    <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 24, textAlign: 'center', color: '#fff' }}>
                        {STATS.map(s => (
                            <div key={s.l}>
                                <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: '-.02em', marginBottom: 6 }}>{s.v}</div>
                                <div style={{ fontSize: 12, color: 'rgba(255,255,255,.6)', fontFamily: 'var(--mono)', letterSpacing: '.05em', textTransform: 'uppercase' }}>{s.l}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── CTA band ──────────────────────────────────── */}
                <div style={{ background: 'var(--surface)', padding: '60px 24px', textAlign: 'center', borderTop: '1px solid var(--line)' }}>
                    <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12, letterSpacing: '-.02em' }}>
                        Prêt à moderniser votre exploitation ?
                    </h2>
                    <p style={{ fontSize: 16, color: 'var(--ink-3)', marginBottom: 30 }}>
                        Rejoignez des centaines d'agriculteurs marocains qui gèrent leurs terres avec intelligence.
                    </p>
                    <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
                        {canRegister && (
                            <Link href={route('register')} className="agri-btn agri-btn-primary" style={{ fontSize: 15, padding: '13px 28px' }}>
                                Commencer gratuitement
                            </Link>
                        )}
                        {canLogin && (
                            <Link href={route('login')} className="agri-btn agri-btn-outline" style={{ fontSize: 15, padding: '13px 28px' }}>
                                Se connecter
                            </Link>
                        )}
                    </div>
                </div>

                {/* ── Footer ────────────────────────────────────── */}
                <footer style={{
                    textAlign: 'center',
                    padding: '22px',
                    background: 'var(--bg-2)',
                    borderTop: '1px solid var(--line)',
                    fontSize: 13,
                    color: 'var(--ink-3)',
                    fontFamily: 'var(--mono)',
                    letterSpacing: '.04em',
                }}>
                    Agriculture Intelligente · Maroc · 2025
                </footer>
            </div>
        </>
    );
}
