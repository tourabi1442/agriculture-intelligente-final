import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';

const CATEGORIES = [
    'Tracteurs & Engins',
    'Pompes & Irrigation',
    'Outils Manuels',
    'Outils Électriques',
    'Protection & Sécurité',
    'Mesure & Contrôle',
    'Engrais & Intrants',
    'Semences',
];

const CATEGORY_ICONS = {
    'Tracteurs & Engins':  '🚜',
    'Pompes & Irrigation': '💧',
    'Outils Manuels':      '🔨',
    'Outils Électriques':  '⚡',
    'Protection & Sécurité': '🦺',
    'Mesure & Contrôle':   '📊',
    'Engrais & Intrants':  '🌱',
    'Semences':            '🌾',
};

const CATEGORY_COLORS = {
    'Tracteurs & Engins':  { bg: 'from-green-100 to-emerald-50',  icon: 'from-green-600 to-emerald-500' },
    'Pompes & Irrigation': { bg: 'from-blue-100 to-cyan-50',      icon: 'from-blue-600 to-cyan-500' },
    'Outils Manuels':      { bg: 'from-orange-100 to-amber-50',   icon: 'from-orange-500 to-amber-500' },
    'Outils Électriques':  { bg: 'from-yellow-100 to-amber-50',   icon: 'from-yellow-500 to-amber-500' },
    'Protection & Sécurité': { bg: 'from-red-100 to-rose-50',     icon: 'from-red-500 to-rose-500' },
    'Mesure & Contrôle':   { bg: 'from-cyan-100 to-blue-50',      icon: 'from-cyan-500 to-blue-500' },
    'Engrais & Intrants':  { bg: 'from-lime-100 to-green-50',     icon: 'from-lime-600 to-green-500' },
    'Semences':            { bg: 'from-amber-100 to-yellow-50',   icon: 'from-amber-600 to-yellow-500' },
};

const UNITS = ['Jour', 'Semaine', 'Mois', 'Sac', 'Unité'];

export default function ToolsIndex({ tools = [], userRole = 'farmer' }) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [filter, setFilter] = useState('Tous');
    const [selectedTool, setSelectedTool] = useState(null);
    const { t, isAr } = useLanguage();
    const arFont = isAr ? { fontFamily: "'Cairo', sans-serif" } : {};

    const { data, setData, post, processing, errors, reset } = useForm({
        name_fr: '',
        name_ar: '',
        description_fr: '',
        description_ar: '',
        category: CATEGORIES[0],
        price: '',
        unit: 'Jour',
        is_available: true,
        image_url: '',
        specifications_fr: '',
    });

    const submitAdd = (e) => {
        e.preventDefault();
        post(route('tools.store'), {
            onSuccess: () => { setShowAddForm(false); reset(); },
        });
    };

    const borrowTool = (id) => {
        if (confirm('Confirmer la demande d\'emprunt de cet équipement ?')) {
            router.post(route('tools.borrow', id));
        }
    };

    const deleteTool = (id) => {
        if (confirm('Retirer cet équipement du catalogue ?')) {
            router.delete(route('tools.destroy', id));
        }
    };

    const allCategories = ['Tous', ...CATEGORIES];
    const filtered = filter === 'Tous' ? tools : tools.filter(t => t.category === filter);

    const availableCount = tools.filter(t => t.is_available).length;
    const avgPrice = tools.length > 0
        ? (tools.reduce((acc, t) => acc + parseFloat(t.price || 0), 0) / tools.length).toFixed(0)
        : '0';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-3xl font-black text-emerald-900" style={arFont}>
                            🌿 {t('tool.title')}
                        </h2>
                        <p className="text-sm text-slate-600 mt-1" style={arFont}>
                            {t('tool.sub')}
                        </p>
                    </div>
                    {userRole === 'admin' && (
                        <button
                            onClick={() => setShowAddForm(true)}
                            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-bold rounded-xl shadow-lg hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 hover:shadow-xl"
                        >
                            {t('tool.add')}
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Équipements & Intrants" />

            {/* Admin Add Modal */}
            {showAddForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowAddForm(false)}>
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl p-8 border border-slate-200 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setShowAddForm(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-6">➕ Ajouter au Catalogue</h3>
                        <form onSubmit={submitAdd} className="space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Nom (Français)</label>
                                    <input type="text" value={data.name_fr} onChange={e => setData('name_fr', e.target.value)} placeholder="Ex: Tracteur John Deere 75CV" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                    {errors.name_fr && <p className="text-red-500 text-xs mt-1">{errors.name_fr}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">الاسم (عربي)</label>
                                    <input type="text" dir="rtl" value={data.name_ar} onChange={e => setData('name_ar', e.target.value)} placeholder="مثال: جرار زراعي" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Description (FR)</label>
                                    <textarea value={data.description_fr} onChange={e => setData('description_fr', e.target.value)} rows={3} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white resize-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">الوصف (AR)</label>
                                    <textarea dir="rtl" value={data.description_ar} onChange={e => setData('description_ar', e.target.value)} rows={3} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white resize-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Spécifications techniques</label>
                                    <textarea value={data.specifications_fr} onChange={e => setData('specifications_fr', e.target.value)} rows={2} placeholder="Puissance, dimensions, poids..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white resize-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">URL Image (Unsplash, ...)</label>
                                    <input type="url" value={data.image_url} onChange={e => setData('image_url', e.target.value)} placeholder="https://images.unsplash.com/..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Catégorie</label>
                                    <select value={data.category} onChange={e => setData('category', e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                                        {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Prix (MAD)</label>
                                    <input type="number" step="0.01" value={data.price} onChange={e => setData('price', e.target.value)} placeholder="0.00" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Unité</label>
                                    <select value={data.unit} onChange={e => setData('unit', e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                                        {UNITS.map(u => <option key={u}>{u}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800">
                                <input type="checkbox" id="is_available" checked={data.is_available} onChange={e => setData('is_available', e.target.checked)} className="rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500" />
                                <label htmlFor="is_available" className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">✓ Disponible immédiatement</label>
                            </div>

                            <button type="submit" disabled={processing} className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-xl disabled:opacity-50 hover:from-emerald-700 hover:to-teal-700 transition-all duration-200">
                                {processing ? '⏳ Ajout en cours...' : '➕ Ajouter au Catalogue'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Total Articles</p>
                    <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{tools.length}</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Disponibles</p>
                    <p className="text-2xl font-black text-green-600 dark:text-green-400 mt-1">{availableCount}</p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Catégories</p>
                    <p className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{CATEGORIES.length}</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Prix Moyen</p>
                    <p className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">{avgPrice} MAD</p>
                </div>
            </div>

            {/* Category Filter */}
            <div className="mb-8">
                <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300 mb-3">Filtrer par catégorie :</h3>
                <div className="flex flex-wrap gap-2">
                    {allCategories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setFilter(cat)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap shadow-sm ${
                                filter === cat
                                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/30'
                                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-800'
                            }`}
                        >
                            {cat !== 'Tous' && <span className="mr-1.5">{CATEGORY_ICONS[cat]}</span>}
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
                <div className="text-center py-32 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 rounded-3xl border border-slate-200 dark:border-slate-800">
                    <div className="text-8xl mb-4">🔍</div>
                    <h3 className="text-2xl font-bold text-slate-600 dark:text-slate-400">Aucun article trouvé</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">Essayez une autre catégorie ou ajoutez un article</p>
                </div>
            ) : (
                <div>
                    <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-4">
                        📊 <span className="text-emerald-600 dark:text-emerald-400 font-black">{filtered.length}</span> article(s) affiché(s)
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map((t) => (
                            <div
                                key={t.id}
                                className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden hover:border-emerald-300 dark:hover:border-emerald-700 cursor-pointer"
                                onClick={() => setSelectedTool(t)}
                            >
                                {/* Image */}
                                <div className={`h-44 bg-gradient-to-br ${CATEGORY_COLORS[t.category]?.bg || 'from-slate-100 to-slate-50'} flex items-center justify-center relative overflow-hidden`}>
                                    <span className="text-7xl select-none group-hover:scale-125 transition-transform duration-300">
                                        {CATEGORY_ICONS[t.category] || '🔧'}
                                    </span>
                                    <img
                                        src={t.image_url && t.image_url.trim() !== '' ? t.image_url : '/images/placeholder.svg'}
                                        alt={t.name_fr}
                                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        onError={(e) => { e.currentTarget.src = '/images/placeholder.svg'; e.currentTarget.onerror = null; }}
                                    />
                                    <div className="absolute top-3 right-3">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold shadow-md backdrop-blur-sm ${
                                            t.is_available ? 'bg-emerald-500/90 text-white' : 'bg-rose-500/90 text-white'
                                        }`}>
                                            {t.is_available ? '✓ Disponible' : '✕ Indisponible'}
                                        </span>
                                    </div>
                                    <div className="absolute top-3 left-3">
                                        <span className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm text-[11px] font-bold text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-full border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
                                            {CATEGORY_ICONS[t.category]} {t.category}
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-5">
                                    <h3 className="font-black text-slate-900 dark:text-white text-lg leading-tight line-clamp-2">{t.name_fr}</h3>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-semibold" dir="rtl">{t.name_ar}</p>
                                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed line-clamp-2 min-h-[2rem]">
                                        {t.description_fr || '📝 Aucune description'}
                                    </p>
                                    {t.specifications_fr && (
                                        <p className="text-xs text-slate-500 dark:text-slate-500 mt-2 italic border-t border-slate-100 dark:border-slate-800 pt-2 line-clamp-1">
                                            ⚙️ {t.specifications_fr}
                                        </p>
                                    )}

                                    <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                                        <div>
                                            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                                {parseFloat(t.price || 0).toFixed(0)}
                                            </span>
                                            <span className="text-xs text-slate-400 dark:text-slate-500 ml-1 font-semibold">
                                                MAD / {t.unit}
                                            </span>
                                        </div>
                                        <div className="flex gap-2">
                                            {userRole === 'farmer' && t.is_available && (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); borrowTool(t.id); }}
                                                    className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 shadow-md hover:shadow-lg"
                                                >
                                                    📦 Emprunter
                                                </button>
                                            )}
                                            {userRole === 'admin' && (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); deleteTool(t.id); }}
                                                    className="px-3 py-2 bg-rose-100 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 text-xs font-bold rounded-lg hover:bg-rose-200 dark:hover:bg-rose-950/50 transition-colors"
                                                >
                                                    🗑️ Retirer
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Details Modal */}
            {selectedTool && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setSelectedTool(null)}>
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <div className={`h-56 bg-gradient-to-br ${CATEGORY_COLORS[selectedTool.category]?.bg || 'from-slate-100 to-slate-50'} flex items-center justify-center relative overflow-hidden`}>
                            <span className="text-8xl">{CATEGORY_ICONS[selectedTool.category] || '🔧'}</span>
                            <img
                                src={selectedTool.image_url && selectedTool.image_url.trim() !== '' ? selectedTool.image_url : '/images/placeholder.svg'}
                                alt={selectedTool.name_fr}
                                className="absolute inset-0 w-full h-full object-cover"
                                onError={(e) => { e.currentTarget.src = '/images/placeholder.svg'; e.currentTarget.onerror = null; }}
                            />
                            <button onClick={() => setSelectedTool(null)} className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm rounded-full p-2 hover:bg-white/90">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                            <div className="absolute bottom-4 left-4">
                                <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm shadow-md ${selectedTool.is_available ? 'bg-emerald-500/90 text-white' : 'bg-rose-500/90 text-white'}`}>
                                    {selectedTool.is_available ? '✓ Disponible' : '✕ Indisponible'}
                                </span>
                            </div>
                        </div>

                        <div className="p-8">
                            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-1">{selectedTool.name_fr}</h2>
                            <p className="text-sm text-slate-400 dark:text-slate-500 font-semibold mb-6" dir="rtl">{selectedTool.name_ar}</p>

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800">
                                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300">💰 Prix</p>
                                    <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                                        {parseFloat(selectedTool.price || 0).toFixed(0)} MAD
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">par {selectedTool.unit}</p>
                                </div>
                                <div className={`bg-gradient-to-br ${CATEGORY_COLORS[selectedTool.category]?.bg || 'from-slate-100 to-slate-50'} p-4 rounded-xl border border-slate-200 dark:border-slate-700`}>
                                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300">📦 Catégorie</p>
                                    <p className="text-lg font-black mt-1">{CATEGORY_ICONS[selectedTool.category]} {selectedTool.category}</p>
                                </div>
                            </div>

                            <div className="mb-6">
                                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">📝 Description</h3>
                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{selectedTool.description_fr || 'Aucune description disponible.'}</p>
                            </div>

                            {selectedTool.description_ar && (
                                <div className="mb-6" dir="rtl">
                                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">📝 الوصف</h3>
                                    <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{selectedTool.description_ar}</p>
                                </div>
                            )}

                            {selectedTool.specifications_fr && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">⚙️ Spécifications Techniques</h3>
                                    <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                                        {selectedTool.specifications_fr}
                                    </p>
                                </div>
                            )}

                            <div className="flex gap-3">
                                {userRole === 'farmer' && selectedTool.is_available && (
                                    <button
                                        onClick={() => { borrowTool(selectedTool.id); setSelectedTool(null); }}
                                        className="flex-1 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-200"
                                    >
                                        📦 Demander l'emprunt
                                    </button>
                                )}
                                <button
                                    onClick={() => setSelectedTool(null)}
                                    className="flex-1 py-3 bg-gradient-to-r from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:from-slate-300 hover:to-slate-200 transition-all duration-200"
                                >
                                    ✕ Fermer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
