import type { Lang } from './tools';

export const UI_TEXT: Record<Lang, {
  navImages: string;
  navPdf: string;
  navAudio: string;
  homeBadge: string;
  homeTitle: string;
  homeSubtitle: string;
  allConverters: string;
  zeroUploaded: string;
  edgeAi: string;
  outputLabel: string;
  qualityLabel: string;
  selectImages: string;
  dropImages: string;
  converting: string;
  convertedCount: string;
  download: string;
  downloadAllZip: string;
  clear: string;
  addPdfs: string;
  addImages: string;
  dropPdfsHint: string;
  dropImgsHint: string;
  mergeBtn: string;
  createPdfBtn: string;
  buildingPdf: string;
  downloadPdf: string;
  selectPdf: string;
  changePdf: string;
  splitHint: string;
  pagesLabel: string;
  extractBtn: string;
  splitting: string;
  selectVideo: string;
  videoHint: string;
  audioProcessing: string;
  downloadMp3: string;
  resizeHint: string;
  widthPx: string;
  heightPx: string;
  formatLabel: string;
  lockRatio: string;
  resizeBtn: string;
  resizing: string;
  readyLabel: string;
  selectClip: string;
  gifHint: string;
  renderGifBtn: string;
  downloadGif: string;
  installTitle: string;
  installSub: string;
  installIos: string;
  installBtn: string;
  laterBtn: string;
  footerText: string;
  about: string;
  privacy: string;
  terms: string;
  contact: string;
}> = {
  en: {
    navImages: 'Images',
    navPdf: 'PDF',
    navAudio: 'Audio',
    homeBadge: 'Client-side WebAssembly · No Server Uploads',
    homeTitle: 'Convert files without uploading them.',
    homeSubtitle: 'Processed directly on your device. No queues, no upload wait, nothing stored on any server.',
    allConverters: 'All Local Converters',
    zeroUploaded: '0 bytes uploaded',
    edgeAi: 'Cloudflare Workers AI',
    outputLabel: 'Output',
    qualityLabel: 'Quality',
    selectImages: 'Select images',
    dropImages: 'or drop JPG, PNG, WebP, or iPhone HEIC photos here',
    converting: 'Converting locally...',
    convertedCount: 'Converted',
    download: 'Download',
    downloadAllZip: 'Download All (.zip)',
    clear: 'Clear',
    addPdfs: 'Add PDF files',
    addImages: 'Add images',
    dropPdfsHint: 'Select 2 or more PDFs and arrange their order',
    dropImgsHint: 'Select JPG, PNG, or WebP images',
    mergeBtn: 'Merge PDFs',
    createPdfBtn: 'Create PDF',
    buildingPdf: 'Building PDF...',
    downloadPdf: 'Download PDF',
    selectPdf: 'Select PDF file',
    changePdf: 'Change PDF',
    splitHint: 'Pick a PDF to extract specific pages',
    pagesLabel: 'Pages to extract (e.g. 1-3, 5)',
    extractBtn: 'Extract Pages',
    splitting: 'Splitting...',
    selectVideo: 'Select video file',
    videoHint: 'MP4, MOV, WebM, or MKV · Converted locally to MP3',
    audioProcessing: 'Processing...',
    downloadMp3: 'Download MP3',
    resizeHint: 'JPG, PNG, or WebP · Resize locally',
    widthPx: 'Width (px)',
    heightPx: 'Height (px)',
    formatLabel: 'Format',
    lockRatio: 'Lock aspect ratio',
    resizeBtn: 'Resize images',
    resizing: 'Resizing...',
    readyLabel: 'Ready',
    selectClip: 'Select video clip',
    gifHint: 'MP4, MOV, WebM · Short clips convert fastest',
    renderGifBtn: 'Converting...',
    downloadGif: 'Download GIF',
    installTitle: 'Install KonvertFile',
    installSub: 'Use offline on PC & mobile — free',
    installIos: 'Tap Share ↑ then "Add to Home Screen"',
    installBtn: 'Install App',
    laterBtn: 'Later',
    footerText: 'KonvertFile · 100% client-side file processing',
    about: 'About',
    privacy: 'Privacy',
    terms: 'Terms',
    contact: 'Contact',
  },
  fr: {
    navImages: 'Images',
    navPdf: 'PDF',
    navAudio: 'Audio',
    homeBadge: 'WebAssembly local · Aucun envoi sur serveur',
    homeTitle: 'Convertissez vos fichiers sans les envoyer.',
    homeSubtitle: 'Traitement direct sur votre appareil. Sans file d’attente, sans stockage externe.',
    allConverters: 'Tous les outils locaux',
    zeroUploaded: '0 octet envoyé',
    edgeAi: 'Cloudflare Workers AI',
    outputLabel: 'Format',
    qualityLabel: 'Qualité',
    selectImages: 'Choisir des images',
    dropImages: 'ou glissez des photos JPG, PNG, WebP ou HEIC ici',
    converting: 'Conversion locale...',
    convertedCount: 'Convertis',
    download: 'Télécharger',
    downloadAllZip: 'Tout télécharger (.zip)',
    clear: 'Effacer',
    addPdfs: 'Ajouter des PDF',
    addImages: 'Ajouter des images',
    dropPdfsHint: 'Sélectionnez 2 PDF ou plus et organisez l’ordre',
    dropImgsHint: 'Sélectionnez des images JPG, PNG ou WebP',
    mergeBtn: 'Fusionner les PDF',
    createPdfBtn: 'Créer le PDF',
    buildingPdf: 'Création du PDF...',
    downloadPdf: 'Télécharger le PDF',
    selectPdf: 'Choisir un PDF',
    changePdf: 'Changer de PDF',
    splitHint: 'Choisissez un PDF pour extraire des pages',
    pagesLabel: 'Pages à extraire (ex : 1-3, 5)',
    extractBtn: 'Extraire les pages',
    splitting: 'Découpage...',
    selectVideo: 'Choisir une vidéo',
    videoHint: 'MP4, MOV, WebM ou MKV · Converti localement en MP3',
    audioProcessing: 'Traitement...',
    downloadMp3: 'Télécharger MP3',
    resizeHint: 'JPG, PNG ou WebP · Redimensionnement local',
    widthPx: 'Largeur (px)',
    heightPx: 'Hauteur (px)',
    formatLabel: 'Format',
    lockRatio: 'Garder les proportions',
    resizeBtn: 'Redimensionner',
    resizing: 'Traitement...',
    readyLabel: 'Prêt',
    selectClip: 'Choisir un extrait vidéo',
    gifHint: 'MP4, MOV, WebM · Les clips courts sont plus rapides',
    renderGifBtn: 'Conversion...',
    downloadGif: 'Télécharger GIF',
    installTitle: 'Installer KonvertFile',
    installSub: 'Utilisable hors ligne sur PC et mobile',
    installIos: 'Appuyez sur Partager ↑ puis "Sur l’écran d’accueil"',
    installBtn: 'Installer',
    laterBtn: 'Plus tard',
    footerText: 'KonvertFile · Traitement 100% local dans le navigateur',
    about: 'À propos',
    privacy: 'Confidentialité',
    terms: 'Conditions',
    contact: 'Contact',
  },
  ar: {
    navImages: 'الصور',
    navPdf: 'PDF',
    navAudio: 'الصوت',
    homeBadge: 'يعمل محلياً بالمتصفح · بدون رفع أي ملفات',
    homeTitle: 'حوّل ملفاتك بدون رفعها على الإنترنت.',
    homeSubtitle: 'تتم المعالجة مباشرة على جهازك. بدون انتظار، وبدون تخزين على أي خادم.',
    allConverters: 'جميع الأدوات المحلية',
    zeroUploaded: '0 بايت مرفوع',
    edgeAi: 'Cloudflare Workers AI',
    outputLabel: 'الصيغة',
    qualityLabel: 'الجودة',
    selectImages: 'اختر الصور',
    dropImages: 'أو اسحب صور JPG أو PNG أو WebP أو HEIC هنا',
    converting: 'جاري التحويل محلياً...',
    convertedCount: 'تم تحويلها',
    download: 'تنزيل',
    downloadAllZip: 'تنزيل الكل (.zip)',
    clear: 'مسح',
    addPdfs: 'إضافة ملفات PDF',
    addImages: 'إضافة صور',
    dropPdfsHint: 'اختر ملفين PDF أو أكثر ورتبها كما تريد',
    dropImgsHint: 'اختر صور JPG أو PNG أو WebP',
    mergeBtn: 'دمج ملفات PDF',
    createPdfBtn: 'إنشاء PDF',
    buildingPdf: 'جاري إنشاء PDF...',
    downloadPdf: 'تنزيل PDF',
    selectPdf: 'اختر ملف PDF',
    changePdf: 'تغيير الملف',
    splitHint: 'اختر ملف PDF لاستخراج صفحات محددة منه',
    pagesLabel: 'الصفحات المطلوبة (مثال: 1-3, 5)',
    extractBtn: 'استخراج الصفحات',
    splitting: 'جاري التقسيم...',
    selectVideo: 'اختر ملف فيديو',
    videoHint: 'MP4 أو MOV أو WebM · استخراج MP3 محلياً',
    audioProcessing: 'جاري المعالجة...',
    downloadMp3: 'تنزيل MP3',
    resizeHint: 'JPG أو PNG أو WebP · تعديل الأبعاد محلياً',
    widthPx: 'العرض (px)',
    heightPx: 'الارتفاع (px)',
    formatLabel: 'الصيغة',
    lockRatio: 'حفظ التناسب',
    resizeBtn: 'تغيير الأبعاد',
    resizing: 'جاري التعديل...',
    readyLabel: 'جاهز',
    selectClip: 'اختر مقطع فيديو',
    gifHint: 'MP4 أو MOV أو WebM · المقاطع القصيرة أسرع',
    renderGifBtn: 'جاري التحويل...',
    downloadGif: 'تنزيل GIF',
    installTitle: 'تثبيت تطبيق KonvertFile',
    installSub: 'يعمل بدون إنترنت على الهاتف والكمبيوتر',
    installIos: 'اضغط مشاركة ↑ ثم "إضافة إلى الشاشة الرئيسية"',
    installBtn: 'تثبيت التطبيق',
    laterBtn: 'لاحقاً',
    footerText: 'KonvertFile · معالجة محلية 100% داخل المتصفح',
    about: 'حول الموقع',
    privacy: 'الخصوصية',
    terms: 'الشروط',
    contact: 'اتصل بنا',
  },
  ru: {
    navImages: 'Картинки',
    navPdf: 'PDF',
    navAudio: 'Аудио',
    homeBadge: 'Локальный WebAssembly · Без загрузки на сервер',
    homeTitle: 'Конвертируйте файлы без отправки в сеть.',
    homeSubtitle: 'Обработка идёт прямо на вашем устройстве. Без очередей, лимитов и хранения на серверах.',
    allConverters: 'Все локальные инструменты',
    zeroUploaded: '0 байт отправлено',
    edgeAi: 'Cloudflare Workers AI',
    outputLabel: 'Формат',
    qualityLabel: 'Качество',
    selectImages: 'Выбрать фото',
    dropImages: 'или перетащите JPG, PNG, WebP, HEIC сюда',
    converting: 'Конвертация...',
    convertedCount: 'Готово',
    download: 'Скачать',
    downloadAllZip: 'Скачать всё (.zip)',
    clear: 'Очистить',
    addPdfs: 'Добавить PDF',
    addImages: 'Добавить фото',
    dropPdfsHint: 'Выберите 2 или более PDF и задайте порядок',
    dropImgsHint: 'Выберите изображения JPG, PNG или WebP',
    mergeBtn: 'Объединить PDF',
    createPdfBtn: 'Создать PDF',
    buildingPdf: 'Сборка PDF...',
    downloadPdf: 'Скачать PDF',
    selectPdf: 'Выбрать PDF файл',
    changePdf: 'Сменить PDF',
    splitHint: 'Выберите PDF для извлечения нужных страниц',
    pagesLabel: 'Страницы (например: 1-3, 5)',
    extractBtn: 'Извлечь страницы',
    splitting: 'Разделение...',
    selectVideo: 'Выбрать видео',
    videoHint: 'MP4, MOV, WebM или MKV · Локально в MP3',
    audioProcessing: 'Обработка...',
    downloadMp3: 'Скачать MP3',
    resizeHint: 'JPG, PNG или WebP · Локальное сжатие',
    widthPx: 'Ширина (px)',
    heightPx: 'Высота (px)',
    formatLabel: 'Формат',
    lockRatio: 'Сохранить пропорции',
    resizeBtn: 'Изменить размер',
    resizing: 'Обработка...',
    readyLabel: 'Готово',
    selectClip: 'Выбрать видеоклип',
    gifHint: 'MP4, MOV, WebM · Короткие ролики быстрее',
    renderGifBtn: 'Конвертация...',
    downloadGif: 'Скачать GIF',
    installTitle: 'Установить KonvertFile',
    installSub: 'Работает офлайн на ПК и телефоне',
    installIos: 'Нажмите «Поделиться» ↑ → «На экран Домой»',
    installBtn: 'Установить',
    laterBtn: 'Позже',
    footerText: 'KonvertFile · 100% локальная обработка в браузере',
    about: 'О сервисе',
    privacy: 'Конфиденциальность',
    terms: 'Условия',
    contact: 'Контакты',
  },
};

export function getUi(lang?: Lang) {
  return UI_TEXT[lang ?? 'en'];
}