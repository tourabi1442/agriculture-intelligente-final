import { useState, useEffect, useCallback } from 'react';

const LS_KEY = 'agri_lang';

/* ── Full FR / AR dictionary ──────────────────────────────── */
const DICT = {
  // ── Navigation ────────────────────────────────────────────
  'nav.dashboard':       { fr: 'Tableau de Bord',       ar: 'لوحة التحكم' },
  'nav.cultures':        { fr: 'Mes Cultures',           ar: 'محاصيلي' },
  'nav.irrigation':      { fr: 'Smart Irrigation',       ar: 'الري الذكي' },
  'nav.meteo':           { fr: 'Météo Agricole',         ar: 'الطقس الزراعي' },
  'nav.tools':           { fr: 'Équipements',            ar: 'المعدات' },
  'nav.prices':          { fr: 'Prix du Marché',         ar: 'أسعار السوق' },
  'nav.users':           { fr: 'Utilisateurs',           ar: 'المستخدمون' },
  'nav.catalogue':       { fr: 'Catalogue',              ar: 'الكتالوج' },
  'nav.profile':         { fr: 'Mon Profil',             ar: 'ملفي الشخصي' },

  // ── Roles / Identity ──────────────────────────────────────
  'role.admin':          { fr: 'Administrateur',         ar: 'مدير النظام' },
  'role.farmer':         { fr: 'Agriculteur',            ar: 'فلاح' },
  'role.admin_badge':    { fr: 'Administration',         ar: 'لوحة الإدارة' },

  // ── Auth ──────────────────────────────────────────────────
  'auth.logout':         { fr: 'Déconnexion',            ar: 'تسجيل الخروج' },

  // ── Common actions ────────────────────────────────────────
  'common.add':          { fr: 'Ajouter',                ar: 'إضافة' },
  'common.edit':         { fr: 'Modifier',               ar: 'تعديل' },
  'common.delete':       { fr: 'Supprimer',              ar: 'حذف' },
  'common.save':         { fr: 'Enregistrer',            ar: 'حفظ' },
  'common.cancel':       { fr: 'Annuler',                ar: 'إلغاء' },
  'common.search':       { fr: 'Rechercher…',            ar: 'بحث…' },
  'common.confirm':      { fr: 'Confirmer',              ar: 'تأكيد' },
  'common.available':    { fr: '✓ Disponible',           ar: '✓ متوفر' },
  'common.unavailable':  { fr: '✕ Indisponible',         ar: '✕ غير متوفر' },
  'common.all':          { fr: 'Tous',                   ar: 'الكل' },
  'common.loading':      { fr: 'Chargement…',            ar: 'جارٍ التحميل…' },
  'common.today':        { fr: "Aujourd'hui",            ar: 'اليوم' },

  // ── Flash messages ────────────────────────────────────────
  'flash.success_prefix': { fr: '✓',                    ar: '✓' },

  // ── Dashboard ─────────────────────────────────────────────
  'dash.greeting':        { fr: 'Bonjour',               ar: 'مرحباً' },
  'dash.farmer_sub':      { fr: 'Bienvenue dans votre espace agricole', ar: 'أهلاً بك في فضائك الفلاحي' },
  'dash.admin_sub':       { fr: "Tableau de bord d'administration",    ar: 'لوحة تحكم الإدارة' },
  'dash.farmer_region':   { fr: 'Agriculteur',           ar: 'فلاح' },
  'dash.national':        { fr: 'Plateforme Nationale',  ar: 'المنصة الوطنية' },
  'dash.surface':         { fr: 'Surface Active',        ar: 'المساحة النشطة' },
  'dash.crops':           { fr: 'Cultures Actives',      ar: 'المحاصيل النشطة' },
  'dash.irrigations':     { fr: 'Irrigations Faites',    ar: 'الريات المنجزة' },
  'dash.water_saved':     { fr: 'Eau Économisée',        ar: 'الماء الموفر' },
  'dash.farmers':         { fr: 'Agriculteurs Inscrits', ar: 'الفلاحين المسجلين' },
  'dash.global_crops':    { fr: 'Cultures Globales',     ar: 'المحاصيل الإجمالية' },
  'dash.materials':       { fr: 'Catalogue Matériel',    ar: 'كتالوج المعدات' },
  'dash.prices_n':        { fr: 'Prix Monitorés',        ar: 'الأسعار المراقبة' },
  'dash.water_chart':     { fr: "Consommation d'Eau (m³)", ar: 'استهلاك الماء (م³)' },
  'dash.region_chart':    { fr: 'Hectares cultivés par Région', ar: 'الهكتارات المزروعة حسب المنطقة' },
  'dash.next_irr':        { fr: 'Prochain Arrosage Planifié', ar: 'الري القادم المجدول' },
  'dash.manage':          { fr: 'Gérer',                 ar: 'إدارة' },
  'dash.alerts':          { fr: 'Alertes & Conseils',    ar: 'التنبيهات والنصائح' },
  'dash.read_all':        { fr: 'Tout lire',             ar: 'قراءة الكل' },
  'dash.no_alerts':       { fr: 'Aucune alerte active.', ar: 'لا توجد تنبيهات.' },
  'dash.quick_cult':      { fr: 'Gérer mes Cultures',    ar: 'إدارة محاصيلي' },
  'dash.quick_cult_sub':  { fr: 'Ajouter, modifier ou supprimer des cultures', ar: 'إضافة وتعديل وحذف المحاصيل' },
  'dash.quick_irr':       { fr: "Plan d'Irrigation",     ar: 'خطة الري' },
  'dash.quick_irr_sub':   { fr: 'Planifier et consulter les arrosages', ar: 'جدولة ومتابعة الري' },
  'dash.quick_tools':     { fr: 'Équipements & Intrants', ar: 'المعدات والمستلزمات' },
  'dash.quick_tools_sub': { fr: 'Tracteurs, outils, semences, engrais', ar: 'جرارات، أدوات، بذور، أسمدة' },
  'dash.meteo':           { fr: 'Météo Agricole',        ar: 'الطقس الزراعي' },
  'dash.months':          { fr: ['Jan','Fév','Mar','Avr','Mai','Jun'], ar: ['يناير','فبراير','مارس','أبريل','ماي','يونيو'] },

  // ── Cultures ──────────────────────────────────────────────
  'cult.title':           { fr: 'Mes Cultures',          ar: 'محاصيلي' },
  'cult.sub':             { fr: 'cultures',              ar: 'محاصيل' },
  'cult.add':             { fr: 'Nouvelle Culture',      ar: 'محصول جديد' },
  'cult.edit_title':      { fr: 'Modifier la Culture',   ar: 'تعديل المحصول' },
  'cult.new_title':       { fr: '🌱 Nouvelle Culture',   ar: '🌱 محصول جديد' },
  'cult.type':            { fr: 'Type de Culture',       ar: 'نوع المحصول' },
  'cult.select_type':     { fr: '— Sélectionner un type —', ar: '— اختر النوع —' },
  'cult.surface':         { fr: 'Surface (Hectares)',    ar: 'المساحة (هكتار)' },
  'cult.surface_total':   { fr: 'Surface Totale',        ar: 'المساحة الإجمالية' },
  'cult.date':            { fr: 'Date de Plantation',    ar: 'تاريخ الزراعة' },
  'cult.status':          { fr: 'Statut',                ar: 'الحالة' },
  'cult.planted':         { fr: '🌱 Planté',             ar: '🌱 مزروع' },
  'cult.growing':         { fr: '🌿 En Croissance',      ar: '🌿 في نمو' },
  'cult.harvested':       { fr: '🌾 Récolté',            ar: '🌾 محصود' },
  'cult.water_day':       { fr: 'Besoin/Jour',           ar: 'الحاجة اليومية' },
  'cult.season':          { fr: 'Saison',                ar: 'الموسم' },
  'cult.last_water':      { fr: 'Dernier arrosage',      ar: 'آخر سقي' },
  'cult.types_label':     { fr: 'Types de Cultures',     ar: 'أنواع المحاصيل' },
  'cult.growing_label':   { fr: 'En Croissance',         ar: 'في نمو' },
  'cult.submit':          { fr: '✓ Enregistrer la Culture', ar: '✓ حفظ المحصول' },
  'cult.update':          { fr: 'Mettre à jour',         ar: 'تحديث' },
  'cult.processing':      { fr: 'Enregistrement…',       ar: 'جارٍ الحفظ…' },
  'cult.edit':            { fr: 'Modifier',              ar: 'تعديل' },
  'cult.delete':          { fr: 'Supprimer',             ar: 'حذف' },
  'cult.empty_title':     { fr: 'Aucune culture enregistrée', ar: 'لا توجد محاصيل مسجلة' },
  'cult.empty_sub':       { fr: 'Ajoutez votre première culture pour commencer le suivi.', ar: 'أضف أول محصول لبدء المتابعة.' },
  'cult.empty_btn':       { fr: 'Ajouter ma première culture', ar: 'إضافة أول محصول' },
  'cult.total':           { fr: 'Total Cultures',        ar: 'إجمالي المحاصيل' },
  'cult.surface_short':   { fr: 'Surface',               ar: 'المساحة' },
  'cult.plantation_short':{ fr: 'Plantation',            ar: 'الزراعة' },
  'cult.delete_confirm':  { fr: 'Supprimer cette culture ?', ar: 'حذف هذا المحصول؟' },

  // ── Growing seasons (DB values → translations) ────────────
  'season.Automne/Hiver':     { fr: 'Automne/Hiver',     ar: 'خريف/شتاء' },
  'season.Printemps':         { fr: 'Printemps',         ar: 'ربيع' },
  'season.Printemps/Été':     { fr: 'Printemps/Été',     ar: 'ربيع/صيف' },
  "season.Toute l'année":     { fr: "Toute l'année",     ar: 'طوال السنة' },
  'season.Automne/Printemps': { fr: 'Automne/Printemps', ar: 'خريف/ربيع' },

  // ── Irrigation ────────────────────────────────────────────
  'irr.title':            { fr: 'Smart Irrigation',      ar: 'الري الذكي' },
  'irr.sub':              { fr: 'planifiés',             ar: 'مجدولة' },
  'irr.completed_label':  { fr: 'complétés',             ar: 'مكتملة' },
  'irr.total':            { fr: 'total',                 ar: 'إجمالي' },
  'irr.plan':             { fr: 'Planifier Arrosage',    ar: 'جدولة الري' },
  'irr.modal_title':      { fr: '💧 Planifier un Arrosage', ar: '💧 جدولة الري' },
  'irr.culture':          { fr: 'Culture à arroser',     ar: 'المحصول المراد ريه' },
  'irr.select_cult':      { fr: '— Choisir une culture —', ar: '— اختر المحصول —' },
  'irr.date':             { fr: "Date d'arrosage",       ar: 'تاريخ الري' },
  'irr.qty':              { fr: "Quantité d'eau (mm)",   ar: 'كمية الماء (مم)' },
  'irr.notes':            { fr: 'Notes (optionnel)',      ar: 'ملاحظات (اختياري)' },
  'irr.notes_ph':         { fr: "Observations sur la parcelle…", ar: 'ملاحظات حول القطعة…' },
  'irr.submit':           { fr: 'Planifier cet arrosage', ar: 'جدولة هذا الري' },
  'irr.processing':       { fr: 'Enregistrement…',       ar: 'جارٍ الحفظ…' },
  'irr.smart_calc':       { fr: '⏳ Calcul de la recommandation…', ar: '⏳ حساب التوصية…' },
  'irr.smart_adj':        { fr: '🌧️ Ajusté automatiquement', ar: '🌧️ تعديل تلقائي (أمطار)' },
  'irr.smart_std':        { fr: '✅ Recommandation Standard', ar: '✅ توصية قياسية' },
  'irr.water_mm':         { fr: 'Eau (mm)',              ar: 'الماء (مم)' },
  'irr.total_l':          { fr: 'Total (L)',             ar: 'الإجمالي (لتر)' },
  'irr.rain':             { fr: 'Pluie',                 ar: 'الأمطار' },
  'irr.reco_day':         { fr: 'Recommandations Intelligentes du Jour', ar: 'التوصيات الذكية لليوم' },
  'irr.scheduled':        { fr: 'Arrosages Planifiés',   ar: 'الريات المجدولة' },
  'irr.completed':        { fr: 'Historique Complété',   ar: 'سجل الريات المكتملة' },
  'irr.none_scheduled':   { fr: 'Aucun arrosage planifié.', ar: 'لا توجد ريات مجدولة.' },
  'irr.none_completed':   { fr: 'Aucun arrosage complété.', ar: 'لا توجد ريات مكتملة.' },
  'irr.done':             { fr: 'Fait',                  ar: 'تم' },
  'irr.cancel':           { fr: 'Annuler',               ar: 'إلغاء' },
  'irr.water_saved':      { fr: '💡 Eau économisée',     ar: '💡 ماء موفر' },
  'irr.optimised':        { fr: 'Optimisé pluie',        ar: 'محسّن (أمطار)' },
  'irr.water_btn':        { fr: '✅ Arroser',            ar: '✅ سقي' },
  'irr.no_water':         { fr: '⏸️ Pas besoin',        ar: '⏸️ غير ضروري' },
  'irr.delete_confirm':   { fr: 'Annuler cet arrosage planifié ?', ar: 'إلغاء هذا الري المجدول؟' },

  // ── Prices ────────────────────────────────────────────────
  'price.title':          { fr: 'Prix du Marché Agricole', ar: 'أسعار السوق الزراعية' },
  'price.sub':            { fr: 'produits suivis · Mise à jour quotidienne', ar: 'منتجات متابعة · تحديث يومي' },
  'price.add':            { fr: 'Ajouter Produit',       ar: 'إضافة منتج' },
  'price.modal_title':    { fr: 'Ajouter un Produit',    ar: 'إضافة منتج' },
  'price.name_fr':        { fr: 'Nom (FR)',              ar: 'الاسم (FR)' },
  'price.name_ar':        { fr: 'الاسم (AR)',            ar: 'الاسم (AR)' },
  'price.category':       { fr: 'Catégorie',             ar: 'الفئة' },
  'price.price':          { fr: 'Prix (MAD)',            ar: 'السعر (درهم)' },
  'price.unit':           { fr: 'Unité',                 ar: 'الوحدة' },
  'price.region':         { fr: 'Région',                ar: 'المنطقة' },
  'price.submit':         { fr: 'Ajouter au Marché',     ar: 'إضافة للسوق' },
  'price.processing':     { fr: 'Ajout…',                ar: 'جارٍ الإضافة…' },
  'price.index':          { fr: 'Index des Produits',    ar: 'قائمة المنتجات' },
  'price.trend':          { fr: 'Tendance',              ar: 'الاتجاه' },
  'price.days':           { fr: 'jours',                 ar: 'أيام' },
  'price.select':         { fr: 'Sélectionnez un produit pour afficher son évolution', ar: 'اختر منتجاً لعرض تطور سعره' },

  // ── Tools ─────────────────────────────────────────────────
  'tool.title':           { fr: 'Catalogue Équipements & Intrants Agricoles', ar: 'كتالوج المعدات والمستلزمات الزراعية' },
  'tool.sub':             { fr: 'Tracteurs, outils, pompes, engrais, semences — tout en un catalogue', ar: 'جرارات، أدوات، مضخات، أسمدة، بذور — كل شيء في كتالوج واحد' },
  'tool.add':             { fr: '+ Ajouter Équipement',  ar: '+ إضافة معدة' },
  'tool.total':           { fr: 'Total Articles',        ar: 'إجمالي المواد' },
  'tool.available_n':     { fr: 'Disponibles',           ar: 'متوفرة' },
  'tool.categories':      { fr: 'Catégories',            ar: 'الفئات' },
  'tool.avg_price':       { fr: 'Prix Moyen',            ar: 'متوسط السعر' },
  'tool.filter':          { fr: 'Filtrer par catégorie :', ar: 'تصفية حسب الفئة:' },
  'tool.count':           { fr: 'article(s) affiché(s)', ar: 'مادة معروضة' },
  'tool.empty':           { fr: 'Aucun article trouvé',  ar: 'لا توجد مواد' },
  'tool.empty_sub':       { fr: 'Essayez une autre catégorie', ar: 'جرّب فئة أخرى' },
  'tool.borrow':          { fr: '📦 Emprunter',          ar: '📦 استعارة' },
  'tool.remove':          { fr: '🗑️ Retirer',            ar: '🗑️ إزالة' },
  'tool.borrow_confirm':  { fr: "Confirmer la demande d'emprunt ?", ar: 'تأكيد طلب الاستعارة؟' },
  'tool.remove_confirm':  { fr: 'Retirer cet équipement du catalogue ?', ar: 'إزالة هذه المعدة من الكتالوج؟' },
  'tool.close':           { fr: '✕ Fermer',              ar: '✕ إغلاق' },
  'tool.request_borrow':  { fr: "📦 Demander l'emprunt", ar: '📦 طلب الاستعارة' },
  'tool.desc':            { fr: '📝 Description',        ar: '📝 الوصف' },
  'tool.specs':           { fr: '⚙️ Spécifications Techniques', ar: '⚙️ المواصفات التقنية' },
  'tool.no_desc':         { fr: 'Aucune description disponible.', ar: 'لا يوجد وصف.' },
  'tool.modal_add':       { fr: '➕ Ajouter au Catalogue', ar: '➕ إضافة للكتالوج' },
  'tool.name_fr':         { fr: 'Nom (Français)',        ar: 'الاسم (فرنسي)' },
  'tool.name_ar':         { fr: 'الاسم (عربي)',          ar: 'الاسم (عربي)' },
  'tool.desc_fr':         { fr: 'Description (FR)',      ar: 'الوصف (FR)' },
  'tool.desc_ar':         { fr: 'الوصف (AR)',            ar: 'الوصف (AR)' },
  'tool.specs_label':     { fr: 'Spécifications techniques', ar: 'المواصفات التقنية' },
  'tool.image_url':       { fr: 'URL Image',             ar: 'رابط الصورة' },
  'tool.category':        { fr: 'Catégorie',             ar: 'الفئة' },
  'tool.price':           { fr: 'Prix (MAD)',            ar: 'السعر (درهم)' },
  'tool.unit':            { fr: 'Unité',                 ar: 'الوحدة' },
  'tool.immediate':       { fr: '✓ Disponible immédiatement', ar: '✓ متوفر فوراً' },
  'tool.adding':          { fr: '⏳ Ajout en cours…',   ar: '⏳ جارٍ الإضافة…' },
  'tool.submit':          { fr: '➕ Ajouter au Catalogue', ar: '➕ إضافة للكتالوج' },

  // ── Météo ─────────────────────────────────────────────────
  'meteo.title':          { fr: 'Météo Agricole',        ar: 'الطقس الزراعي' },
  'meteo.live':           { fr: '🟢 En direct (OpenWeather)', ar: '🟢 مباشر (OpenWeather)' },
  'meteo.simul':          { fr: '🔵 Données simulées',   ar: '🔵 بيانات محاكاة' },
  'meteo.select':         { fr: 'Sélectionnez une région', ar: 'اختر منطقة' },
  'meteo.today':          { fr: "Aujourd'hui",           ar: 'اليوم' },
  'meteo.humidity':       { fr: 'Humidité',              ar: 'الرطوبة' },
  'meteo.wind':           { fr: 'Vent',                  ar: 'الرياح' },
  'meteo.rain_risk':      { fr: 'Risque pluie',          ar: 'خطر الأمطار' },
  'meteo.advice':         { fr: '🌾 Conseils Agricoles', ar: '🌾 نصائح زراعية' },
  'meteo.forecast':       { fr: 'Prévisions sur 5 jours',ar: 'توقعات 5 أيام' },
  'meteo.irr_sum':        { fr: '💧 Résumé Irrigation — 5 prochains jours', ar: '💧 ملخص الري — 5 أيام القادمة' },
  'meteo.no_rain':        { fr: 'Pas de pluie — Irrigation normale', ar: 'لا أمطار — ري عادي' },
  'meteo.light_rain':     { fr: "Pluie légère {mm} mm — Réduire l'irrigation", ar: 'أمطار خفيفة {mm} مم — تقليل الري' },
  'meteo.heavy_rain':     { fr: 'Pluie {mm} mm — Irrigation non requise', ar: 'أمطار {mm} مم — لا حاجة للري' },
  'meteo.normal':         { fr: '✓ Normal',              ar: '✓ طبيعي' },
  'meteo.reduce':         { fr: '⬇ Réduire',            ar: '⬇ تقليل' },
  'meteo.skip':           { fr: '⏭ Sauter',             ar: '⏭ تخطي' },
  'meteo.sunny':          { fr: '☀️ Ensoleillé',         ar: '☀️ مشمس' },

  // ── Admin/Users ───────────────────────────────────────────
  'admin.title':          { fr: 'Gestion des Utilisateurs', ar: 'إدارة المستخدمين' },
  'admin.sub_counts':     { fr: 'comptes enregistrés',  ar: 'حسابات مسجلة' },
  'admin.sub_f':          { fr: 'agriculteurs',         ar: 'فلاحون' },
  'admin.sub_a':          { fr: 'admins',               ar: 'مديرون' },
  'admin.total_users':    { fr: 'Total Utilisateurs',   ar: 'إجمالي المستخدمين' },
  'admin.farmers':        { fr: 'Agriculteurs',         ar: 'الفلاحون' },
  'admin.admins':         { fr: 'Administrateurs',      ar: 'المديرون' },
  'admin.col_user':       { fr: 'Utilisateur',          ar: 'المستخدم' },
  'admin.col_role':       { fr: 'Rôle',                 ar: 'الدور' },
  'admin.col_region':     { fr: 'Région',               ar: 'المنطقة' },
  'admin.col_cultures':   { fr: 'Cultures',             ar: 'المحاصيل' },
  'admin.col_joined':     { fr: 'Inscrit le',           ar: 'تاريخ التسجيل' },
  'admin.col_actions':    { fr: 'Actions',              ar: 'إجراءات' },
  'admin.filter_farmers': { fr: '🌱 Agriculteurs',      ar: '🌱 الفلاحون' },
  'admin.filter_admins':  { fr: '🛡️ Admins',            ar: '🛡️ المديرون' },
  'admin.clear':          { fr: 'Effacer',              ar: 'مسح' },
  'admin.page':           { fr: 'Page',                 ar: 'صفحة' },
  'admin.users_label':    { fr: 'utilisateurs',         ar: 'مستخدمون' },
  'admin.none_found':     { fr: 'Aucun utilisateur trouvé', ar: 'لا يوجد مستخدمون' },
  'admin.make_admin':     { fr: 'Passer admin',         ar: 'ترقية لمدير' },
  'admin.make_farmer':    { fr: 'Passer agriculteur',   ar: 'تحويل لفلاح' },
  'admin.delete':         { fr: 'Supprimer',            ar: 'حذف' },
  'admin.confirm_del':    { fr: 'Supprimer cet utilisateur ?', ar: 'حذف هذا المستخدم؟' },
  'admin.confirm_msg':    { fr: 'Vous êtes sur le point de supprimer', ar: 'أنت على وشك حذف' },
  'admin.cascade_warn':   { fr: 'Cette action supprimera également toutes ses cultures, irrigations et notifications. Elle est irréversible.', ar: 'سيتم حذف جميع محاصيله وريّاته وإشعاراته. هذا الإجراء لا يمكن التراجع عنه.' },
  'admin.yes_del':        { fr: 'Oui, supprimer',       ar: 'نعم، احذف' },

  // ── Forgot Password ───────────────────────────────────────
  'forgot.title':         { fr: 'Mot de passe oublié',   ar: 'نسيت كلمة المرور' },
  'forgot.desc':          { fr: 'Entrez votre adresse e-mail et nous vous enverrons un lien de réinitialisation.', ar: 'أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين.' },
  'forgot.submit':        { fr: 'Envoyer le lien',        ar: 'إرسال الرابط' },
  'forgot.processing':    { fr: 'Envoi…',                 ar: 'جارٍ الإرسال…' },
  'forgot.back':          { fr: '← Retour à la connexion', ar: 'العودة لتسجيل الدخول ←' },

  // ── Confirm Password ──────────────────────────────────────
  'confirm.title':        { fr: 'Zone sécurisée',         ar: 'منطقة آمنة' },
  'confirm.desc':         { fr: 'Veuillez confirmer votre mot de passe avant de continuer.', ar: 'يرجى تأكيد كلمة مرورك قبل المتابعة.' },
  'confirm.submit':       { fr: 'Confirmer',              ar: 'تأكيد' },
  'confirm.processing':   { fr: 'Vérification…',          ar: 'جارٍ التحقق…' },

  // ── Reset Password ────────────────────────────────────────
  'reset.title':          { fr: 'Réinitialiser le mot de passe', ar: 'إعادة تعيين كلمة المرور' },
  'reset.new_password':   { fr: 'Nouveau mot de passe',   ar: 'كلمة المرور الجديدة' },
  'reset.submit':         { fr: 'Réinitialiser',           ar: 'إعادة التعيين' },
  'reset.processing':     { fr: 'Réinitialisation…',       ar: 'جارٍ الإعادة…' },

  // ── Verify Email ──────────────────────────────────────────
  'verify.title':         { fr: "Vérification de l'e-mail", ar: 'التحقق من البريد الإلكتروني' },
  'verify.desc':          { fr: "Merci pour votre inscription ! Vérifiez votre adresse e-mail en cliquant sur le lien que nous vous avons envoyé. Si vous n'avez pas reçu l'e-mail, nous pouvons vous en envoyer un autre.", ar: 'شكراً لتسجيلك! تحقق من بريدك الإلكتروني بالنقر على الرابط الذي أرسلناه. إذا لم تستلمه، يمكننا إرسال آخر.' },
  'verify.link_sent':     { fr: 'Un nouveau lien de vérification a été envoyé à votre adresse e-mail.', ar: 'تم إرسال رابط تحقق جديد إلى بريدك الإلكتروني.' },
  'verify.resend':        { fr: "Renvoyer l'e-mail",       ar: 'إعادة إرسال البريد' },
  'verify.processing':    { fr: 'Envoi…',                  ar: 'جارٍ الإرسال…' },

  // ── Profile ───────────────────────────────────────────────
  'profile.title':        { fr: 'Mon Profil',              ar: 'ملفي الشخصي' },
  'profile.info_title':   { fr: 'Informations du Profil',  ar: 'معلومات الملف الشخصي' },
  'profile.info_desc':    { fr: 'Modifiez le nom et l\'adresse e-mail de votre compte.', ar: 'عدّل اسم حسابك وبريده الإلكتروني.' },
  'profile.unverified':   { fr: "Votre adresse e-mail n'est pas vérifiée.", ar: 'بريدك الإلكتروني غير موثق.' },
  'profile.resend':       { fr: 'Cliquez ici pour renvoyer l\'e-mail de vérification.', ar: 'اضغط هنا لإعادة إرسال بريد التحقق.' },
  'profile.link_sent':    { fr: 'Un nouveau lien a été envoyé.', ar: 'تم إرسال رابط جديد.' },
  'profile.saved':        { fr: 'Enregistré.', ar: 'تم الحفظ.' },
  'profile.password_title': { fr: 'Modifier le Mot de Passe', ar: 'تغيير كلمة المرور' },
  'profile.password_desc':  { fr: 'Utilisez un mot de passe long et aléatoire pour sécuriser votre compte.', ar: 'استخدم كلمة مرور طويلة وعشوائية لتأمين حسابك.' },
  'profile.current_pw':   { fr: 'Mot de passe actuel',     ar: 'كلمة المرور الحالية' },
  'profile.new_pw':       { fr: 'Nouveau mot de passe',    ar: 'كلمة المرور الجديدة' },
  'profile.delete_title': { fr: 'Supprimer le Compte',     ar: 'حذف الحساب' },
  'profile.delete_desc':  { fr: 'Une fois votre compte supprimé, toutes ses données seront définitivement effacées. Téléchargez d\'abord toute donnée que vous souhaitez conserver.', ar: 'بمجرد حذف حسابك، ستُحذف جميع بياناته نهائياً. احرص على تنزيل أي بيانات تريد الاحتفاظ بها أولاً.' },
  'profile.delete_btn':   { fr: 'Supprimer le compte',     ar: 'حذف الحساب' },
  'profile.delete_confirm': { fr: 'Êtes-vous sûr ?',       ar: 'هل أنت متأكد؟' },
  'profile.delete_warn':  { fr: 'Toutes les données seront définitivement supprimées. Entrez votre mot de passe pour confirmer.', ar: 'ستُحذف جميع البيانات نهائياً. أدخل كلمة مرورك للتأكيد.' },
  'profile.delete_yes':   { fr: 'Oui, supprimer',          ar: 'نعم، احذف' },

  // ── Login ─────────────────────────────────────────────────
  'login.title':          { fr: 'Se connecter',         ar: 'تسجيل الدخول' },
  'login.tagline':        { fr: "L'agriculture intelligente au Maroc", ar: 'الفلاحة الذكية بالمغرب' },
  'login.email':          { fr: 'Adresse e-mail',       ar: 'البريد الإلكتروني' },
  'login.password':       { fr: 'Mot de passe',         ar: 'كلمة المرور' },
  'login.remember':       { fr: 'Se souvenir de moi',   ar: 'تذكرني' },
  'login.forgot':         { fr: 'Mot de passe oublié ?',ar: 'نسيت كلمة المرور؟' },
  'login.submit':         { fr: 'Se connecter →',       ar: '← دخول' },
  'login.processing':     { fr: 'Connexion…',           ar: 'جارٍ الدخول…' },
  'login.no_account':     { fr: 'Pas encore inscrit ?', ar: 'لا يوجد حساب؟' },
  'login.create':         { fr: 'Créer un compte',      ar: 'إنشاء حساب' },
  'login.demo':           { fr: 'COMPTES DE DÉMO',      ar: 'حسابات تجريبية' },
  'login.stat_crops':     { fr: 'Types de cultures',    ar: 'أنواع المحاصيل' },
  'login.stat_equip':     { fr: 'Équipements',          ar: 'المعدات' },
  'login.stat_regions':   { fr: 'Régions couvertes',    ar: 'المناطق المشمولة' },
  'login.app_name':       { fr: 'Agri Intelligente',    ar: 'الفلاحة الذكية' },
  'login.morocco':        { fr: 'Agriculture · Maroc 🇲🇦', ar: 'فلاحة · المغرب 🇲🇦' },

  // ── Register ──────────────────────────────────────────────
  'reg.title':            { fr: 'Créer mon compte',     ar: 'إنشاء حساب' },
  'reg.hero_title':       { fr: 'Rejoignez la plateforme agricole marocaine', ar: 'انضم إلى المنصة الفلاحية المغربية' },
  'reg.hero_sub':         { fr: "Suivez vos cultures, optimisez l'irrigation et consultez les prix du marché en temps réel.", ar: 'تتبع محاصيلك، حسّن الري، واطلع على أسعار السوق في الوقت الحقيقي.' },
  'reg.f1':               { fr: 'Gestion des cultures & parcelles', ar: 'إدارة المحاصيل والقطع الأرضية' },
  'reg.f2':               { fr: "Irrigation intelligente avec prévisions météo", ar: 'ري ذكي مع توقعات الطقس' },
  'reg.f3':               { fr: 'Prix du marché agricole en direct', ar: 'أسعار السوق الزراعية المباشرة' },
  'reg.f4':               { fr: "Catalogue d'équipements & intrants", ar: 'كتالوج المعدات والمستلزمات' },
  'reg.iam':              { fr: 'Je suis…',             ar: 'أنا...' },
  'reg.farmer':           { fr: 'Agriculteur',          ar: 'فلاح' },
  'reg.farmer_sub':       { fr: 'Gérer mes cultures',   ar: 'إدارة محاصيلي' },
  'reg.admin':            { fr: 'Administrateur',       ar: 'مدير' },
  'reg.admin_sub':        { fr: 'Gérer la plateforme',  ar: 'إدارة المنصة' },
  'reg.name':             { fr: 'Nom complet',          ar: 'الاسم الكامل' },
  'reg.name_ph':          { fr: 'Ex: Mohamed Bouzidi',  ar: 'مثال: محمد بوزيدي' },
  'reg.email':            { fr: 'Adresse e-mail',       ar: 'البريد الإلكتروني' },
  'reg.region':           { fr: 'Région agricole',      ar: 'المنطقة الزراعية' },
  'reg.select_region':    { fr: 'Sélectionnez votre région…', ar: 'اختر منطقتك…' },
  'reg.phone':            { fr: 'Téléphone (optionnel)',ar: 'الهاتف (اختياري)' },
  'reg.password':         { fr: 'Mot de passe',         ar: 'كلمة المرور' },
  'reg.password_ph':      { fr: 'Min. 8 caractères',    ar: 'على الأقل 8 أحرف' },
  'reg.confirm':          { fr: 'Confirmer le mot de passe', ar: 'تأكيد كلمة المرور' },
  'reg.confirm_ph':       { fr: 'Répéter le mot de passe', ar: 'أعد كلمة المرور' },
  'reg.submit':           { fr: 'Créer mon compte →',  ar: '← إنشاء الحساب' },
  'reg.processing':       { fr: 'Création en cours…',  ar: 'جارٍ الإنشاء…' },
  'reg.already':          { fr: 'Déjà inscrit ?',       ar: 'لديك حساب؟' },
  'reg.login_link':       { fr: 'Se connecter',         ar: 'تسجيل الدخول' },
  'reg.app_name':         { fr: 'Agri Intelligente',    ar: 'الفلاحة الذكية' },
  'reg.morocco':          { fr: 'Agriculture · Maroc 🇲🇦', ar: 'فلاحة · المغرب 🇲🇦' },
};

/* ── Hook ─────────────────────────────────────────────────── */
function getStoredLang() {
    try { return localStorage.getItem(LS_KEY) || 'fr'; }
    catch { return 'fr'; }
}

export function useLanguage() {
    const [lang, setLangState] = useState(getStoredLang);

    const setLang = useCallback((l) => {
        try { localStorage.setItem(LS_KEY, l); } catch {}
        setLangState(l);
        window.dispatchEvent(new CustomEvent('agri-lang', { detail: l }));
        document.documentElement.dir  = l === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = l;
    }, []);

    useEffect(() => {
        const handler = (e) => setLangState(e.detail);
        window.addEventListener('agri-lang', handler);
        // Apply stored direction on mount
        const stored = getStoredLang();
        document.documentElement.dir  = stored === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = stored;
        return () => window.removeEventListener('agri-lang', handler);
    }, []);

    const t = useCallback((key, vars) => {
        const entry = DICT[key];
        if (!entry) return key;
        let str = entry[lang] ?? entry.fr;
        if (vars) Object.entries(vars).forEach(([k, v]) => { str = str.replace(`{${k}}`, v); });
        return str;
    }, [lang]);

    return {
        lang,
        setLang,
        t,
        dir: lang === 'ar' ? 'rtl' : 'ltr',
        isAr: lang === 'ar',
    };
}
