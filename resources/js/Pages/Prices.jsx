import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

function Icon({ name, size = 16 }) {
    const paths = {
        plus:   <><path d="M12 5v14M5 12h14"/></>,
        x:      <><path d="M6 6l12 12M18 6 6 18"/></>,
        edit:   <><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M14 6l4 4"/></>,
        trash:  <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></>,
        check:  <><path d="M5 12.5 10 17l9-10"/></>,
        chart:  <><path d="M3 17l6-6 4 4 8-8"/><path d="M16 7h5v5"/></>,
        pin:    <><path d="M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/></>,
    };
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {paths[name] || null}
        </svg>
    );
}

const CATEGORY_STYLE = {
    'Légumes':  { bg: 'var(--green-tint)', color: 'var(--green-deep)' },
    'Fruits':   { bg: 'var(--gold-tint)',  color: '#a8841a' },
    'Céréales': { bg: 'var(--soil-tint)',  color: 'var(--soil)' },
    'Huiles':   { bg: 'var(--gold-tint)',  color: 'var(--gold)' },
    'Intrants': { bg: 'var(--sky-tint)',   color: 'var(--sky)' },
    'Plantes aromatiques': { bg: 'var(--water-tint)', color: 'var(--water)' },
};

const inputSt = {
    fontFamily: 'inherit', fontSize: 13, color: 'var(--ink)',
    background: '#fff', border: '1px solid var(--line-2)',
    borderRadius: 8, padding: '9px 12px', width: '100%',
    outline: 'none', boxSizing: 'border-box',
};

export default function Prices({ prices, userRole }) {
    const [selectedProduct, setSelectedProduct] = useState(prices.length > 0 ? prices[0] : null);
    const [showAddForm, setShowAddForm]   = useState(false);
    const [editingPrice, setEditingPrice] = useState(null);
    const { t, isAr } = useLanguage();
    const arFont = isAr ? { fontFamily: "'Cairo', sans-serif" } : {};

    const addForm  = useForm({ product_name_fr: '', product_name_ar: '', category: 'Légumes', current_price: '', unit: 'kg', region: 'National' });
    const editForm = useForm({ current_price: '' });

    const submitAdd = (e) => {
        e.preventDefault();
        addForm.post(route('prices.store'), { onSuccess: () => { setShowAddForm(false); addForm.reset(); } });
    };

    const startEdit = (price) => { setEditingPrice(price.id); editForm.setData('current_price', price.current_price); };

    const submitEdit = (e, priceId) => {
        e.preventDefault();
        editForm.patch(route('prices.update', priceId), { onSuccess: () => setEditingPrice(null) });
    };

    const deletePrice = (id) => {
        if (confirm('Supprimer ce produit de l\'index des prix ?')) router.delete(route('prices.destroy', id));
    };

    const chartData = selectedProduct ? {
        labels: (selectedProduct.histories || []).map(h =>
            new Date(h.recorded_date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })
        ),
        datasets: [{
            label: `${selectedProduct.product_name_fr} (MAD/${selectedProduct.unit})`,
            data: (selectedProduct.histories || []).map(h => h.price),
            borderColor: 'rgba(47,125,79,1)',
            backgroundColor: 'rgba(47,125,79,.08)',
            fill: true, tension: 0.4,
            pointBackgroundColor: 'rgba(47,125,79,1)',
            pointBorderColor: '#fff', pointBorderWidth: 2,
            pointRadius: 4, pointHoverRadius: 6,
        }],
    } : null;

    const chartOptions = {
        responsive: true, maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(22,35,27,.92)', padding: 12,
                titleFont: { size: 13, weight: 'bold', family: "'Plus Jakarta Sans'" },
                bodyFont: { size: 12 },
                callbacks: { label: (ctx) => `${ctx.parsed.y.toFixed(2)} MAD` },
            },
        },
        scales: {
            y: { grid: { color: 'rgba(47,125,79,.06)' }, ticks: { callback: v => v + ' MAD', font: { family: "'IBM Plex Mono'" } } },
            x: { grid: { display: false }, ticks: { font: { family: "'IBM Plex Mono'", size: 11 } } },
        },
    };

    return (
        <AuthenticatedLayout
            header={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-.02em', ...arFont }}>
                            {t('price.title')}
                        </h2>
                        <p style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2, ...arFont }}>
                            {prices.length} {t('price.sub')}
                        </p>
                    </div>
                    {userRole === 'admin' && (
                        <button onClick={() => setShowAddForm(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 18px', borderRadius: 999, border: 'none', background: 'var(--soil)', color: '#fff', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
                            <Icon name="plus" size={16} /> Ajouter Produit
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Prix du Marché" />

            {/* Add modal */}
            {showAddForm && (
                <div onClick={() => setShowAddForm(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(22,35,27,.45)', backdropFilter: 'blur(4px)', display: 'grid', placeItems: 'center', zIndex: 100 }}>
                    <div onClick={e => e.stopPropagation()} className="agri-card agri-route" style={{ width: 480, padding: 28, boxShadow: 'var(--shadow-lg)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h3 style={{ fontSize: 18, fontWeight: 800, color: 'var(--soil)' }}>Ajouter un Produit</h3>
                            <button onClick={() => setShowAddForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-3)', display: 'grid', placeItems: 'center' }}><Icon name="x" size={18} /></button>
                        </div>
                        <form onSubmit={submitAdd} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div><label style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 5 }}>Nom (FR)</label><input style={inputSt} value={addForm.data.product_name_fr} onChange={e => addForm.setData('product_name_fr', e.target.value)} /></div>
                                <div><label style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 5 }}>الاسم (AR)</label><input dir="rtl" style={inputSt} value={addForm.data.product_name_ar} onChange={e => addForm.setData('product_name_ar', e.target.value)} /></div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: 12 }}>
                                <div>
                                    <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 5 }}>Catégorie</label>
                                    <select style={inputSt} value={addForm.data.category} onChange={e => addForm.setData('category', e.target.value)}>
                                        {['Légumes','Fruits','Céréales','Huiles','Intrants','Plantes aromatiques'].map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div><label style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 5 }}>Prix (MAD)</label><input type="number" step="0.01" style={inputSt} value={addForm.data.current_price} onChange={e => addForm.setData('current_price', e.target.value)} /></div>
                                <div><label style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 5 }}>Unité</label><input style={inputSt} value={addForm.data.unit} onChange={e => addForm.setData('unit', e.target.value)} /></div>
                            </div>
                            <div><label style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)', display: 'block', marginBottom: 5 }}>Région</label><input style={inputSt} value={addForm.data.region} onChange={e => addForm.setData('region', e.target.value)} /></div>
                            <button type="submit" disabled={addForm.processing} style={{ padding: '12px', borderRadius: 10, border: 'none', background: 'var(--soil)', color: '#fff', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, cursor: 'pointer', opacity: addForm.processing ? .6 : 1 }}>
                                {addForm.processing ? 'Ajout…' : 'Ajouter au Marché'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 20 }}>

                {/* Chart */}
                <div className="agri-card" style={{ padding: 24 }}>
                    {selectedProduct && chartData ? (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                                <div>
                                    <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--ink)' }}>{selectedProduct.product_name_fr}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, fontSize: 12, color: 'var(--ink-3)' }}>
                                        <Icon name="pin" size={13} />
                                        {selectedProduct.region} · Tendance {(selectedProduct.histories || []).length} jours
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--green)', letterSpacing: '-.02em' }}>
                                        {selectedProduct.current_price}
                                    </div>
                                    <div style={{ fontSize: 12, color: 'var(--ink-3)', fontFamily: 'var(--mono)' }}>MAD / {selectedProduct.unit}</div>
                                </div>
                            </div>
                            <div style={{ height: 300 }}>
                                <Line data={chartData} options={chartOptions} />
                            </div>
                        </>
                    ) : (
                        <div style={{ height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-3)' }}>
                            <Icon name="chart" size={40} />
                            <p style={{ marginTop: 12, fontSize: 14 }}>Sélectionnez un produit pour afficher son évolution</p>
                        </div>
                    )}
                </div>

                {/* Product list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                    <p style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--ink-3)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 10 }}>
                        Index des Produits ({prices.length})
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 520, overflowY: 'auto', paddingRight: 4 }}>
                        {prices.map((p) => {
                            const catSt = CATEGORY_STYLE[p.category] || { bg: 'var(--surface-2)', color: 'var(--ink-3)' };
                            const isSelected = selectedProduct?.id === p.id;
                            return (
                                <div
                                    key={p.id}
                                    onClick={() => setSelectedProduct(p)}
                                    style={{
                                        padding: '14px 16px', borderRadius: 16, cursor: 'pointer',
                                        border: `1px solid ${isSelected ? 'var(--green-soft)' : 'var(--line)'}`,
                                        background: isSelected ? 'var(--green-wash)' : '#fff',
                                        transition: 'all .14s',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>{p.product_name_fr}</div>
                                            <div style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 2 }}>{p.region}</div>
                                        </div>
                                        <span style={{ padding: '3px 9px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: catSt.bg, color: catSt.color, flexShrink: 0, marginLeft: 8 }}>
                                            {p.category}
                                        </span>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        {editingPrice === p.id ? (
                                            <form onSubmit={e => submitEdit(e, p.id)} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }} onClick={e => e.stopPropagation()}>
                                                <input
                                                    type="number" step="0.01"
                                                    value={editForm.data.current_price}
                                                    onChange={e => editForm.setData('current_price', e.target.value)}
                                                    style={{ ...inputSt, flex: 1, padding: '6px 10px' }}
                                                    autoFocus
                                                />
                                                <button type="submit" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--green)', fontWeight: 800, fontSize: 16 }}>✓</button>
                                                <button type="button" onClick={() => setEditingPrice(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-3)', fontWeight: 800 }}>✕</button>
                                            </form>
                                        ) : (
                                            <>
                                                <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--green)', fontFamily: 'var(--mono)' }}>
                                                    {p.current_price} <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--ink-3)' }}>MAD/{p.unit}</span>
                                                </span>
                                                {userRole === 'admin' && (
                                                    <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                                                        <button onClick={() => startEdit(p)} title="Modifier" style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid var(--line-2)', background: '#fff', cursor: 'pointer', color: 'var(--soil)', display: 'grid', placeItems: 'center' }}><Icon name="edit" size={13} /></button>
                                                        <button onClick={() => deletePrice(p.id)} title="Supprimer" style={{ width: 28, height: 28, borderRadius: 7, border: '1px solid var(--danger-tint)', background: 'var(--danger-tint)', cursor: 'pointer', color: 'var(--danger)', display: 'grid', placeItems: 'center' }}><Icon name="trash" size={13} /></button>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
