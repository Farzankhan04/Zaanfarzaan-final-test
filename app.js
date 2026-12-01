/* NEWSLETTER SWITCH — put your Buttondown username between the quotes (the last part of
   buttondown.com/<username>) and upload this file. Until it is filled in, no newsletter box
   is shown anywhere, so nobody ever sees a form that does not work. */
window.ZF_NEWSLETTER_USERNAME = 'Zaanfarzaan';

/* SPLASH CLEANUP — the opening "Zaan Farzaan" splash (see #zf-splash in
   style.css and the top of <body> on every page) shows and hides itself
   on a pure CSS animation, so the page works even if this script is
   blocked. This just removes the element once that animation ends, so
   it isn't left sitting invisibly in the DOM. */
(function(){
  var splash = document.getElementById('zf-splash');
  if(!splash) return;
  splash.addEventListener('animationend', function(){
    if(splash.parentNode) splash.parentNode.removeChild(splash);
  });
})();

/* SCROLL PERF FLAG — adds .is-scrolling to <html> while the page is
   actively being scrolled and removes it ~200ms after scrolling stops.
   style.css uses this to pause the nav's backdrop-blur and the
   poem-card background drift (see "Smooth-scroll perf" there), which is
   what was making scroll feel stuttery, especially on ghazal/nazm pages.
   Passive + a single trailing timeout, so this adds no real cost of its
   own on the scroll path. */
(function(){
  var root = document.documentElement, t = null;
  window.addEventListener('scroll', function(){
    if(!root.classList.contains('is-scrolling')) root.classList.add('is-scrolling');
    clearTimeout(t);
    t = setTimeout(function(){ root.classList.remove('is-scrolling'); }, 200);
  }, {passive:true});
})();

/* SIGNATURE FLOURISH — a small pen-nib traces the stroke beneath the
   poet's name on the homepage hero, then stops and stays right where
   the line ends (see .signature-flourish/.sig-line/.sig-pen in
   style.css). Driven by requestAnimationFrame rather than a plain CSS
   animation so the pen's position + rotation and the line's own
   reveal are always computed from the exact same "how far along the
   path" number, frame by frame — a separate CSS animation on each
   couldn't guarantee they'd stay perfectly in step. Runs once; skipped
   under prefers-reduced-motion, where the CSS above already shows the
   finished line with the pen parked at the end, no animation. */
(function(){
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var svg = document.querySelector('.signature-flourish');
  if(!svg) return;
  var line = svg.querySelector('.sig-line');
  var pen = svg.querySelector('.sig-pen');
  if(!line || !pen) return;

  var total = line.getTotalLength();
  line.style.strokeDasharray = total;
  line.style.strokeDashoffset = total;

  var DURATION = 1150, DELAY = 1000, startTime = null;
  function easeOutCubic(t){ return 1 - Math.pow(1 - t, 3); }

  function frame(ts){
    if(startTime === null) startTime = ts;
    var elapsed = ts - startTime - DELAY;
    if(elapsed < 0){ requestAnimationFrame(frame); return; }
    var t = Math.min(elapsed / DURATION, 1);
    var dist = easeOutCubic(t) * total;
    line.style.strokeDashoffset = total - dist;
    pen.style.opacity = 1;
    var pt = line.getPointAtLength(dist);
    var behind = line.getPointAtLength(Math.max(0, dist - 0.6));
    var angle = Math.atan2(pt.y - behind.y, pt.x - behind.x) * 180 / Math.PI;
    pen.setAttribute('transform', 'translate(' + pt.x + ',' + pt.y + ') rotate(' + angle + ')');
    if(t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* NAV: mobile toggle + active link highlight */
(function(){
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  if(toggle && links){
    /* v54: the menu opens as a full-screen panel under the header, page scroll is locked while it is open */
    var navEl = document.querySelector('nav');
    var sizeMenu = function(){ if(links.classList.contains('open') && navEl) links.style.height = Math.max(240, window.innerHeight - navEl.getBoundingClientRect().height) + 'px'; };
    var setMenu = function(open){
      links.classList.toggle('open', open); toggle.classList.toggle('is-open', open);
      document.documentElement.classList.toggle('zf-menu-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if(open){ Array.prototype.forEach.call(links.children, function(c, i){ c.style.setProperty('--i', i); }); sizeMenu(); links.scrollTop = 0; }
      else { links.style.height = ''; }
    };
    toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-controls', 'nav-links');
    toggle.addEventListener('click', function(){ setMenu(!links.classList.contains('open')); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && links.classList.contains('open')) setMenu(false); });
    window.addEventListener('resize', function(){ if(window.innerWidth > 1100) setMenu(false); else sizeMenu(); });
    window.addEventListener('pageshow', function(){ if(links.classList.contains('open')) setMenu(false); });
    document.addEventListener('touchmove', function(e){ if(links.classList.contains('open') && !links.contains(e.target)) e.preventDefault(); }, {passive:false});
  }
  /* v68: EXPLORE (the Instagram-style feed) — added right after Home; the bottom bar below is built from this link too. */
  (function(){
    var home = document.querySelector('.navlinks a[data-page="home"]');
    if(home && !document.querySelector('.navlinks a[data-page="explore"]')){
      var cur = window.ZF_LANG, suf = cur === 'en' ? '-en' : (cur === 'ur' ? '-ur' : '');
      var a = document.createElement('a');
      a.href = 'explore' + suf + '.html'; a.setAttribute('data-page', 'explore');
      a.setAttribute('data-hi-href', 'explore.html'); a.setAttribute('data-en-href', 'explore-en.html'); a.setAttribute('data-ur-href', 'explore-ur.html');
      a.setAttribute('data-hi', 'एक्सप्लोर'); a.setAttribute('data-en', 'Explore'); a.setAttribute('data-ur', 'ایکسپلور');
      a.textContent = cur === 'en' ? 'Explore' : (cur === 'ur' ? 'ایکسپلور' : 'एक्सप्लोर');
      home.parentNode.insertBefore(a, home.nextSibling);
    }
  })();
  /* v72: KHAT (a sher as a letter) — one page for all three languages, so every language's link goes to khat.html. It sits in the "More" group. */
  (function(){
    var anchor = document.querySelector('.navlinks a[data-page="explore"]') || document.querySelector('.navlinks a[data-page="home"]');
    if(anchor && !document.querySelector('.navlinks a[data-page="khat"]')){
      var cur = window.ZF_LANG, a = document.createElement('a');
      a.href = 'khat.html'; a.setAttribute('data-page', 'khat'); a.setAttribute('data-hi-href', 'khat.html'); a.setAttribute('data-en-href', 'khat.html'); a.setAttribute('data-ur-href', 'khat.html');
      a.setAttribute('data-hi', 'ख़त'); a.setAttribute('data-en', 'Letter'); a.setAttribute('data-ur', 'خط');
      a.textContent = cur === 'en' ? 'Letter' : (cur === 'ur' ? 'خط' : 'ख़त');
      anchor.parentNode.insertBefore(a, anchor.nextSibling);
    }
  })();
  /* Sher Wall link — added here so none of the 50+ pages has to be edited. */
  (function(){
    var aud = document.querySelector('.navlinks a[data-page="audios"]');
    if(aud && !document.querySelector('.navlinks a[data-page="ashaar"]')){
      var cur = window.ZF_LANG, suf = cur === 'en' ? '-en' : (cur === 'ur' ? '-ur' : '');
      var a = document.createElement('a');
      a.href = 'ashaar' + suf + '.html'; a.setAttribute('data-page', 'ashaar');
      a.setAttribute('data-hi-href', 'ashaar.html'); a.setAttribute('data-en-href', 'ashaar-en.html'); a.setAttribute('data-ur-href', 'ashaar-ur.html');
      a.setAttribute('data-hi', "अश'आर"); a.setAttribute('data-en', "Ash'aar"); a.setAttribute('data-ur', 'اشعار');
      a.textContent = cur === 'en' ? "Ash'aar" : (cur === 'ur' ? 'اشعار' : "अश'आर");
      aud.parentNode.insertBefore(a, aud);
    }
  })();
  /* v53: "More" dropdown. The 5 secondary links (+ Explore) tuck into one menu so the top bar stays short.
     Built here so no page needs its nav edited. In the hamburger menu (<=1100px) CSS shows them as a flat list again. */
  (function(){
    var nl = document.getElementById('nav-links'); if(!nl || nl.querySelector('.nav-more')) return;
    var cur = window.ZF_LANG, suf = cur === 'en' ? '-en' : (cur === 'ur' ? '-ur' : '');
    var items = [];
    ['ebook','profiles','feedback','support'].forEach(function(p){
      var a = nl.querySelector(':scope > a[data-page="' + p + '"]'); if(a) items.push(a);
    });
    var favA = nl.querySelector(':scope > a.nav-fav'); if(favA) items.push(favA);
    /* v70: Explore and Moods live in "More" (not in the main menu) — they come first in the list */
    var first = [];
    ['explore','khat','moods'].forEach(function(p){ var a = nl.querySelector(':scope > a[data-page="' + p + '"]'); if(a) first.push(a); });
    items = items.concat(first);
    if(items.length < 2) return;
    var ex = document.createElement('a');
    ex.href = 'play' + suf + '.html'; ex.setAttribute('data-page', 'play');      /* v68: the old "Explore" page (game, quiz, badges, favourites) is now "Play"; Explore is the new feed */
    ex.setAttribute('data-hi-href', 'play.html'); ex.setAttribute('data-en-href', 'play-en.html'); ex.setAttribute('data-ur-href', 'play-ur.html');
    ex.setAttribute('data-hi', 'खेल'); ex.setAttribute('data-en', 'Play'); ex.setAttribute('data-ur', 'کھیل');
    ex.textContent = cur === 'en' ? 'Play' : (cur === 'ur' ? 'کھیل' : 'खेल');
    var wrap = document.createElement('div'); wrap.className = 'nav-more';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'nav-more-btn';
    btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('data-hi', 'और'); btn.setAttribute('data-en', 'More'); btn.setAttribute('data-ur', 'مزید');
    btn.textContent = cur === 'en' ? 'More' : (cur === 'ur' ? 'مزید' : 'और');
    var menu = document.createElement('div'); menu.className = 'nav-more-menu';
    wrap.appendChild(btn); wrap.appendChild(menu);
    var contactA = nl.querySelector(':scope > a[data-page="contact"]');
    if(contactA){ if(contactA.nextSibling) nl.insertBefore(wrap, contactA.nextSibling); else nl.appendChild(wrap); } else { nl.insertBefore(wrap, items[0]); }
    first.forEach(function(a){ menu.appendChild(a); });
    menu.appendChild(ex);
    items.forEach(function(a){ if(first.indexOf(a) < 0) menu.appendChild(a); });
    function setOpen(v){ wrap.classList.toggle('open', v); btn.setAttribute('aria-expanded', v ? 'true' : 'false'); }
    btn.addEventListener('click', function(e){ e.stopPropagation(); setOpen(!wrap.classList.contains('open')); });
    document.addEventListener('click', function(e){ if(!wrap.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') setOpen(false); });
    var here0 = document.body.getAttribute('data-page');
    if(here0 === 'play' || items.some(function(a){ return a.getAttribute('data-page') === here0; })) btn.classList.add('active');
  })();
  const here = document.body.getAttribute('data-page');
  document.querySelectorAll('.navlinks a').forEach(function(a){
    if(a.getAttribute('data-page') === here) a.classList.add('active');
  });
})();

/* REVEAL ON SCROLL — .reveal covers the original home page elements;
   the extra selectors extend the exact same fade-up-once-visible
   treatment to the rest of the site (about/contact/support pages, the
   footer) without needing that class added to every page by hand. */
(function(){
  const revealEls = document.querySelectorAll('.reveal, .about-page, .contact-page, .support-page, footer.site-footer');
  const io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, {threshold:0});   /* v75: 0, not 0.1 - on a long page (Privacy, Terms, Refund) 10% of the block is taller than the screen, so it never counted as visible and the page stayed blank until you scrolled */
  revealEls.forEach(function(el){ io.observe(el); });
})();

/* TOAST */
function showToast(msg){
  let toast = document.getElementById('site-toast');
  if(!toast){
    toast = document.createElement('div');
    toast.id = 'site-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(function(){ toast.classList.remove('show'); }, 2200);
}

/* SHARE LINKS - by default a shared ghazal/nazm points at that poem's own page
   (ghazal-N.html / nazm-N.html): WhatsApp/Instagram previews then show the poem itself,
   and the link counts for that page in Google. Set ZF_SHARE_STANDALONE to false to go
   back to the old behaviour (a #hash link that opens the poem inside the list page). */
window.ZF_SHARE_STANDALONE = true;
window.zfStandaloneUrl = function(id){
  if(window.ZF_SHARE_STANDALONE && /^(ghazal|nazm)-\d+$/.test(id)){
    return window.location.origin + '/' + id + '.html';
  }
  return null;
};

/* SHARE */
function shareCard(card){
  const kindEl = card.querySelector('.kind');
  const kindText = kindEl ? kindEl.textContent.trim() : window.ZF_T('defaultKind');
  const url = window.zfStandaloneUrl(card.id) || (window.location.origin + window.location.pathname + '#' + card.id);
  const shareData = { title: window.ZF_T('brandName') + ' — ' + kindText, text: window.ZF_T('shareTextPrefix') + kindText, url: url };
  if(navigator.share){
    navigator.share(shareData).catch(function(){});
  } else if(navigator.clipboard){
    navigator.clipboard.writeText(url).then(function(){ showToast(window.ZF_T('linkCopied')); }).catch(function(){ window.prompt(window.ZF_T('copyPrompt'), url); });
  } else {
    window.prompt(window.ZF_T('copyPrompt'), url);
  }
}

/* DOWNLOAD AS IMAGE */
const shareIconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><line x1="8.3" y1="10.6" x2="15.6" y2="6.4"/><line x1="8.3" y1="13.4" x2="15.6" y2="17.6"/></svg>';
const downloadIconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/></svg>';
const heartIconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>';
const copyIconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="1.5"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';

/* COPY AS TEXT — pulls the plain-text lines out of a .manuscript card
   (same verse source buildExportCard reads) and puts them on the
   clipboard, signed the same way a shared link is. Same fallback chain
   as shareCard/copyUpiId for browsers without the Clipboard API. */
function cardPlainText(card){
  const verses = card.querySelectorAll('.verse');
  const lines = [];
  /* A nazm's verses are plain '.verse.nazm-line' blocks (one line each, no '.line' spans),
     and the nazm title sits in an <h3>. A ghazal's verses are couplets made of '.line' spans. */
  const isNazm = card.querySelector('.nazm-line') !== null;
  const titleEl = card.querySelector('h3');
  if(isNazm && titleEl){ lines.push(titleEl.textContent.trim()); lines.push(''); }
  verses.forEach(function(v, i){
    const spans = v.querySelectorAll('.line');
    if(spans.length){
      if(i > 0) lines.push('');
      spans.forEach(function(l){ lines.push(l.textContent.trim()); });
    } else {
      lines.push(v.textContent.trim());
    }
  });
  const brandName = window.ZF_T('brandName');
  return lines.join('\n') + '\n\n— ' + brandName + '\nzaanfarzaan.site';
}
/* Clipboard helper: modern Clipboard API first; if the browser refuses it (some in-app
   browsers / WebViews do) fall back to the old select-and-copy trick, and only then to a
   prompt box. Used by the poem 'Copy text' button and the homepage sher 'Copy text' button. */
window.zfCopyText = function(text, done){
  function legacyCopy(){
    try{
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
      document.body.appendChild(ta);
      ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
      const okCopy = document.execCommand('copy');
      document.body.removeChild(ta);
      return okCopy;
    }catch(e){ return false; }
  }
  function fallback(){
    if(legacyCopy()) done();
    else window.prompt(window.ZF_T('copyPrompt'), text);
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done).catch(fallback);
  } else {
    fallback();
  }
};
function copyCardText(card, btn){
  const text = cardPlainText(card);
  function done(){
    showToast(window.ZF_T('copiedToClipboard'));
    if(btn){ btn.classList.add('copied'); setTimeout(function(){ btn.classList.remove('copied'); }, 1600); }
  }
  window.zfCopyText(text, done);
}

/* FAVORITES — a private "पसंद" list, stored only on this device. Shared
   key/format with the reading-progress tracker's id style ('ghazal-5',
   'nazm-3'), so the My Favorites page can look each id straight up in
   GHAZAL_ITEMS / NAZM_ITEMS. */
var ZF_FAV_KEY = 'zf-favorite-poems';
function zfGetFavorites(){
  try{ return JSON.parse(localStorage.getItem(ZF_FAV_KEY) || '[]'); }catch(e){ return []; }
}
function zfIsFavorite(id){ return zfGetFavorites().indexOf(id) !== -1; }
function zfToggleFavorite(id){
  var favs = zfGetFavorites();
  var idx = favs.indexOf(id);
  if(idx === -1) favs.push(id); else favs.splice(idx, 1);
  try{ localStorage.setItem(ZF_FAV_KEY, JSON.stringify(favs)); }catch(e){}
  if(typeof window.ZF_onFavoriteToggled === 'function') window.ZF_onFavoriteToggled(id);
  return idx === -1; /* true if it just became a favorite */
}
window.ZF_isFavorite = zfIsFavorite;
window.ZF_toggleFavorite = zfToggleFavorite;

/* INK-SEAL POP — a small ripple played once on a favorite button right
   when a poem is freshly favorited (see style.css .seal-pop). Removing
   then re-adding the class (with a reflow in between) lets it replay
   on repeated favorite/unfavorite/favorite clicks, not just the first. */
function zfSealPop(btn){
  if(!btn) return;
  btn.classList.remove('seal-pop');
  void btn.offsetWidth;
  btn.classList.add('seal-pop');
}
window.ZF_sealPop = zfSealPop;

function buildExportCard(card){
  const kindEl = card.querySelector('.kind');
  const titleEl = card.querySelector('h3');
  const verses = card.querySelectorAll('.verse');

  const wrap = document.createElement('div');
  wrap.className = 'export-card';

  const kindDiv = document.createElement('div');
  kindDiv.className = 'export-kind';
  /* "Ghazal · #12" -> "Ghazal" — drop the catalog number for the
     shared image, keep it on the live page (untouched above). */
  kindDiv.textContent = kindEl ? kindEl.textContent.trim().split('·')[0].trim() : '';
  wrap.appendChild(kindDiv);

  if(titleEl){
    const h = document.createElement('div');
    h.className = 'export-title';
    h.textContent = titleEl.textContent.trim();
    wrap.appendChild(h);
  }

  const body = document.createElement('div');
  body.className = 'export-body';
  verses.forEach(function(v){
    const clone = v.cloneNode(true);
    clone.className = 'export-verse' + (v.classList.contains('nazm-line') ? ' nazm-line' : '');
    body.appendChild(clone);
  });
  wrap.appendChild(body);

  const footer = document.createElement('div');
  footer.className = 'export-footer';
  footer.innerHTML = '<span class="export-brand">' + window.ZF_T('brandName') + '</span><span class="export-site">zaanfarzaan.site</span>';
  wrap.appendChild(footer);

  return wrap;
}

/* v65: html2canvas (~200 KB, only needed for the "download as image" buttons) is no longer loaded with every page — it is fetched the first
   time someone taps a download button. cb(true) when it is ready, cb(false) if it could not be loaded (offline etc.). */
window.ZF_loadH2C = (function(){
  var waiting = null;
  return function(cb){
    if(typeof window.html2canvas !== 'undefined') return cb(true);
    if(waiting){ waiting.push(cb); return; }
    waiting = [cb];
    var done = function(ok){ var q = waiting; waiting = null; q.forEach(function(f){ f(ok); }); };
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
    s.onload = function(){ done(typeof window.html2canvas !== 'undefined'); };
    s.onerror = function(){ done(false); };
    document.head.appendChild(s);
  };
})();

function downloadCard(card, btn){
  if(btn) btn.classList.add('loading');
  window.ZF_loadH2C(function(ok){
    if(!ok){ if(btn) btn.classList.remove('loading'); showToast(window.ZF_T('downloadFailed')); return; }
    downloadCardNow(card, btn);
  });
}
function downloadCardNow(card, btn){

  const stage = document.createElement('div');
  stage.className = 'export-stage';
  const exportCard = buildExportCard(card);
  stage.appendChild(exportCard);
  document.body.appendChild(stage);

  html2canvas(exportCard, { backgroundColor: '#f7f7f4', scale: 2, useCORS: true, width: 760, windowWidth: 760 }).then(function(canvas){
    document.body.removeChild(stage);
    if(btn) btn.classList.remove('loading');

    const kindEl = card.querySelector('.kind');
    const titleEl = card.querySelector('h3');
    let baseName = titleEl ? titleEl.textContent.trim() : (kindEl ? kindEl.textContent.trim() : 'zaan-farzaan');
    baseName = baseName.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '-');

    const link = document.createElement('a');
    link.download = 'zaan-farzaan-' + baseName + '.png';
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }).catch(function(){
    if(document.body.contains(stage)) document.body.removeChild(stage);
    if(btn) btn.classList.remove('loading');
    showToast(window.ZF_T('downloadFailed'));
  });
}

/* SUPPORT PAGE — copy UPI ID to clipboard (same fallback chain as shareCard) */
function copyUpiId(upiId, btn){
  function done(){
    showToast(window.ZF_T('upiIdCopied'));
    if(btn){ btn.classList.add('copied'); setTimeout(function(){ btn.classList.remove('copied'); }, 1600); }
  }
  if(navigator.clipboard){
    navigator.clipboard.writeText(upiId).then(done).catch(function(){ window.prompt(window.ZF_T('copyPrompt'), upiId); });
  } else {
    window.prompt(window.ZF_T('copyPrompt'), upiId);
  }
}

/* SUPPORT PAGE — click-to-reveal QR. Toggles a max-height class on the
   panel and an "active" class on the button; the two label spans inside
   the button (qr-show-label / qr-hide-label) are shown/hidden purely by
   that "active" class in CSS, never by touching their innerHTML — so the
   language engine's own data-en/data-ur swap on each span keeps working
   regardless of which one is currently visible. */
function toggleQr(btn){
  const panel = document.getElementById('qr-reveal');
  if(!panel) return;
  const isOpen = panel.classList.toggle('open');
  btn.classList.toggle('active', isOpen);
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}

/* Attach share + download buttons to every .manuscript card found on the page */
function attachCardActions(root){
  (root || document).querySelectorAll('.manuscript').forEach(function(card){
    if(card.querySelector('.share-btn')) return; // already attached
    const shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'share-btn';
    shareBtn.setAttribute('aria-label', window.ZF_T('shareAria'));
    shareBtn.innerHTML = shareIconSvg;
    shareBtn.addEventListener('click', function(e){ e.stopPropagation(); if(window.ZF_stat) window.ZF_stat('share', card.id); shareCard(card); });
    card.appendChild(shareBtn);

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'download-btn';
    dlBtn.setAttribute('aria-label', window.ZF_T('downloadAria'));
    dlBtn.innerHTML = downloadIconSvg;
    dlBtn.addEventListener('click', function(e){ e.stopPropagation(); if(window.ZF_stat) window.ZF_stat('download', card.id); downloadCard(card, dlBtn); });
    card.appendChild(dlBtn);

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'copy-btn';
    copyBtn.setAttribute('aria-label', window.ZF_T('copyAria'));
    copyBtn.innerHTML = copyIconSvg;
    copyBtn.addEventListener('click', function(e){ e.stopPropagation(); if(window.ZF_stat) window.ZF_stat('copy', card.id); copyCardText(card, copyBtn); });
    card.appendChild(copyBtn);

    if(card.id){
      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = 'favorite-btn';
      favBtn.innerHTML = heartIconSvg;
      function syncFavBtn(){
        var on = zfIsFavorite(card.id);
        favBtn.classList.toggle('active', on);
        favBtn.setAttribute('aria-label', window.ZF_T(on ? 'unfavoriteAria' : 'favoriteAria'));
      }
      syncFavBtn();
      favBtn.addEventListener('click', function(e){
        e.stopPropagation();
        var justFavorited = zfToggleFavorite(card.id);
        syncFavBtn();
        if(justFavorited){ zfSealPop(favBtn); if(window.ZF_stat) window.ZF_stat('fav', card.id); }
      });
      card.appendChild(favBtn);
    }
  });
}

/* READING PROGRESS — records which ghazal/nazm a reader opened ("read" list + "where you left off"), plus visit days (streak) and
   audios played (badges). Storage-only, on this device; nothing is sent anywhere. The home page shows them (home-extras.js).
   A poem counts when it is opened as its own page (ghazal-N / nazm-N) OR inside the ghazals / nazms list view (#poem-detail). */
function zfMarkRead(id){
  if(!/^(ghazal|nazm)-\d{1,3}$/.test(id || '')) return;
  try{ localStorage.setItem('zf-last-read', JSON.stringify({id: id, t: Date.now()})); }catch(e){}
  try{
    var read = JSON.parse(localStorage.getItem('zf-read-poems') || '[]');
    if(read.indexOf(id) === -1){ read.push(id); localStorage.setItem('zf-read-poems', JSON.stringify(read)); }
  }catch(e){}
}
(function(){
  var m = window.location.pathname.match(/\/(?:(?:ghazals|nazms)\/)?(ghazal|nazm)-(\d+)\.html$/);
  if(m) zfMarkRead(m[1] + '-' + m[2]);
  var det = document.getElementById('poem-detail');
  if(det){
    var last = '';
    var scan = function(){
      var c = det.querySelector('.card.manuscript[id]');
      if(c && c.id !== last){ last = c.id; zfMarkRead(c.id); } else if(!c){ last = ''; }
    };
    new MutationObserver(scan).observe(det, {childList: true});
    scan();
  }
})();

/* VISIT DAYS — one entry per calendar day (device's local date) the site was opened; the home page turns them into a streak. */
(function(){
  try{
    var d = new Date(), key = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var days = JSON.parse(localStorage.getItem('zf-visit-days') || '[]');
    if(days.indexOf(key) === -1){ days.push(key); if(days.length > 800) days = days.slice(-800); localStorage.setItem('zf-visit-days', JSON.stringify(days)); }
  }catch(e){}
})();

/* AUDIOS HEARD — remembers which nazm audios this reader pressed play on (for the badges). */
document.addEventListener('play', function(e){
  try{
    var src = e.target && e.target.getAttribute && e.target.getAttribute('src'), m = /audio-(nazm|ghazal)-(\d+)\.mp3/.exec(src || '');
    if(!m) return;
    var heard = JSON.parse(localStorage.getItem('zf-heard-audio') || '[]'), n = parseInt(m[2], 10) + (m[1] === 'ghazal' ? 100 : 0);   /* ghazal audios are stored as 100+N */
    if(heard.indexOf(n) === -1){ heard.push(n); localStorage.setItem('zf-heard-audio', JSON.stringify(heard)); }
  }catch(err){}
}, true);

/* PAGE TRANSITIONS — a soft fade when moving between pages on this site,
   instead of the usual hard cut. Only intercepts plain left-clicks on
   same-origin links that will actually navigate the whole page (not
   "#anchor" jumps, not new-tab/modifier clicks, not links the site
   already treats specially like the lang-toggle options, which swap
   content in place rather than navigating). */
(function(){
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('click', function(e){
    if(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if(!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if(a.classList.contains('lang-opt')) return;
    var href = a.getAttribute('href') || '';
    if(!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0 || href.indexOf('upi:') === 0) return;
    var url;
    try{ url = new URL(href, window.location.href); }catch(err){ return; }
    if(url.origin !== window.location.origin) return;
    if(url.pathname === window.location.pathname && url.hash) return;
    e.preventDefault();
    document.documentElement.classList.add('zf-transitioning');
    window.setTimeout(function(){ window.location.href = url.href; }, 200);
  });
  window.addEventListener('pageshow', function(e){
    if(e.persisted){
      document.documentElement.classList.remove('zf-transitioning');
      var s = document.getElementById('zf-splash');
      if(s && s.parentNode) s.parentNode.removeChild(s);
    }
  });
})();


/* v56: APP-STYLE BOTTOM BAR (phones) — Home / Explore / Ghazals / Nazms / Audio. Built from the header links so hrefs and languages always match. */
(function(){
  if(/admin-comments/.test(location.pathname)) return;
  var nl = document.getElementById('nav-links'); if(!nl) return;
  var S = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">';
  var ICON = {
    home:    S + '<path class="f" d="M4 11.4 12 4.2l8 7.2V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path class="cut" d="M10 20.5v-5h4v5"/></svg>',
    ghazals: S + '<path class="f" d="M12 6.6C10.3 5.4 8 5.1 4.5 5.1v12.4c3.5 0 5.8.4 7.5 1.7 1.7-1.3 4-1.7 7.5-1.7V5.1c-3.5 0-5.8.3-7.5 1.5z"/><path class="cut" d="M12 6.6v12.6"/></svg>',
    nazms:   S + '<path class="f" d="M19.6 4.4c-6.6-.5-11.1 3-11.8 9.3L6 19.6l5.4-1.8c5.2-1.3 8.2-5.7 8.2-13.4z"/><path class="cut" d="M6 19.6l6.6-7.7"/></svg>',
    explore: S + '<circle class="f" cx="12" cy="12" r="8.3"/><path class="cut" d="M15.9 8.1l-2.1 5.7-5.7 2.1 2.1-5.7z"/></svg>',
    audios:  S + '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect class="f" x="3.4" y="13.4" width="4.2" height="6.8" rx="1.7"/><rect class="f" x="16.4" y="13.4" width="4.2" height="6.8" rx="1.7"/></svg>'
  };
  var DICT = { home:{hi:'होम',en:'Home',ur:'ہوم'}, explore:{hi:'एक्सप्लोर',en:'Explore',ur:'ایکسپلور'}, ghazals:{hi:'ग़ज़लें',en:'Ghazals',ur:'غزلیں'}, nazms:{hi:'नज़्में',en:'Nazms',ur:'نظمیں'}, audios:{hi:'ऑडियो',en:'Audio',ur:'آڈیو'} };
  var bar = document.createElement('div'); bar.className = 'zf-bn'; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'Primary');
  var cur = document.body.getAttribute('data-page'), n = 0;
  ['home','explore','ghazals','nazms','audios'].forEach(function(p){
    var src = nl.querySelector('a[data-page="' + p + '"]'); if(!src) return;
    var a = document.createElement('a'); a.href = src.getAttribute('href'); a.setAttribute('data-page', p);
    ['data-hi-href','data-en-href','data-ur-href'].forEach(function(k){ if(src.hasAttribute(k)) a.setAttribute(k, src.getAttribute(k)); });
    a.innerHTML = ICON[p] + '<span></span>';
    var sp = a.querySelector('span');
    ['hi','en','ur'].forEach(function(l){ sp.setAttribute('data-' + l, src.getAttribute('data-' + l) || DICT[p][l]); });
    sp.textContent = (src.textContent || '').trim() || DICT[p].en;
    if(p === cur){ a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
    bar.appendChild(a); n++;
  });
  if(!n) return;
  document.body.appendChild(bar);
  document.documentElement.classList.add('zf-has-bn');
  /* hide the bar while the on-screen keyboard is open (comment / email boxes) */
  function isText(t){ return t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !/^(range|checkbox|radio|button|submit)$/.test(t.type || ''); }
  document.addEventListener('focusin', function(e){ if(isText(e.target)) document.documentElement.classList.add('zf-kb'); });
  document.addEventListener('focusout', function(){ setTimeout(function(){ if(!isText(document.activeElement)) document.documentElement.classList.remove('zf-kb'); }, 80); });
})();

/* NAV CARDS — gentle tilt toward the cursor, desktop/mouse only. */
(function(){
  if(!window.matchMedia || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  document.querySelectorAll('.nav-card').forEach(function(card){
    card.addEventListener('mousemove', function(e){
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(700px) rotateX(' + (py * -6) + 'deg) rotateY(' + (px * 6) + 'deg) translateY(-2px)';
    });
    card.addEventListener('mouseleave', function(){ card.style.transform = ''; });
  });
})();

/* COUNT-UP — animates any [data-count] number upward once it scrolls
   into view (used by the homepage stat strip). */
(function(){
  var els = document.querySelectorAll('.stat-num[data-count]');
  if(!els.length) return;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(!entry.isIntersecting) return;
      io.unobserve(entry.target);
      var target = parseInt(entry.target.getAttribute('data-count'), 10) || 0;
      var start = null;
      var duration = 1100;
      function step(ts){
        if(start === null) start = ts;
        var progress = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        entry.target.textContent = Math.round(eased * target);
        if(progress < 1) requestAnimationFrame(step);
        else entry.target.textContent = target;
      }
      requestAnimationFrame(step);
    });
  }, {threshold:0.4});
  els.forEach(function(el){ io.observe(el); });
})();

/* QUILL TRAIL — a soft trail of ink-blot marks follows the cursor as it
   moves, like a dipped quill dragged lightly across the page (see
   style.css .ink-trail-dot). Desktop/mouse only — same gate as the
   nav-card tilt effect above — and skipped entirely under
   prefers-reduced-motion, so the listener is never even attached on
   touch devices or when motion is turned down. A new dot only spawns
   once the cursor has actually moved a small distance, so the trail's
   density follows how fast someone is moving the mouse rather than
   how often the browser fires the event. */
(function(){
  if(!window.matchMedia || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var lastX = null, lastY = null, liveDots = 0;
  var MIN_DIST = 24, MAX_DOTS = 16;

  function spawnDot(x, y, size){
    if(liveDots >= MAX_DOTS) return;
    liveDots++;
    var dot = document.createElement('div');
    dot.className = 'ink-trail-dot';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.left = x + 'px';
    dot.style.top = y + 'px';
    dot.style.width = size + 'px';
    dot.style.height = size + 'px';
    document.body.appendChild(dot);
    dot.addEventListener('animationend', function(){
      if(dot.parentNode) dot.parentNode.removeChild(dot);
      liveDots--;
    });
  }

  document.addEventListener('mousemove', function(e){
    if(lastX === null){ lastX = e.clientX; lastY = e.clientY; return; }
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    if((dx*dx + dy*dy) < MIN_DIST*MIN_DIST) return;
    lastX = e.clientX; lastY = e.clientY;
    spawnDot(e.clientX, e.clientY, 6 + Math.random()*7);
  });
})();


/* NEWSLETTER — "new ghazal/nazm in your inbox" box. Uses Buttondown's plain HTML form endpoint
   (no tracking script, no API key). Shown on: home, and under a ghazal / nazm while it is being read
   (ghazal-N / nazm-N pages and the open poem on the list pages) — nowhere else. It needs window.ZF_NEWSLETTER_USERNAME (top of this file); with it
   empty nothing is added. Text follows the site language via the same data-en/data-ur
   mechanism as the rest of the site (i18n.js). */
(function(){
  var USER = String(window.ZF_NEWSLETTER_USERNAME || '').trim();
  if(!/^[A-Za-z0-9._-]+$/.test(USER)) return;
  var page = document.body && document.body.getAttribute('data-page');
  if(['home','ghazals','nazms'].indexOf(page) === -1) return;
  var main = document.querySelector('main');
  if(!main || document.getElementById('zf-newsletter')) return;

  var T = {
    tag:   {hi:"Newsletter", en:"Newsletter", ur:"Newsletter"},
    h2:    {hi:"नई ग़ज़लें, नज़्में और ऑडियो सीधे इनबॉक्स में", en:"New Ghazals, Nazms & Audios, in Your Inbox", ur:"نئی غزلیں، نظمیں اور آڈیو، سیدھے ان باکس میں"},
    p:     {hi:"जब भी कोई नई ग़ज़ल, नज़्म या ऑडियो आए, सबसे पहले ईमेल पर पाएँ। कोई स्पैम नहीं।", en:"Get every new ghazal, nazm or audio by email as soon as it is published. No spam.", ur:"جب بھی کوئی نئی غزل، نظم یا آڈیو آئے، سب سے پہلے ای میل پر پائیں۔ کوئی اسپیم نہیں۔"},
    ph:    {hi:"आपका ईमेल", en:"Your email", ur:"آپ کا ای میل"},
    btn:   {hi:"सब्सक्राइब करें", en:"Subscribe", ur:"سبسکرائب کریں"},
    note:  {hi:"आपका ईमेल सिर्फ़ नई रचनाओं और ऑडियो की सूचना भेजने के लिए इस्तेमाल होगा। जब चाहें अनसब्सक्राइब कर सकते हैं।", en:"Your email is used only to tell you about new poems and audios. Unsubscribe any time.", ur:"آپ کا ای میل صرف نئی تخلیقات اور آڈیو کی اطلاع بھیجنے کے لیے استعمال ہوگا۔ جب چاہیں ان سبسکرائب کر سکتے ہیں۔"},
    share: {hi:"WhatsApp पर शेयर करें", en:"Share on WhatsApp", ur:"WhatsApp پر شیئر کریں"},
    msg:   {hi:"नमस्ते! ज़ान फ़रज़ान की नई ग़ज़लें, नज़्में और ऑडियो अब सीधे आपके ईमेल पर भी। जैसे ही कुछ नया आए, सबसे पहले आपको मिलेगा। यहाँ से सब्सक्राइब करें:", en:"Hello! Zaan Farzaan’s new ghazals, nazms and audios now also reach you directly by email. As soon as something new is out, you get it first. Subscribe here:", ur:"السلام علیکم! زان فرزان کی نئی غزلیں، نظمیں اور آڈیو اب سیدھے آپ کے ای میل پر بھی۔ جیسے ہی کچھ نیا آئے، سب سے پہلے آپ کو ملے گا۔ یہاں سے سبسکرائب کریں:"},
    thanks:{hi:"शुक्रिया! पुष्टि के लिए अपने ईमेल में भेजे गए लिंक पर क्लिक कर दें।", en:"Thank you! Please click the link that was just emailed to you to confirm.", ur:"شکریہ! تصدیق کے لیے اپنے ای میل میں بھیجے گئے لنک پر کلک کر دیں۔"}
  };
  function d(k){ return 'data-en="'+T[k].en+'" data-ur="'+T[k].ur+'"'; }

  var css = document.createElement('style');
  css.textContent =
    '.zf-newsletter{max-width:640px;margin:4vh auto 6vh;padding:0 6vw;}' +
    '.zf-nl-box{border:1px solid rgba(var(--zf-rgb),.12);border-radius:10px;padding:2.2rem 1.8rem;text-align:center;' +
      'background:linear-gradient(160deg,rgba(var(--zf-rgb),.08),rgba(var(--zf-rgb),.03));box-shadow:0 14px 34px rgba(0,0,0,.18);}' +
    '.zf-nl-tag{color:var(--rose);text-transform:uppercase;letter-spacing:.3em;font-size:.72rem;font-family:"Lora",serif;font-weight:600;margin-bottom:.5rem;}' +
    '.zf-nl-box h2{color:var(--gold-soft);font-size:clamp(1.35rem,3.6vw,1.75rem);font-weight:700;line-height:1.45;margin-bottom:.6rem;' +
      'font-family:"Cormorant Garamond","Noto Serif Devanagari",serif;}' +
    'body.lang-ur .zf-nl-box h2{font-family:"Noto Nastaliq Urdu",serif;line-height:1.9;}' +
    '.zf-nl-box p{color:var(--text-muted);font-size:.98rem;line-height:1.7;margin:0 auto 1.2rem;max-width:480px;}' +
    '.zf-nl-form{display:flex;gap:.6rem;max-width:480px;margin:0 auto;}' +
    '.zf-nl-form input[type=email]{flex:1;min-width:0;padding:.75rem .95rem;border-radius:8px;border:1px solid rgba(var(--zf-rgb),.18);' +
      'background:var(--ink-deep);color:var(--text-light);font-size:1rem;font-family:inherit;}' +
    '.zf-nl-form input[type=email]:focus{outline:2px solid var(--gold);outline-offset:1px;}' +
    '.zf-nl-form button{padding:.75rem 1.3rem;border-radius:8px;border:0;cursor:pointer;background:var(--gold-soft);color:var(--ink);' +
      'font-weight:700;font-size:.95rem;font-family:inherit;white-space:nowrap;}' +
    '.zf-nl-form button:hover{opacity:.85;}' +
    '.zf-nl-box .zf-nl-note{font-size:.8rem;color:var(--text-muted);margin:.9rem auto 0;opacity:.85;}' +
    '.zf-nl-thanks{color:var(--gold-soft);font-size:1.05rem;line-height:1.7;margin:.4rem auto 0;}' +
    '.zf-nl-share{display:inline-block;margin-top:.9rem;color:var(--gold-soft);font-size:.88rem;text-decoration:none;border:1px solid rgba(var(--zf-rgb),.2);border-radius:999px;padding:.38rem 1rem;}' +
    '.zf-nl-share:hover{border-color:var(--gold-soft);background:rgba(var(--zf-rgb),.12);}' +
    '@media (max-width:520px){.zf-nl-form{flex-direction:column;}.zf-nl-box{padding:1.8rem 1.2rem;}}';
  document.head.appendChild(css);

  var sec = document.createElement('section');
  sec.id = 'zf-newsletter';
  sec.className = 'zf-newsletter';
  sec.innerHTML =
    '<div class="zf-nl-box">' +
      '<div class="zf-nl-tag">Newsletter</div>' +
      '<h2 '+d('h2')+'>'+T.h2.hi+'</h2>' +
      '<p '+d('p')+'>'+T.p.hi+'</p>' +
      '<form class="zf-nl-form" action="https://buttondown.com/api/emails/embed-subscribe/'+USER+'" method="post" target="_blank">' +
        '<input type="email" name="email" required autocomplete="email" placeholder="'+T.ph.hi+'" ' +
          'data-en-placeholder="'+T.ph.en+'" data-ur-placeholder="'+T.ph.ur+'" ' +
          'aria-label="'+T.ph.hi+'" data-en-aria-label="'+T.ph.en+'" data-ur-aria-label="'+T.ph.ur+'">' +
        '<input type="hidden" name="embed" value="1">' +
        '<button type="submit" '+d('btn')+'>'+T.btn.hi+'</button>' +
      '</form>' +
      '<div class="zf-nl-thanks" hidden '+d('thanks')+'>'+T.thanks.hi+'</div>' +
      '<p class="zf-nl-note" '+d('note')+'>'+T.note.hi+'</p>' +
      '<a class="zf-nl-share" href="#" rel="noopener" '+d('share')+'>'+T.share.hi+'</a>' +
    '</div>';

  /* placement: home = above "Meet the Poet"; ghazal/nazm pages = under the open poem (after related list);
     list pages with no poem open = not shown */
  /* v55: poem pages insert this box AFTER the page has loaded (when a poem opens), so it must be translated at that moment too —
     otherwise it stays in the default Hindi even when English/Urdu is selected. */
  function applyNl(){
    var L = (window.ZF_LANG === 'en' || window.ZF_LANG === 'ur') ? window.ZF_LANG : 'hi';
    /* same rule as i18n.js: the markup is written in Hindi, so remember it as data-hi first, then pick the language */
    Array.prototype.forEach.call(sec.querySelectorAll('[data-en]'), function(el){
      if(el.querySelector('[data-en]')) return;
      if(el.getAttribute('data-hi') === null) el.setAttribute('data-hi', el.innerHTML);
      var v = (L === 'en') ? el.getAttribute('data-en') : ((L === 'ur' && el.getAttribute('data-ur') !== null) ? el.getAttribute('data-ur') : el.getAttribute('data-hi'));
      if(v !== null) el.innerHTML = v;
    });
    var inp = sec.querySelector('input[type=email]');
    if(inp){ var ph = T.ph[L] || T.ph.hi; inp.setAttribute('placeholder', ph); inp.setAttribute('aria-label', ph); }
  }
  function place(){
    if(page === 'home'){
      if(sec.parentNode) return;
      var anchor = main.querySelector('.meet-poet');
      if(anchor) main.insertBefore(sec, anchor); else main.appendChild(sec);
      return;
    }
    var card = main.querySelector('.poem-detail.open .card.manuscript[id]');
    if(!card){ if(sec.parentNode) sec.remove(); return; }
    var par = card.parentNode, last = card, n = card.nextElementSibling;
    while(n && (n.classList.contains('manuscript') || n.classList.contains('zf-meanings') || n.classList.contains('zf-rel') || n.classList.contains('zf-nzaudio') || n.classList.contains('poem-nav-buttons'))){ last = n; n = n.nextElementSibling; }
    /* newsletter goes last: after share row and the comments block */
    var sr = par.querySelector(':scope > .zf-share-row');
    if(sr){ last = sr; var cm = par.querySelector(':scope > .zf-comments'); if(cm) last = cm; }
    if(sec.parentNode === par && sec.previousElementSibling === last) return;
    par.insertBefore(sec, last.nextSibling);
    applyNl();
  }
  place();
  if(page !== 'home' && window.MutationObserver){
    var pt = null;
    new MutationObserver(function(ms){
      for(var i = 0; i < ms.length; i++){ if(ms[i].target && ms[i].target.closest && ms[i].target.closest('#zf-newsletter')) continue; clearTimeout(pt); pt = setTimeout(place, 120); break; }
    }).observe(main, {childList:true, subtree:true, attributes:true, attributeFilter:['class']});
  }

  var form = sec.querySelector('.zf-nl-form'), thanks = sec.querySelector('.zf-nl-thanks');
  form.addEventListener('submit', function(){
    // the browser still posts the form to Buttondown (new tab); we just swap in the thank-you
    setTimeout(function(){ form.hidden = true; thanks.hidden = false; }, 400);
  });

  // "Share on WhatsApp": opens WhatsApp with a ready message + the Buttondown sign-up page of this newsletter
  var shareLink = sec.querySelector('.zf-nl-share');
  shareLink.addEventListener('click', function(ev){
    ev.preventDefault();
    var l = (window.ZF_LANG === 'en' || window.ZF_LANG === 'ur') ? window.ZF_LANG : 'hi';
    var text = T.msg[l] + '\nhttps://buttondown.com/' + USER;
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  });

  if(typeof zfApplyStaticTranslations === 'function') zfApplyStaticTranslations(window.ZF_LANG);
})();


/* FIT-A-COUPLET — makes every sher sit on exactly two lines (one per misra), in any language and on any
   screen. For each sher ("unit") it measures the natural width of its longest misra and sets the unit's
   font-size so that misra just fits the available width. The font only ever GROWS if the caller asks for it
   (opts.grow, used by the home photo carousel) and is always kept between opts.minPx and opts.maxPx; only if a
   misra still cannot fit at minPx does that one sher fall back to normal wrapping, so nothing is ever cut off.
   Used by home-carousel.js ONLY (ghazal pages keep one fixed font size, like the original design).
   ZF_fitCouplets(root, unitSelector, opts) fits now AND remembers (root, selector, opts) so a window resize /
   web-font load / language switch re-fits it. */
(function(){
  var REG = [];

  function fitUnit(u, o){
    var lines = Array.prototype.slice.call(u.querySelectorAll('.line'));
    if(!lines.length) return;
    u.style.fontSize = ''; u.style.wordSpacing = ''; u.style.letterSpacing = '';   // back to the stylesheet look
    lines.forEach(function(l){ l.style.whiteSpace = 'nowrap'; l.style.textWrapStyle = ''; });
    var avail = u.clientWidth;
    if(avail <= 0) return;                                   // hidden right now — fitted later
    var base = parseFloat(getComputedStyle(u).fontSize) || 16;
    function widest(){
      var m = 0;
      lines.forEach(function(l){
        var d = l.style.display;
        l.style.display = 'inline-block';                    // natural text width, not the box width
        var w = l.offsetWidth + 1;                           // layout width: unaffected by entry animations (scale)
        l.style.display = d;
        if(w > m) m = w;
      });
      return m;
    }
    var w0 = widest();
    if(w0 <= 0) return;
    function val(x, dflt){ return typeof x === 'function' ? x() : (x || dflt); }
    var minPx = val(o.minPx, 9.5), maxPx = val(o.maxPx, 0);
    var size = base * (avail * 0.985) / w0;
    // a long misra would come out small: first tighten the gaps between words a little,
    // which buys back ~6-8% width, then work out the size again
    var tight = false;
    if(size < (o.tightBelowPx || 14)){
      u.style.wordSpacing = '-0.12em';                       // word gaps only: letters are never touched (Urdu joins, Devanagari conjuncts)
      var w1t = widest();
      if(w1t > 0 && w1t < w0){ tight = true; w0 = w1t; size = base * (avail * 0.985) / w0; }
      else { u.style.wordSpacing = ''; u.style.letterSpacing = ''; }
    }
    if(!o.grow && size > base) size = base;                  // never bigger than the stylesheet size
    if(maxPx && size > maxPx) size = maxPx;
    var wrap = false;
    if(size < minPx){                                        // cannot fit on one line at a readable size:
      wrap = true;                                           // let this one sher wrap, at a comfortable size
      u.style.wordSpacing = ''; u.style.letterSpacing = '';
      size = val(o.wrapPx, 0) || Math.max(minPx, base * 0.85);
    }
    u.style.fontSize = size + 'px';
    // font hinting is not perfectly linear: verify, and trim a little more if it still spills over
    for(var i = 0; i < 3 && !wrap; i++){
      var w1 = widest();
      if(w1 <= avail) break;
      size = size * (avail * 0.985) / w1;
      if(size < minPx){ wrap = true; u.style.wordSpacing = ''; u.style.letterSpacing = ''; size = val(o.wrapPx, 0) || Math.max(minPx, base * 0.85); u.style.fontSize = size + 'px'; break; }
      u.style.fontSize = size + 'px';
    }
    if(wrap) lines.forEach(function(l){ l.style.whiteSpace = 'normal'; l.style.textWrapStyle = 'balance'; });   // rare: breaks into two even halves
  }

  function run(entry){
    if(!document.documentElement.contains(entry.root)) return;
    Array.prototype.slice.call(entry.root.querySelectorAll(entry.sel)).forEach(function(u){ fitUnit(u, entry.opts); });
  }

  window.ZF_fitCouplets = function(root, sel, opts){
    if(!root) return;
    opts = opts || {};
    var found = null;
    REG.forEach(function(e){ if(e.root === root && e.sel === sel) found = e; });
    if(found) found.opts = opts; else { found = {root:root, sel:sel, opts:opts}; REG.push(found); }
    run(found);
    // once more after layout settles (an element that was display:none a moment ago, late fonts)
    window.requestAnimationFrame(function(){ window.requestAnimationFrame(function(){ run(found); }); });
  };

  function refitAll(){ REG = REG.filter(function(e){ return document.documentElement.contains(e.root); }); REG.forEach(run); }
  var t = null;
  window.addEventListener('resize', function(){ window.clearTimeout(t); t = window.setTimeout(refitAll, 120); });
  window.addEventListener('orientationchange', function(){ window.setTimeout(refitAll, 250); });
  if(document.fonts){
    if(document.fonts.ready) document.fonts.ready.then(refitAll);
    // fonts that start downloading later (Hindi / Urdu / Roman subsets) swap in after the first fit:
    // every time one finishes, measure again with the REAL glyph widths
    if(document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function(){ window.setTimeout(refitAll, 30); });
  }
  [700, 2000, 4500].forEach(function(ms){ window.setTimeout(refitAll, ms); });   // safety net on slow networks
  window.addEventListener('load', function(){ window.setTimeout(refitAll, 60); });
})();


/* ===== AUDIO LIST — the ONE place to edit when an audio is added or removed (v65) =====
   One line per audio: {k: 'ghazal' | 'nazm', n: <number>, isNew: 1 (optional)}.  Newest first: the "isNew" ones, in this order, make the home "New audio" strip
   and the NEW tag on the Audio page.  Recitation credits (other than Zaan Farzaan) go in ZF_AUDIO_CREDIT below.
   After editing: run  python3 tools-DO-NOT-UPLOAD/build_audio_pages.py  (Claude does this) — it rewrites the three Audio pages from this list.
   Everything else (home, ghazal / nazm lists badges, nazm pages, offline list) is derived from it automatically. */
/* ZF_AUDIOS:start */
window.ZF_AUDIOS = [
  {k: 'ghazal', n: 2,  isNew: 1},
  {k: 'ghazal', n: 4,  isNew: 1},
  {k: 'ghazal', n: 7,  isNew: 1},
  {k: 'ghazal', n: 10, isNew: 1},
  {k: 'ghazal', n: 24, isNew: 1},
  {k: 'ghazal', n: 8},
  {k: 'nazm', n: 1}, {k: 'nazm', n: 2}, {k: 'nazm', n: 3}, {k: 'nazm', n: 4}, {k: 'nazm', n: 5},
  {k: 'nazm', n: 6}, {k: 'nazm', n: 7}, {k: 'nazm', n: 8}, {k: 'nazm', n: 9}, {k: 'nazm', n: 10}
];
window.ZF_AUDIO_CREDIT = {ghazal: {8: {name: ['फ़रहीन नज़र', 'Farheen Nazar', 'فرحین نظر'], url: 'https://www.instagram.com/ehsaas_sukhan'}}};
/* ZF_AUDIOS:end */
/* derived (do not edit): nazm audios exist for 1..ZF_AUDIO_COUNT; ghazal audio numbers; the "new" strip */
window.ZF_AUDIO_COUNT = window.ZF_AUDIOS.filter(function(o){ return o.k === 'nazm'; }).reduce(function(m, o){ return Math.max(m, o.n); }, 0);
window.ZF_GHAZAL_AUDIOS = window.ZF_AUDIOS.filter(function(o){ return o.k === 'ghazal'; }).map(function(o){ return o.n; }).sort(function(a, b){ return a - b; });
window.ZF_NEW_AUDIOS = window.ZF_AUDIOS.filter(function(o){ return o.isNew; }).map(function(o){ return {kind: o.k, n: o.n}; });
window.ZF_NEWEST_AUDIO = window.ZF_NEW_AUDIOS[0];

/* NAZM AUDIO — loads nazm-audio.js (audio player under each nazm) */
(function(){
  try{
    var p = location.pathname, page = document.body && document.body.getAttribute('data-page');
    if(/\/(nazm|ghazal)-\d{1,3}(\.html)?$/.test(p) || page === 'nazms' || page === 'ghazals'){
      var s = document.createElement('script'); s.src = 'nazm-audio.js?v=1'; s.defer = true; document.body.appendChild(s);
    }
  }catch(e){}
})();

/* PHOTO CARD — loads sher-image.js (sher -> shareable image with a night photo behind it) on every page except admin */
(function(){
  try{
    if(window.self !== window.top || /admin-comments/.test(location.pathname)) return;
    var p = document.body && document.body.getAttribute('data-page');
    if(p === 'home' || p === 'ashaar' || p === 'explore' || p === 'khat' || p === 'moods' || p === 'ghazals' || p === 'nazms' || /\/(ghazal|nazm)-\d{1,3}(\.html)?$/.test(location.pathname) || /(^|\/)(index[^\/]*\.html)?$/.test(location.pathname)){
      var s = document.createElement('script'); s.src = 'sher-image.js?v=6'; s.defer = true; document.body.appendChild(s);
      var m = document.createElement('script'); m.src = 'sher-meanings.js?v=1'; m.defer = true; document.body.appendChild(m);      /* v72: meanings of hard words on every sher card */
    }
  }catch(e){}
})();

/* LAFZ-O-MATLAB (Beta) — tap a hard word in a ghazal/nazm to see its meaning (lafz-data.js = approved glossary) */
(function(){
  try{
    if(/admin-comments/.test(location.pathname)) return;
    var inF = window.self !== window.top, p = document.body && document.body.getAttribute('data-page');
    if(inF ? /\/(ghazal|nazm)-\d{1,3}(\.html)?$/.test(location.pathname) : (p === 'ghazals' || p === 'nazms' || /\/(ghazal|nazm)-\d{1,3}(\.html)?$/.test(location.pathname))){
      var a = document.createElement('script'); a.src = 'lafz-data.js?v=3'; a.defer = true;
      a.onload = function(){ var b = document.createElement('script'); b.src = 'lafz.js?v=4'; b.defer = true; document.body.appendChild(b); };
      document.body.appendChild(a);
    }
  }catch(e){}
})();

/* SEARCH HIGHLIGHT — a poem page opened from a search result (…/ghazal-5.html?q=word) marks the searched word and scrolls to it */
(function(){
  try{
    var m = /[?&]q=([^&]+)/.exec(location.search);
    if(!m || !/\/(ghazal|nazm)-\d{1,3}(\.html)?$/.test(location.pathname)) return;
    var q = decodeURIComponent(m[1].replace(/\+/g, ' ')), vm = /[?&]v=(\d+)/.exec(location.search), vi = vm ? +vm[1] : null;
    var s = document.createElement('script'); s.src = 'zf-find.js?v=3';
    s.onload = function(){
      window.ZFS.ready(function(){
        var go = function(){ var c = document.querySelector('.card.manuscript'); if(c) window.ZFS.highlightIn(c, window.ZFS.parse(q), true, vi); };
        go(); setTimeout(function(){ var c = document.querySelector('.card.manuscript'); if(c) window.ZFS.highlightIn(c, window.ZFS.parse(q), false, vi); }, 900);
      });
    };
    document.head.appendChild(s);
  }catch(e){}
})();

/* GOATCOUNTER — private visitor analytics (only the site owner sees it; no cookies, no popup). Not counted on the admin page or when testing locally. */
(function(){
  try{
    if(window.self !== window.top || /admin-comments/.test(location.pathname)) return;
    if(location.hostname === 'localhost' || location.hostname === '127.0.0.1') return;
    var s = document.createElement('script'); s.async = true; s.src = '//gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://zaanfarzaan.goatcounter.com/count'); document.body.appendChild(s);
  }catch(e){}
})();

/* COMMENTS — loads comments.js (reader comments, shown after the poet approves them) on every ghazal-N / nazm-N page
   and on the audio pages. Kept as a tiny loader so none of those pages has to be edited. */
(function(){
  try{
    var p = location.pathname, page = document.body && document.body.getAttribute('data-page');
    if(/\/(ghazal|nazm)-\d{1,3}(\.html)?$/.test(p) || ['audios','ghazals','nazms'].indexOf(page) !== -1){
      var s = document.createElement('script'); s.src = 'comments.js?v=1'; s.defer = true; document.body.appendChild(s);
    }
  }catch(e){}
})();


/* INSTAGRAM SHARE — adds an "Instagram" button to every .zf-share-row (the share buttons under each ghazal / nazm: on the
   ghazal-N / nazm-N pages AND inside the ghazals / nazms list view). Instagram has no "share this link" web address like
   WhatsApp, so the button copies the ready message + link to the clipboard and opens Instagram; the reader pastes it in a
   story / chat / post. The message is the same text the WhatsApp button carries. */
(function(){
  var MSG = {
    hi: 'लिंक कॉपी हो गया — अब Instagram में पेस्ट करें',
    en: 'Link copied — now paste it in Instagram',
    ur: 'لنک کاپی ہو گیا — اب Instagram میں پیسٹ کریں'
  };
  function lang(){ var l = window.ZF_LANG; return (l === 'en' || l === 'ur') ? l : 'hi'; }
  function toast(t){
    var old = document.getElementById('zf-ig-toast'); if(old) old.remove();
    var d = document.createElement('div'); d.id = 'zf-ig-toast'; d.textContent = t; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:calc(24px + var(--zf-bn-h,0px));transform:translateX(-50%);z-index:10001;max-width:90vw;padding:.7rem 1.1rem;border-radius:10px;background:#f2f1ec;color:#151515;font-size:.95rem;line-height:1.5;box-shadow:0 8px 24px rgba(0,0,0,.4);text-align:center';
    document.body.appendChild(d); setTimeout(function(){ if(d.parentNode) d.remove(); }, 3500);
  }
  function copy(text){
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).catch(function(){ fallback(text); }); return; }
    fallback(text);
  }
  function fallback(text){
    try{ var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }catch(e){}
  }
  function messageFor(row){
    var wa = row.querySelector('a[href*="wa.me/"]');
    if(wa){ try{ var t = new URL(wa.href).searchParams.get('text'); if(t) return t; }catch(e){} }
    var c = document.querySelector('link[rel="canonical"]');
    return document.title + '\n' + (c ? c.href : location.href);
  }
  function addTo(row){
    if(row.querySelector('.zf-share-ig')) return;
    var a = document.createElement('a'); a.className = 'zf-share-ig'; a.textContent = 'Instagram';
    a.href = 'https://www.instagram.com/direct/new/'; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.addEventListener('click', function(){ copy(messageFor(row)); toast(MSG[lang()]); });   // the link itself still opens Instagram
    row.appendChild(a);
  }
  function scan(){ [].forEach.call(document.querySelectorAll('.zf-share-row'), addTo); }
  scan();
  var t = null;
  new MutationObserver(function(){ clearTimeout(t); t = setTimeout(scan, 30); }).observe(document.body, {childList: true, subtree: true});
})();


/* INSTALL AS APP (PWA) — links the web-app manifest, registers service-worker.js (offline reading) and shows a small, dismissible
   "Install" bar: on Android/Chrome it uses the browser's own install prompt; on iPhone (Safari has none) it shows the
   "Share -> Add to Home Screen" hint. Never shown inside the audio page's reader frame or once the app is already installed. */
(function(){
  try{
    if(window.self !== window.top) return;                                   // inside an iframe (audio-page reader): do nothing
    var head = document.head;
    function meta(n, c){ if(!document.querySelector('meta[name="' + n + '"]')){ var m = document.createElement('meta'); m.name = n; m.content = c; head.appendChild(m); } }
    if(!document.querySelector('link[rel="manifest"]')){ var l = document.createElement('link'); l.rel = 'manifest'; l.href = '/manifest.json'; head.appendChild(l); }
    meta('theme-color', '#151515'); meta('mobile-web-app-capable', 'yes'); meta('apple-mobile-web-app-capable', 'yes');
    meta('apple-mobile-web-app-title', 'Zaan Farzaan'); meta('apple-mobile-web-app-status-bar-style', 'black-translucent');

    if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')){
      window.addEventListener('load', function(){ navigator.serviceWorker.register('/service-worker.js').catch(function(){}); });
    }

    var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if(standalone) return;
    /* Closing the bar hides it only for the rest of this visit (this browser session); it comes back on the next visit
       after 1-2 pages. Old long "hide" values from earlier versions are cleared. */
    try{ localStorage.removeItem('zf-pwa-hide-until'); }catch(e){}
    function hidden(){ try{ return sessionStorage.getItem('zf-pwa-closed') === '1'; }catch(e){ return false; } }
    function hideFor(){ try{ sessionStorage.setItem('zf-pwa-closed', '1'); }catch(e){} }
    // show only from the 2nd page of a visit, so a first-time visitor is not greeted by a banner
    var views = 1; try{ views = parseInt(sessionStorage.getItem('zf-pv') || '0', 10) + 1; sessionStorage.setItem('zf-pv', String(views)); }catch(e){}

    var T = {
      title:{hi:'ऐप की तरह इंस्टॉल करें', en:'Install as an app', ur:'ایپ کی طرح انسٹال کریں'},
      sub:  {hi:'होम स्क्रीन पर आइकन, पूरी स्क्रीन में, और पढ़े हुए पन्ने बिना इंटरनेट के भी।', en:'An icon on your home screen, full screen, and pages you have read work without internet.', ur:'ہوم اسکرین پر آئیکن، پوری اسکرین میں، اور پڑھے ہوئے صفحات بغیر انٹرنیٹ کے بھی۔'},
      btn:  {hi:'इंस्टॉल', en:'Install', ur:'انسٹال'},
      ios:  {hi:'Safari में नीचे Share बटन दबाएँ, फिर “Add to Home Screen”।', en:'In Safari tap the Share button, then “Add to Home Screen”.', ur:'Safari میں نیچے Share بٹن دبائیں، پھر “Add to Home Screen”۔'},
      x:    {hi:'बंद करें', en:'Close', ur:'بند کریں'}
    };
    function L(){ var l = window.ZF_LANG; return (l === 'en' || l === 'ur') ? l : 'hi'; }
    var css = document.createElement('style');
    css.textContent = '.zf-install{position:fixed;left:12px;right:12px;bottom:calc(12px + var(--zf-bn-h,0px));z-index:9000;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:.8rem;padding:.8rem .9rem;border-radius:12px;background:#1d1d1d;color:#f2f1ec;border:1px solid rgba(220,220,214,.3);box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:.92rem;line-height:1.5}' +
      'body.zf-bar-on .zf-install{bottom:92px}.zf-install img{width:40px;height:40px;border-radius:9px;flex:none}.zf-install .zf-i-t{flex:1;min-width:0}.zf-install strong{display:block;font-size:.98rem}' +
      '.zf-install small{display:block;color:#9c9c95;font-size:.78rem}.zf-install button{font:inherit;cursor:pointer;border-radius:8px;border:1px solid rgba(220,220,214,.35);background:transparent;color:#f2f1ec;min-height:38px;padding:0 .9rem;flex:none}' +
      '.zf-install .zf-i-go{background:#f2f1ec;color:#151515;border-color:#f2f1ec;font-weight:700}.zf-install .zf-i-x{padding:0;width:34px;font-size:1.2rem;line-height:1}';
    document.head.appendChild(css);

    function show(kind, deferred){
      if(document.getElementById('zf-install') || hidden() || views < 2) return;
      var b = document.createElement('div'); b.id = 'zf-install'; b.className = 'zf-install'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', T.title[L()]);
      var l = L();
      b.innerHTML = '<img src="/icon-192.png" alt="" width="40" height="40"><div class="zf-i-t"><strong></strong><small></small></div>' +
        (kind === 'prompt' ? '<button type="button" class="zf-i-go"></button>' : '') + '<button type="button" class="zf-i-x" aria-label="' + T.x[l] + '">&times;</button>';
      b.querySelector('strong').textContent = T.title[l];
      b.querySelector('small').textContent = kind === 'prompt' ? T.sub[l] : T.ios[l];
      if(kind === 'prompt') b.querySelector('.zf-i-go').textContent = T.btn[l];
      document.body.appendChild(b);
      b.querySelector('.zf-i-x').addEventListener('click', function(){ hideFor(); b.remove(); });
      var go = b.querySelector('.zf-i-go');
      if(go) go.addEventListener('click', function(){
        b.remove(); deferred.prompt();
        deferred.userChoice.then(function(r){ if(r && r.outcome !== 'accepted') hideFor(); }).catch(function(){});
      });
    }
    window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); setTimeout(function(){ show('prompt', e); }, 1500); });
    window.addEventListener('appinstalled', function(){ var b = document.getElementById('zf-install'); if(b) b.remove(); hideFor(); });
    var ua = navigator.userAgent || '';
    var iosSafari = /iPhone|iPad|iPod/.test(ua) && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    if(iosSafari) setTimeout(function(){ show('ios'); }, 2500);
  }catch(e){}
})();

/* v39: tag roman (Latin) verses so style.css can size them to fit one line; short wording for the poem-page link */
(function(){
  var t = null;
  function run(){
    try{
      [].forEach.call(document.querySelectorAll('.card .verse'), function(v){
        v.classList.toggle('zf-latin', !/[ऀ-ॿ؀-ۿ]/.test(v.textContent));
      });
      var a = document.querySelector('.seo-cta a');
      if(a && !a.getAttribute('data-zf-cta')){
        var L = window.ZF_LANG || 'hi';
        var isN = /nazm/i.test(location.pathname);
        a.textContent = L === 'en' ? (isN ? 'See all nazms →' : 'See all ghazals →') : L === 'ur' ? (isN ? 'تمام نظمیں دیکھیں ←' : 'تمام غزلیں دیکھیں ←') : (isN ? 'सारी नज़्में देखें →' : 'सारी ग़ज़लें देखें →');
        a.setAttribute('data-zf-cta', '1');
      }
    }catch(e){}
  }
  function sched(){ clearTimeout(t); t = setTimeout(run, 80); }
  function start(){ run(); try{ new MutationObserver(sched).observe(document.body, {childList:true, subtree:true}); }catch(e){} }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* v40: when the internet drops while the site is open, offer the small star game (offline.html is saved on the phone) */
(function(){
  try{
    if(window.self !== window.top || /offline\.html$/.test(location.pathname) || /admin-comments/.test(location.pathname)) return;
    var el = null, L = function(){ return window.ZF_LANG || 'hi'; };
    var TX = {
      hi:{m:'इंटरनेट नहीं है', b:'✦ तारे चुनिए'},
      en:{m:'You are offline', b:'✦ Play a game'},
      ur:{m:'انٹرنیٹ نہیں ہے', b:'✦ تارے چنیے'}
    };
    function show(){
      if(el) return;
      var t = TX[L()] || TX.hi;
      el = document.createElement('div');
      el.setAttribute('role','status');
      el.style.cssText = 'position:fixed;left:50%;bottom:calc(14px + var(--zf-bn-h,0px));transform:translateX(-50%);z-index:99999;display:flex;align-items:center;gap:.7rem;padding:.55rem .6rem .55rem 1rem;border-radius:999px;background:#1b1b1b;color:#f2f1ec;border:1px solid rgba(220,220,214,.35);box-shadow:0 8px 24px rgba(0,0,0,.5);font-size:.88rem;max-width:92vw';
      var s = document.createElement('span'); s.textContent = t.m; s.style.whiteSpace = 'nowrap';
      var a = document.createElement('a'); a.href = '/offline.html'; a.textContent = t.b;
      a.style.cssText = 'background:#f2f1ec;color:#151515;text-decoration:none;font-weight:600;padding:.4rem .9rem;border-radius:999px;white-space:nowrap';
      var x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label','close');
      x.style.cssText = 'background:none;border:0;color:inherit;font-size:1.1rem;cursor:pointer;opacity:.6;padding:0 .3rem';
      x.addEventListener('click', hide);
      el.appendChild(s); el.appendChild(a); el.appendChild(x);
      document.body.appendChild(el);
    }
    function hide(){ if(el){ el.remove(); el = null; } }
    /* keep the saved offline game page fresh (the service worker stores it when it is fetched while online) */
    window.addEventListener('load', function(){ setTimeout(function(){ try{ if(navigator.onLine !== false) fetch('/offline.html', {cache:'no-cache'}).catch(function(){}); }catch(e){} }, 3000); });
    window.addEventListener('offline', show);
    window.addEventListener('online', hide);
    if(navigator.onLine === false) window.addEventListener('load', show);
  }catch(e){}
})();

/* v41: "Aaj ka Lafz" card on the home pages */
(function(){
  try{
    if(window.self !== window.top) return;
    if(document.body && document.body.getAttribute('data-page') === 'home'){
      var loadToday = function(){ if(window.__zfLtLoaded) return; window.__zfLtLoaded = true; var s = document.createElement('script'); s.src = 'lafz-today.js?v=2'; s.defer = true; document.body.appendChild(s); };
      var anchor = document.getElementById('zf-mood') || document.getElementById('zf-game');
      if(anchor && 'IntersectionObserver' in window){
        var io = new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })){ io.disconnect(); loadToday(); } }, {rootMargin: '900px 0px'});
        io.observe(anchor);
        setTimeout(loadToday, 12000);
      }else{ loadToday(); }
    }
  }catch(e){}
})();

/* v42: keep audio playing while moving around the site (audio-shell.js) */
(function(){
  try{
    if(window.self !== window.top || /admin-comments|offline\.html/.test(location.pathname)) return;
    var s = document.createElement('script'); s.src = 'audio-shell.js?v=1'; s.defer = true; document.body.appendChild(s);
  }catch(e){}
})();

/* v44: script switch (हिन्दी | Roman | اردو) on every ghazal / nazm page, so Urdu and English readers who arrive from a shared link can read it their way */
(function(){
  try{
    if(!/\/(ghazal|nazm)-\d{1,3}(\.html)?$/.test(location.pathname)) return;
    var main = document.querySelector('.poem-detail .card.manuscript'); if(!main) return;
    var cards = document.querySelectorAll('.poem-detail > .card'); var roman = null;
    for(var i = 0; i < cards.length; i++){ var k = cards[i].querySelector('.kind'); if(k && /Roman/i.test(k.textContent)){ roman = cards[i]; break; } }
    if(!roman) return;
    function inner(card){ var c = card.cloneNode(true), k = c.querySelector('.kind'); if(k) k.remove(); return c.innerHTML; }
    var HI = inner(main), EN = inner(roman), UR = null;
    var kindEl = main.querySelector('.kind');
    var st = document.createElement('style');
    st.textContent = '.zf-script{display:flex;gap:.5rem;justify-content:center;margin:1rem 0 .2rem}'+
      '.zf-script button{font:inherit;font-size:.9rem;cursor:pointer;padding:.42rem 1.05rem;min-height:40px;border-radius:999px;border:1px solid rgba(220,220,214,.4);background:transparent;color:inherit}'+
      '.zf-script button[aria-pressed="true"]{background:#f2f1ec;color:#151515;border-color:#f2f1ec;font-weight:600}'+
      '.card.zf-sc-ur{direction:rtl;text-align:right}.card.zf-sc-ur .verse,.card.zf-sc-ur .nazm-line,.card.zf-sc-ur h3{font-family:"Noto Nastaliq Urdu",serif;line-height:2.5;font-size:1.3rem}'+
      '.card.zf-sc-ur .kind{direction:ltr}';
    document.head.appendChild(st);
    var row = document.createElement('div'); row.className = 'zf-script'; row.setAttribute('role','group');
    var defs = [['hi','हिन्दी'],['en','Roman'],['ur','اردو']], btns = {};
    defs.forEach(function(d){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = d[1]; b.setAttribute('aria-pressed','false');
      b.addEventListener('click', function(){ set(d[0]); try{ localStorage.setItem('zf-poem-script', d[0]); }catch(e){} });
      btns[d[0]] = b; row.appendChild(b);
    });
    main.parentNode.insertBefore(row, main);
    function set(sc){
      var html = HI;
      if(sc === 'en') html = EN;
      else if(sc === 'ur'){
        if(typeof window.ZF_UR_transliterateHtml !== 'function') return;
        if(!UR){ try{ UR = window.ZF_UR_transliterateHtml(HI); }catch(e){ return; } }
        html = UR;
      }
      var k = main.querySelector('.kind');
      main.innerHTML = ''; if(k) main.appendChild(k); else if(kindEl) main.appendChild(kindEl);
      main.insertAdjacentHTML('beforeend', html);
      main.classList.toggle('zf-sc-ur', sc === 'ur');
      roman.style.display = sc === 'en' ? 'none' : '';
      for(var key in btns) btns[key].setAttribute('aria-pressed', key === sc ? 'true' : 'false');
      main.setAttribute('data-sc', sc);
    }
    var start = 'hi'; try{ start = localStorage.getItem('zf-poem-script') || ''; }catch(e){}
    if(!start){ var L = window.ZF_LANG; start = L === 'en' ? 'en' : (L === 'ur' ? 'ur' : 'hi'); }
    if(start !== 'hi'){ set(start); } else { btns.hi.setAttribute('aria-pressed','true'); }
  }catch(e){}
})();

/* v45e: About hero - keep each misra of the sher on ONE line by fitting the font size to its column. */
(function(){
  try{
    var box = document.querySelector('.zf-sher-lines');
    if(!box) return;
    var busy = false;
    function fit(){
      if(busy) return; busy = true;
      try{
        var col = box.parentNode.clientWidth - 28;
        if(!col){ busy = false; return; }
        var fs = (window.ZF_LANG === 'hi' || window.ZF_LANG === 'ur') ? 25 : 27;
        box.style.setProperty('font-size', fs + 'px', 'important');
        var lines = box.querySelectorAll('.zf-sl');
        function widest(){ var m = 0; for(var i = 0; i < lines.length; i++){ var r = document.createRange(); r.selectNodeContents(lines[i]); m = Math.max(m, r.getBoundingClientRect().width); } return m; }
        var guard = 0;
        while(widest() > col && fs > 9 && guard++ < 60){ fs -= 0.5; box.style.setProperty('font-size', fs + 'px', 'important'); }
      }catch(e){}
      busy = false;
    }
    fit();
    if(document.fonts && document.fonts.ready){ document.fonts.ready.then(fit); }
    window.addEventListener('resize', fit);
    window.addEventListener('load', fit);
    if(window.MutationObserver){ new MutationObserver(function(){ setTimeout(fit, 0); }).observe(box, {childList:true, subtree:true, characterData:true}); }
    document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('.lang-opt, #lang-toggle')) setTimeout(fit, 350); });
  }catch(e){}
})();

/* v47/v49: Kagaz (light) theme is the DEFAULT; the toggle switches to dark and remembers it in localStorage 'zf-theme' = 'dark'. */
(function(){
  var root = document.documentElement;
  function saved(){ try{ return localStorage.getItem('zf-theme') === 'dark' ? 'dark' : 'light'; }catch(e){ return 'light'; } }
  function apply(t){
    if(t === 'light') root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
    try{
      var m = document.querySelector('meta[name="theme-color"]');
      if(m) m.setAttribute('content', t === 'light' ? '#f5f0e4' : '#151515');
    }catch(e){}
  }
  apply(saved());
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
  function label(t){
    var L = window.ZF_LANG;
    if(t === 'light') return L === 'en' ? 'Switch to dark theme' : (L === 'ur' ? 'ڈارک تھیم پر جائیں' : 'डार्क थीम पर जाएँ');
    return L === 'en' ? 'Switch to paper (light) theme' : (L === 'ur' ? 'کاغذی (لائٹ) تھیم پر جائیں' : 'काग़ज़ी (लाइट) थीम पर जाएँ');
  }
  function build(){
    if(window.self !== window.top) return;
    var right = document.querySelector('nav .nav-right'); var lt = document.getElementById('lang-toggle');
    if(!right || document.getElementById('zf-theme-btn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.id = 'zf-theme-btn'; b.className = 'zf-theme-btn';
    function paint(){ var t = saved(); b.innerHTML = t === 'light' ? MOON : SUN; var l = label(t); b.setAttribute('aria-label', l); b.title = l; }
    paint();
    b.addEventListener('click', function(){
      var n = saved() === 'light' ? 'dark' : 'light';
      try{ if(n === 'dark') localStorage.setItem('zf-theme', 'dark'); else localStorage.removeItem('zf-theme'); }catch(e){}
      apply(n); paint();
    });
    if(lt) right.insertBefore(b, lt); else right.insertBefore(b, right.firstChild);
    document.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('.lang-opt')) setTimeout(paint, 300); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  window.addEventListener('storage', function(e){ if(e.key === 'zf-theme') apply(saved()); });
})();

/* v47: reading options (A-/A+), "ye bhi padhein" and the sleep timer live in reader-tools.js */
(function(){
  try{
    if(/admin-comments|offline/.test(location.pathname)) return;
    var s = document.createElement('script'); s.src = 'reader-tools.js?v=4'; s.defer = true; document.body.appendChild(s);
  }catch(e){}
})();

/* =====================================================================================================
   ANONYMOUS USAGE COUNTS (v67) — private to the site owner; nothing is shown to visitors.
   window.ZF_stat(kind, key) sends one small row {kind, key, lang} to the Supabase table zf_events (see tools-DO-NOT-UPLOAD/supabase-insights.sql).
   NOT collected: no name, e-mail, phone, IP, device id, cookie or user id. A row is only "which poem / audio / word was used, in which language, when".
   Kinds: audio_play, audio_done, fav, share, download, copy, photocard, search_miss, offline_save, quiz_done.
   Switched off for a visitor by: Do-Not-Track / Global Privacy Control in the browser, or the "usage counts" tick on the Backup & Restore card (zf-no-stats).
   Each kind+key is counted once per visit (session) and at most 60 rows are sent per visit, so nobody can inflate the numbers by tapping.
   Read it on admin-insights.html (login with the admin e-mail, like admin-comments.html). Remove this whole block to stop collecting.
   ===================================================================================================== */
(function(){
  var URL_ = 'https://silqtikgdywjzebdehai.supabase.co/rest/v1/zf_events', KEY_ = 'sb_publishable_2GYkJE2I5Qtl2eSbDFcDvg_JI9Ha4t5';
  var KINDS = {audio_play: 1, audio_done: 1, fav: 1, share: 1, download: 1, copy: 1, photocard: 1, search_miss: 1, offline_save: 1, quiz_done: 1};
  var MAX_PER_VISIT = 60, queue = [], flushTimer = null, missTimer = null, seen = null, count = null;
  function optedOut(){
    try{ if(localStorage.getItem('zf-no-stats') === '1') return true; }catch(e){}
    return navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.msDoNotTrack === '1' || navigator.globalPrivacyControl === true;
  }
  function load(){ if(seen) return; try{ seen = JSON.parse(sessionStorage.getItem('zf-stat-seen') || '{}'); count = parseInt(sessionStorage.getItem('zf-stat-n') || '0', 10) || 0; }catch(e){ seen = {}; count = 0; } }
  function save(){ try{ sessionStorage.setItem('zf-stat-seen', JSON.stringify(seen)); sessionStorage.setItem('zf-stat-n', String(count)); }catch(e){} }
  function clean(kind, key){
    key = String(key == null ? '' : key).replace(/\s+/g, ' ').trim();
    if(kind === 'search_miss'){
      key = key.toLowerCase();
      if(key.length < 3 || /@/.test(key) || /\d{7,}/.test(key.replace(/[\s-]/g, '')) || /https?:|www\./.test(key)) return null;     /* anything that looks like an e-mail, phone number or link is never stored */
    }
    return key.slice(0, 80);
  }
  function flush(){
    flushTimer = null; if(!queue.length) return;
    var rows = queue; queue = [];
    try{ fetch(URL_, {method: 'POST', keepalive: true, headers: {'apikey': KEY_, 'Content-Type': 'application/json', 'Prefer': 'return=minimal'}, body: JSON.stringify(rows)}).catch(function(){}); }catch(e){}
  }
  function push(kind, key){
    load(); var id = kind + '|' + key;
    if(seen[id] || count >= MAX_PER_VISIT) return;
    seen[id] = 1; count++; save();
    queue.push({kind: kind, key: key, lang: (window.ZF_LANG === 'en' || window.ZF_LANG === 'ur' || window.ZF_LANG === 'hi') ? window.ZF_LANG : ''});
    if(!flushTimer) flushTimer = setTimeout(flush, 2500);
  }
  window.ZF_stat = function(kind, key){
    try{
      if(!KINDS[kind] || optedOut()) return;
      var k = clean(kind, key); if(k === null) return;
      if(kind === 'search_miss'){ clearTimeout(missTimer); missTimer = setTimeout(function(){ push(kind, k); }, 1600); return; }     /* only the final query of a typing burst */
      push(kind, k);
    }catch(e){}
  };
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState === 'hidden') flush(); });

  /* every recording played on any page (home cards, Audio page, poem pages): started / listened to the end */
  function audioKey(a){ var m = /(audio-(?:ghazal|nazm)-\d{1,3})\.mp3/.exec((a && (a.currentSrc || a.src)) || ''); return m ? m[1] : null; }
  document.addEventListener('play', function(e){ var k = e.target && e.target.tagName === 'AUDIO' && audioKey(e.target); if(k) window.ZF_stat('audio_play', k); }, true);
  document.addEventListener('ended', function(e){ var k = e.target && e.target.tagName === 'AUDIO' && audioKey(e.target); if(k) window.ZF_stat('audio_done', k); }, true);
})();

/* v70: after the page has finished loading and the phone is idle, ask the service worker to save the rest of the site for offline reading (poem pages, scripts).
   Never on a slow or data-saver connection, and never in competition with the page the reader is looking at. */
(function(){
  if(!('serviceWorker' in navigator)) return;
  var c = navigator.connection;
  if(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || '') || c.effectiveType === '3g')) return;
  function go(){ navigator.serviceWorker.ready.then(function(r){ if(r && r.active) r.active.postMessage({type: 'warm'}); }).catch(function(){}); }
  window.addEventListener('load', function(){ setTimeout(function(){ (window.requestIdleCallback || function(f){ setTimeout(f, 500); })(go, {timeout: 10000}); }, 6000); });
})();

/* v79: zf-extras.js - keyboard shortcuts, voice search, reading progress, print button, footer newsletter. Optional: if it fails to load the site works as before. */
(function(){
  try{ var s = document.createElement('script'); s.src = 'zf-extras.js?v=2'; s.async = true; (document.body || document.documentElement).appendChild(s); }catch(e){}
})();
