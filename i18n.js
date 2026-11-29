/* ===================================================================
   ZAAN FARZAAN — TRILINGUAL TOGGLE ENGINE (i18n.js)
   Site chrome (nav, headings, about/contact prose etc.) is TRANSLATED
   into English or Urdu. Ghazals & Nazms (the actual poems) are
   TRANSLITERATED — the words stay Hindi/Urdu, only the script changes:
   Roman for English (item.*En fields in collection.js), Nastaliq/Urdu
   script for Urdu (computed live by ur-translit.js). This file only
   drives: language state, the toggle button, translating every
   [data-en]/[data-ur] element on the page, and a small shared string
   table for JS-generated UI text (toasts, share sheet, aria-labels).
   =================================================================== */

/* ---- language state --------------------------------------------- */
var ZF_LANGS = ['hi', 'en', 'ur'];
function zfGetLang(){
  if(ZF_LANGS.indexOf(window.ZF_FORCE_LANG) !== -1){
    try{ localStorage.setItem('zf-lang', window.ZF_FORCE_LANG); }catch(e){}
    return window.ZF_FORCE_LANG;
  }
  try{
    var l = localStorage.getItem('zf-lang');
    if(ZF_LANGS.indexOf(l) !== -1) return l;
  }catch(e){}
  return 'hi';
}
window.ZF_LANG = zfGetLang();

/* ---- language-aware share URL --------------------------------------
   Keeps the address bar (and therefore anything the user shares — the
   in-page Share button, or the browser/OS's own "share this page")
   pointing at a URL that matches whatever language is on screen: the
   plain canonical URL for Hindi (default, unchanged), and a sibling
   "-en" / "-ur" file for English/Urdu. Those sibling files carry no
   content of their own — they only exist so link-preview crawlers
   (WhatsApp, Facebook, iMessage, etc., none of which run this script)
   can read correct-language og:title/og:description; for a real
   visitor they just restore this exact page in the right language.
   Hash-based ghazal/nazm routing (#id) is untouched either way.

   Landing directly on an -en/-ur URL (a shared link, a bookmark, or a
   search result — increasingly likely now that those pages are meant
   to be indexed on their own) must not be treated as if that were the
   canonical page: the suffix is stripped back off first, so the base
   this is built from is always the plain hi filename regardless of
   which language URL was actually loaded. Without this, toggling away
   from a page loaded as e.g. /support-ur.html re-suffixed that same
   "-ur.html" instead of replacing it (-> "/support-ur-en.html"), and
   switching back to Hindi never dropped the suffix at all. ----- */
function zfCanonicalBase(pathname){
  var p = (pathname === '/' || pathname === '') ? '/index.html' : pathname;
  return p.replace(/-(en|ur)\.html$/, '.html');
}
var ZF_CANONICAL_PATH = zfCanonicalBase(window.location.pathname);
/* Only these top-level pages actually ship -en.html/-ur.html sibling
   files. Individual ghazal/nazm pages and single-file utility pages
   (404, terms, refund-policy) don't have one, so their URL is left
   exactly as-is no matter what language is toggled. */
var ZF_LANG_URL_PAGES = ['index','about','contact','ebook','favorites','feedback','ghazals','nazms','profiles','support','audios'];
function zfLangUrlFor(lang){
  var m = /\/([a-z0-9-]+)\.html$/.exec(ZF_CANONICAL_PATH);
  var page = m ? m[1] : '';
  if(ZF_LANG_URL_PAGES.indexOf(page) === -1) return window.location.pathname;
  if(lang !== 'en' && lang !== 'ur') return ZF_CANONICAL_PATH;
  return ZF_CANONICAL_PATH.replace(/\.html$/, '-' + lang + '.html');
}
function zfSyncLangUrl(lang){
  try{
    if(!window.history || !window.history.replaceState) return;
    var target = zfLangUrlFor(lang);
    if(window.location.pathname === target) return;
    /* '/' and '/index.html' are the same Hindi home page and the canonical is '/':
       never rewrite the address bar from the canonical URL to /index.html. */
    if(window.location.pathname === '/' && target === '/index.html') return;
    history.replaceState(history.state, '', target + window.location.search + window.location.hash);
  }catch(e){}
}

/* ---- shared UI string table (used by app.js / collection.js) ----- */
var ZF_UI_STRINGS = {
  brandName:        { hi: 'ज़ान फ़रज़ान', en: 'Zaan Farzaan', ur: 'زان فرزان' },
  defaultKind:       { hi: 'रचना', en: 'this piece', ur: 'تحریر' },
  shareTextPrefix:   { hi: 'ज़ान फ़रज़ान की यह रचना पढ़ें — ', en: 'Read this piece by Zaan Farzaan — ', ur: 'زان فرزان کی یہ تحریر پڑھیں — ' },
  linkCopied:        { hi: 'लिंक कॉपी हो गया', en: 'Link copied', ur: 'لنک کاپی ہو گیا' },
  copyPrompt:        { hi: 'इस लिंक को कॉपी करें:', en: 'Copy this link:', ur: 'اس لنک کو کاپی کریں:' },
  downloadFailed:    { hi: 'डाउनलोड नहीं हो पाया, दोबारा कोशिश करें', en: 'Download failed, please try again', ur: 'ڈاؤن لوڈ نہیں ہو پایا، دوبارہ کوشش کریں' },
  shareAria:         { hi: 'यह रचना साझा करें', en: 'Share this piece', ur: 'یہ تحریر شیئر کریں' },
  downloadAria:      { hi: 'यह रचना इमेज के रूप में डाउनलोड करें', en: 'Download this piece as an image', ur: 'یہ تحریر تصویر کی صورت میں ڈاؤن لوڈ کریں' },
  upiIdCopied:       { hi: 'UPI ID कॉपी हो गई', en: 'UPI ID copied', ur: 'UPI ID کاپی ہو گئی' },
  favoriteAria:      { hi: 'पसंद में जोड़ें', en: 'Add to favourites', ur: 'پسند میں شامل کریں' },
  unfavoriteAria:    { hi: 'पसंद से हटाएँ', en: 'Remove from favourites', ur: 'پسند سے ہٹائیں' },
  copyAria:          { hi: 'यह रचना कॉपी करें', en: 'Copy this piece', ur: 'یہ تحریر کاپی کریں' },
  copiedToClipboard: { hi: 'शेर कॉपी हो गया', en: 'Copied to clipboard', ur: 'شعر کاپی ہو گیا' },
  copyFailed:        { hi: 'कॉपी नहीं हो पाया, दोबारा कोशिश करें', en: 'Copy failed, please try again', ur: 'کاپی نہیں ہو پایا، دوبارہ کوشش کریں' },
  galleryTag:        { hi: 'रोज़ाना पाँच शेर', en: 'Five Daily Shers', ur: 'روزانہ پانچ شعر' },
  galleryHeading:    { hi: 'आज की झलकियाँ', en: "Today's Glimpses", ur: 'آج کی جھلکیاں' },
  galleryReadMore:   { hi: 'पूरी ग़ज़ल पढ़ें', en: 'Read the full ghazal', ur: 'مکمل غزل پڑھیں' }
};
window.ZF_T = function(key){
  var entry = ZF_UI_STRINGS[key];
  if(!entry) return '';
  return entry[window.ZF_LANG] || entry.hi || '';
};

/* ---- apply translations to every static [data-en]/[data-ur] element */
function zfApplyStaticTranslations(lang){
  document.querySelectorAll('[data-en]').forEach(function(el){
    /* Skip wrapper elements that merely contain another [data-en] element
       (e.g. a button with both its own data-en AND an inner <span data-en>
       plus an <svg> icon). Only the innermost element should have its
       innerHTML replaced — doing it on the wrapper too would blow away
       the icon/markup inside it. */
    if(el.querySelector('[data-en]')) return;
    if(el.getAttribute('data-hi') === null){
      el.setAttribute('data-hi', el.innerHTML);
    }
    if(lang === 'en'){
      el.innerHTML = el.getAttribute('data-en');
    }else if(lang === 'ur' && el.getAttribute('data-ur') !== null){
      el.innerHTML = el.getAttribute('data-ur');
    }else{
      el.innerHTML = el.getAttribute('data-hi');
    }
  });
  document.querySelectorAll('[data-en-placeholder]').forEach(function(el){
    if(el.getAttribute('data-hi-placeholder') === null){
      el.setAttribute('data-hi-placeholder', el.getAttribute('placeholder') || '');
    }
    if(lang === 'en'){
      el.setAttribute('placeholder', el.getAttribute('data-en-placeholder'));
    }else if(lang === 'ur' && el.getAttribute('data-ur-placeholder') !== null){
      el.setAttribute('placeholder', el.getAttribute('data-ur-placeholder'));
    }else{
      el.setAttribute('placeholder', el.getAttribute('data-hi-placeholder'));
    }
  });
  document.querySelectorAll('[data-en-aria-label]').forEach(function(el){
    if(el.getAttribute('data-hi-aria-label') === null){
      el.setAttribute('data-hi-aria-label', el.getAttribute('aria-label') || '');
    }
    if(lang === 'en'){
      el.setAttribute('aria-label', el.getAttribute('data-en-aria-label'));
    }else if(lang === 'ur' && el.getAttribute('data-ur-aria-label') !== null){
      el.setAttribute('aria-label', el.getAttribute('data-ur-aria-label'));
    }else{
      el.setAttribute('aria-label', el.getAttribute('data-hi-aria-label'));
    }
  });
  /* internal nav / in-page links: keep them pointed at the sibling page
     in whichever language is currently on screen (index.html <-> index-en.html
     <-> index-ur.html etc.), so clicking around the site — and a search
     engine crawling the rendered page — never gets bounced back to the
     Hindi page from an English/Urdu one. */
  document.querySelectorAll('[data-en-href]').forEach(function(el){
    if(el.getAttribute('data-hi-href') === null){
      el.setAttribute('data-hi-href', el.getAttribute('href') || '');
    }
    if(lang === 'en'){
      el.setAttribute('href', el.getAttribute('data-en-href'));
    }else if(lang === 'ur' && el.getAttribute('data-ur-href') !== null){
      el.setAttribute('href', el.getAttribute('data-ur-href'));
    }else{
      el.setAttribute('href', el.getAttribute('data-hi-href'));
    }
  });
}

var ZF_LANG_LABELS = {
  hi: 'हिंदी में बदलें',
  en: 'Switch to English',
  ur: 'اردو میں بدلیں'
};

function zfUpdateToggleUI(lang){
  var btn = document.getElementById('lang-toggle');
  if(!btn) return;
  btn.classList.remove('is-en', 'is-ur', 'is-hi');
  btn.classList.add('is-' + lang);
  var idx = ZF_LANGS.indexOf(lang);
  var nextLang = ZF_LANGS[(idx + 1) % ZF_LANGS.length];
  btn.setAttribute('aria-label', (ZF_LANG_LABELS[nextLang] || '') + ' / ' + (ZF_LANG_LABELS[lang] || ''));
  btn.querySelectorAll('.lang-opt').forEach(function(opt){
    var isActive = opt.getAttribute('data-lang-option') === lang;
    opt.classList.toggle('active', isActive);
    opt.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
}

/* v77: the heavy Nastaliq (Urdu) font is only fetched when Urdu is actually shown (the -ur pages keep it in their <head>) */
function zfEnsureUrduFont(){
  try{
    if(document.getElementById('zf-ur-font') || document.querySelector('link[href*="Noto+Nastaliq+Urdu"]')) return;
    var l = document.createElement('link'); l.id = 'zf-ur-font'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&display=swap';
    document.head.appendChild(l);
  }catch(e){}
}

function zfApplyLang(lang){
  if(lang === 'ur') zfEnsureUrduFont();
  zfApplyStaticTranslations(lang);
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'ur' ? 'rtl' : 'ltr');
  document.body.classList.toggle('lang-en', lang === 'en');
  document.body.classList.toggle('lang-ur', lang === 'ur');
  zfUpdateToggleUI(lang);
  if(typeof window.ZF_rerenderCollection === 'function'){
    window.ZF_rerenderCollection();
  }
  zfSyncLangUrl(lang);
}

function zfSetLang(lang){
  try{ localStorage.setItem('zf-lang', lang); }catch(e){}
  window.ZF_LANG = lang;
  zfApplyLang(lang);
}

function zfNextLang(){
  var idx = ZF_LANGS.indexOf(window.ZF_LANG);
  return ZF_LANGS[(idx + 1) % ZF_LANGS.length];
}

/* ---- init: runs immediately (script sits at the end of body, so
   the whole page is already parsed by the time this executes) ----- */
(function zfInit(){
  zfApplyLang(window.ZF_LANG);

  var btn = document.getElementById('lang-toggle');
  if(btn){
    btn.addEventListener('click', function(){
      zfSetLang(zfNextLang());
    });
    btn.querySelectorAll('.lang-opt').forEach(function(opt){
      opt.addEventListener('click', function(e){
        e.stopPropagation();
        var chosen = opt.getAttribute('data-lang-option');
        if(chosen) zfSetLang(chosen);
      });
    });
  }

  /* reveal body now that the correct language is painted (avoids a
     flash of Hindi content when English/Urdu was the saved preference) */
  document.documentElement.classList.remove('zf-en-init');
  document.documentElement.classList.remove('zf-ur-init');
})();
