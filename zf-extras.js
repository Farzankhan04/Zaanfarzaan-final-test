/* zf-extras.js (v79) - small helpers loaded by app.js on every page (all optional: if this file fails, the site works as before).
   1. keyboard shortcuts + "?" help (desktop)      2. voice search (mic button on search boxes, where the browser supports it)
   3. reading progress line on an open ghazal/nazm  4. ripple on buttons + a short vibration on favourite/copy (phones)
   5. "Print / PDF" button under an open poem       6. newsletter mini-form in the footer (only when the page has no newsletter box)  */
(function(){
  if(window.self !== window.top) return;
  if(window.__zfExtras) return; window.__zfExtras = true;
  var RM = false; try{ RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){}
  function L(){ return window.ZF_LANG === 'en' ? 1 : (window.ZF_LANG === 'ur' ? 2 : 0); }
  function el(tag, cls, text){ var e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; }
  function typing(t){ if(!t || !t.tagName) return false; var n = t.tagName.toLowerCase(); return n === 'input' || n === 'textarea' || n === 'select' || t.isContentEditable; }
  function vib(ms){ try{ if(navigator.vibrate) navigator.vibrate(ms); }catch(e){} }
  var toastEl = null, toastT = 0;
  function toast(msg){
    if(!toastEl){ toastEl = el('div', 'zf-x-toast'); toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function(){ toastEl.classList.remove('on'); }, 2600);
  }

  /* ---------- 1. keyboard shortcuts ---------- */
  var KEYS = [
    ['/', ['खोज पर जाएँ', 'Focus the search box', 'تلاش پر جائیں']],
    ['j', ['अगली रचना', 'Next poem', 'اگلی تخلیق']],
    ['k', ['पिछली रचना', 'Previous poem', 'پچھلی تخلیق']],
    ['h', ['होम', 'Home page', 'ہوم']],
    ['t', ['थीम बदलें (दिन/रात)', 'Switch theme (paper / night)', 'تھیم بدلیں']],
    ['l', ['भाषा बदलें', 'Change language', 'زبان بدلیں']],
    ['?', ['यह सूची', 'This list', 'یہ فہرست']],
    ['Esc', ['बंद करें', 'Close', 'بند کریں']]
  ];
  var help = null, helpTitle = ['कीबोर्ड शॉर्टकट', 'Keyboard shortcuts', 'کی بورڈ شارٹ کٹ'];
  function closeHelp(){ if(help && help.parentNode) help.parentNode.removeChild(help); help = null; }
  function openHelp(){
    if(help) return;
    help = el('div', 'zf-x-help'); help.setAttribute('role', 'dialog'); help.setAttribute('aria-modal', 'true'); help.setAttribute('aria-label', helpTitle[L()]);
    var box = el('div', 'zf-x-help-box'); box.appendChild(el('h2', null, helpTitle[L()]));
    var dl = el('dl'); KEYS.forEach(function(k){ var r = el('div'); var kb = el('kbd', null, k[0]); r.appendChild(kb); r.appendChild(el('span', null, k[1][L()])); dl.appendChild(r); });
    box.appendChild(dl); var x = el('button', 'zf-x-help-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', ['बंद करें', 'Close', 'بند کریں'][L()]); x.addEventListener('click', closeHelp); box.appendChild(x);
    help.appendChild(box); help.addEventListener('click', function(e){ if(e.target === help) closeHelp(); });
    document.body.appendChild(help); x.focus();
  }
  window.ZF_showShortcuts = openHelp;
  function navPoem(dir){
    var wrap = document.querySelector('.poem-detail.open .poem-nav-buttons') || document.querySelector('.poem-nav-buttons');
    if(!wrap) return false;
    var items = wrap.children, pick = null;
    if(items.length >= 2) pick = dir > 0 ? items[1] : items[0];
    else if(items.length === 1){ var tx = items[0].textContent || ''; if(dir > 0 && tx.indexOf('→') > -1) pick = items[0]; if(dir < 0 && tx.indexOf('←') > -1) pick = items[0]; }
    if(pick && pick.click){ pick.click(); return true; }
    return false;
  }
  document.addEventListener('keydown', function(e){
    if(e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    if(typing(e.target)){ if(e.key === 'Escape' && e.target.blur) e.target.blur(); return; }
    if(document.querySelector('.zf-pic-ov')) return;                         /* the photo-card dialog has its own keys */
    var k = e.key;
    if(k === 'Escape'){ closeHelp(); return; }
    if(help){ return; }
    if(k === '?'){ e.preventDefault(); openHelp(); }
    else if(k === '/'){ var inp = document.getElementById('site-search-input') || document.querySelector('.collection-search input'); if(inp){ e.preventDefault(); inp.focus(); try{ inp.select(); }catch(_){} } }
    else if(k === 'j' || k === 'k'){ navPoem(k === 'j' ? 1 : -1); }
    else if(k === 't'){ var tb = document.getElementById('zf-theme-btn'); if(tb) tb.click(); }
    else if(k === 'l'){ var lb = document.getElementById('lang-toggle'); if(lb) lb.click(); }
    else if(k === 'h'){ window.location.href = window.ZF_LANG === 'en' ? 'index-en.html' : (window.ZF_LANG === 'ur' ? 'index-ur.html' : 'index.html'); }
  });
  document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-zf-keys]'); if(b){ e.preventDefault(); openHelp(); } });

  /* ---------- 2. voice search ---------- */
  var MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
  function initVoice(){
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if(!SR) return;
    var labels = [['बोलकर खोजें', 'Search by voice', 'بول کر تلاش کریں']];
    document.querySelectorAll('.collection-search').forEach(function(w){
      if(w.querySelector('.zf-mic')) return;
      var inp = w.querySelector('input[type="text"],input[type="search"]'); if(!inp) return;
      var b = el('button', 'zf-mic'); b.type = 'button'; b.innerHTML = MIC; b.setAttribute('aria-pressed', 'false');
      function lab(){ b.setAttribute('aria-label', labels[0][L()]); b.title = labels[0][L()]; } lab(); b.__lab = lab;
      var rec = null, on = false;
      b.addEventListener('click', function(){
        if(on && rec){ try{ rec.stop(); }catch(e){} return; }
        try{ rec = new SR(); }catch(e){ return; }
        rec.lang = ['hi-IN', 'en-IN', 'ur-PK'][L()]; rec.interimResults = false; rec.maxAlternatives = 1; rec.continuous = false;
        rec.onstart = function(){ on = true; b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); };
        rec.onend = function(){ on = false; b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); };
        rec.onerror = function(ev){ on = false; b.classList.remove('on'); b.setAttribute('aria-pressed', 'false');
          if(ev && (ev.error === 'not-allowed' || ev.error === 'service-not-allowed')) toast(['माइक की अनुमति दीजिए', 'Please allow the microphone', 'براہِ کرم مائیک کی اجازت دیں'][L()]);
          else if(ev && ev.error === 'no-speech') toast(['कुछ सुनाई नहीं दिया', "Didn't catch that", 'کچھ سنائی نہیں دیا'][L()]); };
        rec.onresult = function(ev){ var t = ''; try{ t = ev.results[0][0].transcript; }catch(_){} t = (t || '').replace(/[।.?!]+$/, '').trim(); if(!t) return;
          inp.value = t; inp.dispatchEvent(new Event('input', {bubbles: true})); try{ inp.focus(); }catch(_){} };
        try{ rec.start(); }catch(e){}
      });
      w.appendChild(b);
    });
  }
  var prevRe = window.ZF_rerenderCollection;
  window.ZF_rerenderCollection = function(){ if(typeof prevRe === 'function') prevRe(); document.querySelectorAll('.zf-mic').forEach(function(b){ if(b.__lab) b.__lab(); }); refreshPrint(); };

  /* ---------- 3. reading progress ---------- */
  var bar = null, tick = false;
  function progress(){
    tick = false;
    var d = document.querySelector('.poem-detail.open'), p = 0, show = false;
    if(d && d.getBoundingClientRect){                                   /* an open poem: progress through the poem */
      var r = d.getBoundingClientRect(), total = r.height - window.innerHeight * 0.5;
      p = total > 60 ? Math.min(1, Math.max(0, -r.top / total)) : 0; show = r.height > window.innerHeight * 1.15;
    } else if(!document.querySelector('.xf-page')){                      /* every other page (not the endless Explore feed): progress through the page */
      var de = document.documentElement, max = de.scrollHeight - window.innerHeight;
      p = max > 0 ? Math.min(1, Math.max(0, (window.pageYOffset || de.scrollTop) / max)) : 0; show = max > window.innerHeight * 0.15;
    }
    if(!bar){ if(!show) return; bar = el('div', 'zf-progress'); bar.setAttribute('aria-hidden', 'true'); bar.appendChild(el('i')); document.body.appendChild(bar); }
    bar.firstChild.style.transform = 'scaleX(' + p.toFixed(3) + ')'; bar.style.opacity = show ? '1' : '0';
  }
  function reqProgress(){ if(!tick){ tick = true; requestAnimationFrame(progress); } }
  window.addEventListener('scroll', reqProgress, {passive: true}); window.addEventListener('resize', reqProgress);

  /* ---------- 4. ripple + vibration ---------- */
  document.addEventListener('click', function(e){
    var t = e.target.closest && e.target.closest('.sher-btn,.hero-btn');
    if(t && !RM && t.getBoundingClientRect){
      var r = t.getBoundingClientRect(), s = Math.max(r.width, r.height) * 1.6, p = el('span', 'zf-rip');
      p.style.width = p.style.height = s + 'px'; p.style.left = (e.clientX - r.left - s / 2) + 'px'; p.style.top = (e.clientY - r.top - s / 2) + 'px';
      t.classList.add('zf-rip-host'); t.appendChild(p); setTimeout(function(){ if(p.parentNode) p.parentNode.removeChild(p); }, 650);
    }
    var f = e.target.closest && e.target.closest('.favorite-btn,.copy-btn');
    if(f){ setTimeout(function(){ if(f.classList.contains('copy-btn') || f.classList.contains('active')) vib(12); }, 70); }
  }, true);

  /* ---------- 5. print / PDF button ---------- */
  var PRINT = ['🖨 प्रिंट / PDF', '🖨 Print / PDF', '🖨 پرنٹ / PDF'];
  function refreshPrint(){ document.querySelectorAll('.zf-print-btn').forEach(function(b){ b.textContent = PRINT[L()]; }); }
  function ensurePrint(){
    var d = document.querySelector('.poem-detail.open'); if(!d || d.querySelector('.zf-print-btn')) return;
    var row = d.querySelector('.zf-share-row');
    if(!row){ var nav = d.querySelector('.poem-nav-buttons'); if(!nav) return; row = el('div', 'zf-share-row'); nav.parentNode.insertBefore(row, nav.nextSibling); }
    var b = el('button', 'zf-print-btn', PRINT[L()]); b.type = 'button'; b.addEventListener('click', function(){ try{ window.print(); }catch(e){} }); row.appendChild(b);
  }

  /* ---------- 6. newsletter mini-form in the footer ---------- */
  function footerNl(){
    var U = window.ZF_NEWSLETTER_USERNAME, brand = document.querySelector('footer.site-footer .sf-brand'), ex = document.getElementById('sf-nl');
    if(ex || !U || !brand) return;
    var w = el('div', 'sf-nl'); w.id = 'sf-nl';
    w.innerHTML = '<p class="sf-nl-h">New ghazals and nazms in your inbox</p>' +
      '<form action="https://buttondown.com/api/emails/embed-subscribe/' + encodeURIComponent(U) + '" method="post" target="_blank">' +
      '<label class="sf-sr" for="sf-nl-email">Email</label><input type="email" id="sf-nl-email" name="email" required autocomplete="email" placeholder="Your email">' +
      '<input type="hidden" name="embed" value="1"><button type="submit">Subscribe</button></form><p class="sf-nl-thanks" hidden>Thank you. Please check your inbox to confirm.</p>';
    var f = w.querySelector('form'), th = w.querySelector('.sf-nl-thanks');
    f.addEventListener('submit', function(){ setTimeout(function(){ f.hidden = true; th.hidden = false; }, 400); });
    brand.appendChild(w);
  }

  /* ---------- start ---------- */
  var mt = 0;
  function sweep(){ ensurePrint(); footerNl(); reqProgress(); }
  function start(){
    initVoice(); sweep();
    var main = document.querySelector('main'); if(main && window.MutationObserver){
      new MutationObserver(function(){ clearTimeout(mt); mt = setTimeout(sweep, 150); }).observe(main, {childList: true, subtree: true});
    }
    setTimeout(sweep, 900);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
