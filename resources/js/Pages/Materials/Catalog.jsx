import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Catalog({ materials, userRole }) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [filter, setFilter] = useState('Tous');
    const [selectedMaterial, setSelectedMaterial] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        name_fr: '', name_ar: '', description_fr: '', description_ar: '',
        category: 'Tracteurs', price: '', unit: 'Jour', is_available: true,
        image_url: '', specifications_fr: '', specifications_ar: '',
    });

    const submitAdd = (e) => {
        e.preventDefault();
        post(route('materials.store'), {
            onSuccess: () => { setShowAddForm(false); reset(); },
        });
    };

    const rentMaterial = (id) => {
        if (confirm('Confirmer la demande de réservation de ce matériel ?')) {
            router.post(route('materials.rent', id));
        }
    };

    const deleteMaterial = (id) => {
        if (confirm('Retirer ce matériel du catalogue ?')) {
            router.delete(route('materials.destroy', id));
        }
    };

    const categories = ['Tous', 'Tracteurs', "Pompes d'eau", 'Engrais', 'Outils', 'Équipements', 'Semences'];
    const filtered = filter === 'Tous' ? materials : materials.filter(m => m.category === filter);

    const categoryIcons = {
        'Tracteurs': '🚜',
        "Pompes d'eau": '💧',
        'Engrais': '🧬',
        'Outils': '⚙️',
        'Équipements': '🏗️',
        'Semences': '🌾',
    };

    const categoryColors = {
        'Tracteurs': { bg: 'from-yellow-100 to-amber-50', icon: 'from-yellow-500 to-amber-500' },
        "Pompes d'eau": { bg: 'from-blue-100 to-cyan-50', icon: 'from-blue-500 to-cyan-500' },
        'Engrais': { bg: 'from-green-100 to-emerald-50', icon: 'from-green-500 to-emerald-500' },
        'Outils': { bg: 'from-slate-100 to-gray-50', icon: 'from-slate-500 to-gray-500' },
        'Équipements': { bg: 'from-purple-100 to-indigo-50', icon: 'from-purple-500 to-indigo-500' },
        'Semences': { bg: 'from-lime-100 to-green-50', icon: 'from-lime-500 to-green-500' },
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-3xl font-black text-emerald-900 dark:text-emerald-300">
                            🛠️ Catalogue Matériel Agricole Professionnel
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                            Accédez à une large gamme de matériel agricole de qualité
                        </p>
                    </div>
                    {userRole === 'admin' && (
                        <button
                            onClick={() => setShowAddForm(true)}
                            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-bold rounded-xl shadow-lg hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 hover:shadow-xl"
                        >
                            + Ajouter Matériel
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Catalogue Matériel" />

            {/* Admin Add Form Modal */}
            {showAddForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setShowAddForm(false)}>
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl p-8 border border-slate-200 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        <button onClick={() => setShowAddForm(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-6">➕ Ajouter Matériel au Catalogue</h3>
                        <form onSubmit={submitAdd} className="space-y-5">
                            {/* Names */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Nom (Français)</label>
                                    <input type="text" value={data.name_fr} onChange={e => setData('name_fr', e.target.value)} placeholder="Ex: Tracteur John Deere" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                    {errors.name_fr && <p className="text-red-500 text-xs mt-1">{errors.name_fr}</p>}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">الاسم (عربي)</label>
                                    <input type="text" dir="rtl" value={data.name_ar} onChange={e => setData('name_ar', e.target.value)} placeholder="مثال: جرار" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                            </div>

                            {/* Descriptions */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Description (FR)</label>
                                    <textarea value={data.description_fr} onChange={e => setData('description_fr', e.target.value)} rows={3} placeholder="Décrivez le matériel en détails..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white resize-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">الوصف (AR)</label>
                                    <textarea dir="rtl" value={data.description_ar} onChange={e => setData('description_ar', e.target.value)} rows={3} placeholder="وصف مفصل للمادة" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white resize-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                            </div>

                            {/* Specifications */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Spécifications (FR)</label>
                                    <textarea value={data.specifications_fr} onChange={e => setData('specifications_fr', e.target.value)} rows={2} placeholder="Puissance, dimensions, capacité..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white resize-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">لينك الصورة (Image URL)</label>
                                    <input type="url" value={data.image_url} onChange={e => setData('image_url', e.target.value)} placeholder="https://..." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                            </div>

                            {/* Price & Category */}
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Catégorie</label>
                                    <select value={data.category} onChange={e => setData('category', e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                                        <option>Tracteurs</option><option>Pompes d'eau</option><option>Engrais</option><option>Outils</option><option>Équipements</option><option>Semences</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Prix (MAD)</label>
                                    <input type="number" step="0.01" value={data.price} onChange={e => setData('price', e.target.value)} placeholder="0.00" className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">Unité</label>
                                    <select value={data.unit} onChange={e => setData('unit', e.target.value)} className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                                        <option>Jour</option><option>Semaine</option><option>Mois</option><option>Kg</option><option>Litre</option><option>Unité</option>
                                    </select>
                                </div>
                            </div>

                            {/* Availability */}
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

            {/* Stats Section */}
            <div className="grid grid-cols-4 gap-4 mb-8">
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Total Matériels</p>
                    <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{materials.length}</p>
                </div>
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Disponibles</p>
                    <p className="text-2xl font-black text-yellow-600 dark:text-yellow-400 mt-1">{materials.filter(m => m.is_available).length}</p>
                </div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Catégories</p>
                    <p className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{categories.length - 1}</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-4">
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Prix Moyen</p>
                    <p className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">
                        {materials.length > 0 
                            ? (materials.reduce((acc, m) => acc + parseFloat(m.price || 0), 0) / materials.length).toFixed(0) 
                            : '0'} MAD
                    </p>
                </div>
            </div>

            {/* Category Filter */}
            <div className="mb-8">
                <h3 className="text-sm font-bold text-slate-600 dark:text-slate-300 mb-3">Filtrer par catégorie:</h3>
                <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setFilter(cat)}
                            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap shadow-sm ${
                                filter === cat
                                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/30'
                                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-800'
                            }`}
                        >
                            {cat !== 'Tous' && <span className="mr-2">{categoryIcons[cat]}</span>}
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Category Filter */}
            <div className="flex space-x-2 mb-8 overflow-x-auto pb-2">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setFilter(cat)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap ${
                            filter === cat
                                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-800'
                        }`}
                    >
                        {cat !== 'Tous' && <span className="mr-1">{categoryIcons[cat]}</span>}
                        {cat}
                    </button>
                ))}
            </div>

            {/* Materials Grid */}
            {filtered.length === 0 ? (
                <div className="text-center py-32 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 rounded-3xl border border-slate-200 dark:border-slate-800">
                    <div className="text-8xl mb-4">🔍</div>
                    <h3 className="text-2xl font-bold text-slate-600 dark:text-slate-400">Aucun matériel trouvé</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">Essayez une autre catégorie ou ajoutez du nouveau matériel</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Results Count */}
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                            📊 Affichage <span className="text-emerald-600 dark:text-emerald-400 font-black">{filtered.length}</span> matériel(s)
                        </p>
                    </div>

                    {/* Grid Layout */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map((m) => (
                            <div
                                key={m.id}
                                className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden hover:border-emerald-300 dark:hover:border-emerald-700 cursor-pointer"
                                onClick={() => setSelectedMaterial(m)}
                            >
                                {/* Image Header with Gradient */}
                                <div className={`h-40 bg-gradient-to-br ${categoryColors[m.category]?.bg || 'from-slate-100 to-slate-50'} dark:from-slate-800 dark:to-slate-900 flex items-center justify-center relative overflow-hidden`}>
                                    <span className="text-7xl select-none group-hover:scale-125 transition-transform duration-300 drop-shadow-sm">
                                        {categoryIcons[m.category] || '📦'}
                                    </span>
                                    <img
                                        src={m.image_url && m.image_url.trim() !== '' ? m.image_url : '/images/placeholder.svg'}
                                        alt={m.name_fr}
                                        className="absolute inset-0 w-full h-full object-cover"
                                        onError={(e) => { e.currentTarget.src = '/images/placeholder.svg'; e.currentTarget.onerror = null; }}
                                    />

                                    {/* Availability Badge */}
                                    <div className="absolute top-3 right-3">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold shadow-md backdrop-blur-sm ${
                                            m.is_available
                                                ? 'bg-emerald-500/90 text-white'
                                                : 'bg-rose-500/90 text-white'
                                        }`}>
                                            {m.is_available ? '✓ Disponible' : '✕ Indisponible'}
                                        </span>
                                    </div>

                                    {/* Category Badge */}
                                    <div className="absolute top-3 left-3">
                                        <span className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm text-[11px] font-bold text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-full border border-slate-200/50 dark:border-slate-700/50 shadow-sm">
                                            {categoryIcons[m.category]} {m.category}
                                        </span>
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="p-5">
                                    <h3 className="font-black text-slate-900 dark:text-white text-lg leading-tight line-clamp-2">
                                        {m.name_fr}
                                    </h3>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-semibold" dir="rtl">
                                        {m.name_ar}
                                    </p>

                                    {/* Description */}
                                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed line-clamp-2 min-h-[2rem]">
                                        {m.description_fr || '📝 Aucune description disponible'}
                                    </p>

                                    {/* Specifications if available */}
                                    {m.specifications_fr && (
                                        <p className="text-xs text-slate-500 dark:text-slate-500 mt-2 italic border-t border-slate-100 dark:border-slate-800 pt-2">
                                            ⚙️ {m.specifications_fr}
                                        </p>
                                    )}

                                    {/* Price Section */}
                                    <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                                        <div>
                                            <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                                {parseFloat(m.price || 0).toFixed(0)}
                                            </span>
                                            <span className="text-xs text-slate-400 dark:text-slate-500 ml-1 font-semibold">
                                                MAD / {m.unit}
                                            </span>
                                        </div>

                                        {/* Action Button */}
                                        <div className="flex gap-2">
                                            {userRole === 'farmer' && m.is_available && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        rentMaterial(m.id);
                                                    }}
                                                    className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-all duration-200 shadow-md hover:shadow-lg"
                                                >
                                                    🛒 Réserver
                                                </button>
                                            )}
                                            {userRole === 'admin' && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        deleteMaterial(m.id);
                                                    }}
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
            {selectedMaterial && (
                <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setSelectedMaterial(null)}>
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        {/* Header Image */}
                        <div className={`h-48 bg-gradient-to-br ${categoryColors[selectedMaterial.category]?.bg || 'from-slate-100 to-slate-50'} flex items-center justify-center relative overflow-hidden`}>
                            <span className="text-8xl">{categoryIcons[selectedMaterial.category] || '📦'}</span>
                            <img
                                src={selectedMaterial.image_url && selectedMaterial.image_url.trim() !== '' ? selectedMaterial.image_url : '/images/placeholder.svg'}
                                alt={selectedMaterial.name_fr}
                                className="absolute inset-0 w-full h-full object-cover"
                                onError={(e) => { e.currentTarget.src = '/images/placeholder.svg'; e.currentTarget.onerror = null; }}
                            />
                            <button onClick={() => setSelectedMaterial(null)} className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm rounded-full p-2 hover:bg-white/90">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-8">
                            <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2">
                                {selectedMaterial.name_fr}
                            </h2>
                            <p className="text-sm text-slate-400 dark:text-slate-500 font-semibold" dir="rtl">
                                {selectedMaterial.name_ar}
                            </p>

                            {/* Grid Info */}
                            <div className="grid grid-cols-2 gap-4 mt-6 mb-6">
                                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800">
                                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300">💰 Prix</p>
                                    <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                                        {parseFloat(selectedMaterial.price || 0).toFixed(0)} MAD
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">par {selectedMaterial.unit}</p>
                                </div>
                                <div className={`bg-gradient-to-br ${categoryColors[selectedMaterial.category]?.bg || 'from-slate-100 to-slate-50'} p-4 rounded-xl border border-slate-200 dark:border-slate-700`}>
                                    <p className="text-xs font-bold text-slate-600 dark:text-slate-300">📦 Catégorie</p>
                                    <p className="text-lg font-black mt-1">
                                        {categoryIcons[selectedMaterial.category]} {selectedMaterial.category}
                                    </p>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="mb-6">
                                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">📝 Description</h3>
                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                                    {selectedMaterial.description_fr || 'Aucune description'}
                                </p>
                            </div>

                            {/* Specifications */}
                            {selectedMaterial.specifications_fr && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">⚙️ Spécifications Techniques</h3>
                                    <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">
                                        {selectedMaterial.specifications_fr}
                                    </p>
                                </div>
                            )}

                            {/* Close Button */}
                            <button
                                onClick={() => setSelectedMaterial(null)}
                                className="w-full py-3 bg-gradient-to-r from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:from-slate-300 hover:to-slate-200 transition-all duration-200"
                            >
                                ✕ Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
