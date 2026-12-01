/* SITE-WIDE SEARCH — home page only. One box that searches every
   ghazal, every nazm, and a short hand-picked list of the site's other
   pages (About, Contact, Ebook, etc.), all at once. This is a home-page
   "jump to anything" box, not a browsing page, so unlike the
   per-collection search on ghazals.html/nazms.html (see collection.js)
   it shows nothing until you type, caps how many results it shows, and
   every result is a plain link straight to the real page — there's no
   in-page detail view here. Reuses the .collection-search/.poem-list/
   .poem-item/.no-results classes from style.css so results look
   identical to the search results on the Ghazals/Nazms pages. */
(function(){
  var input = document.getElementById('site-search-input');
  var resultsEl = document.getElementById('site-search-results');
  var noResultsEl = document.getElementById('site-search-no-results');
  if(!input || !resultsEl) return;

  var MAX_RESULTS = 12;

  /* Hand-picked, not auto-generated — these are the pages worth jumping
     to from a search box (skips Terms/Refund Policy; nobody searches
     for those). kw holds a few extra Roman-script synonyms so e.g.
     "kitab" or "donate" also finds the right page. */
  var PAGES = [
    { title:{hi:'परिचय', en:'About', ur:'تعارف'}, url:{hi:'about.html', en:'about-en.html', ur:'about-ur.html'}, kw:'about parichay' },
    { title:{hi:'संपर्क करें', en:'Contact', ur:'رابطہ'}, url:{hi:'contact.html', en:'contact-en.html', ur:'contact-ur.html'}, kw:'contact email instagram sampark' },
    { title:{hi:'एहसासात — ई-बुक', en:'Ehsasaat — eBook', ur:'احساسات — ای بک'}, url:{hi:'ebook.html', en:'ebook-en.html', ur:'ebook-ur.html'}, kw:'ebook book kitab buy khareed ehsasaat' },
    { title:{hi:'आपकी पसंद', en:'Your Favourites', ur:'آپ کی پسند'}, url:{hi:'favorites.html', en:'favorites-en.html', ur:'favorites-ur.html'}, kw:'favourites favorites pasand saved liked' },
    { title:{hi:'फ़ीडबैक', en:'Feedback', ur:'فیڈبیک'}, url:{hi:'feedback.html', en:'feedback-en.html', ur:'feedback-ur.html'}, kw:'feedback suggestion sujhav' },
    { title:{hi:'अन्य प्रोफ़ाइल', en:'Other Profiles', ur:'دیگر پروفائل'}, url:{hi:'profiles.html', en:'profiles-en.html', ur:'profiles-ur.html'}, kw:'profiles rekhta poetistic' },
    { title:{hi:'नज़राना पेश करें', en:'Nazrana', ur:'نذرانہ'}, url:{hi:'support.html', en:'support-en.html', ur:'support-ur.html'}, kw:'nazrana donate support upi payment daan' },
    { title:{hi:'बहर गाइड', en:'Behr (Meter) Guide', ur:'بحر گائیڈ'}, url:{hi:'behr.html', en:'behr.html', ur:'behr.html'}, kw:'behr bahr meter wazn taqti 1222 2122' },
    { title:{hi:'शब्दकोश — लफ़्ज़ों के मतलब', en:'Word Meanings (Glossary)', ur:'الفاظ کے معنی'}, url:{hi:'glossary.html', en:'glossary.html', ur:'glossary.html'}, kw:'glossary lafz lafz-o-matlab matlab meaning shabdkosh dictionary words urdu hindi' },
    { title:{hi:'मूड के हिसाब से', en:'By Mood', ur:'موڈ کے حساب سے'}, url:{hi:'moods.html', en:'moods.html', ur:'moods.html'}, kw:'mood moods feeling ehsas' },
    { title:{hi:'इश्क़', en:'Ishq (love)', ur:'عشق'}, url:{hi:'mood-ishq.html', en:'mood-ishq.html', ur:'mood-ishq.html'}, kw:'ishq love mohabbat pyar' },
    { title:{hi:'जुदाई', en:'Judai (separation)', ur:'جدائی'}, url:{hi:'mood-judai.html', en:'mood-judai.html', ur:'mood-judai.html'}, kw:'judai separation bichhad hijr' },
    { title:{hi:'तन्हाई', en:'Tanhai (loneliness)', ur:'تنہائی'}, url:{hi:'mood-tanhai.html', en:'mood-tanhai.html', ur:'mood-tanhai.html'}, kw:'tanhai loneliness akela akelapan' },
    { title:{hi:'उम्मीद', en:'Umeed (hope)', ur:'امید'}, url:{hi:'mood-umeed.html', en:'mood-umeed.html', ur:'mood-umeed.html'}, kw:'umeed ummeed hope asha' },
    { title:{hi:'ज़िंदगी · ईमान', en:'Zindagi (life & faith)', ur:'زندگی'}, url:{hi:'mood-zindagi.html', en:'mood-zindagi.html', ur:'mood-zindagi.html'}, kw:'zindagi life emaan iman faith' },
    { title:{hi:'ख़त भेजिए', en:'Send a Letter (Khat)', ur:'خط بھیجیں'}, url:{hi:'khat.html', en:'khat.html', ur:'khat.html'}, kw:'khat letter send likho' },
    { title:{hi:'एक्सप्लोर', en:'Explore', ur:'ایکسپلور'}, url:{hi:'explore.html', en:'explore-en.html', ur:'explore-ur.html'}, kw:'explore feed discover' },
    { title:{hi:'सभी ग़ज़लें', en:'All Ghazals', ur:'تمام غزلیں'}, url:{hi:'ghazals.html', en:'ghazals-en.html', ur:'ghazals-ur.html'}, kw:'ghazals ghazal list' },
    { title:{hi:'सभी नज़्में', en:'All Nazms', ur:'تمام نظمیں'}, url:{hi:'nazms.html', en:'nazms-en.html', ur:'nazms-ur.html'}, kw:'nazms nazm list' },
    { title:{hi:'ऑडियो', en:'Audio', ur:'آڈیو'}, url:{hi:'audios.html', en:'audios-en.html', ur:'audios-ur.html'}, kw:'audio audios sound listen recording sunen suno awaaz awaz' }
  ];
  var PAGE_KIND = { hi:'पेज', en:'Page', ur:'صفحہ' };

  function lang(){ return (window.ZF_LANG === 'en' || window.ZF_LANG === 'ur') ? window.ZF_LANG : 'hi'; }
  function urText(s){ return (s && typeof window.ZF_UR_transliterateText === 'function') ? window.ZF_UR_transliterateText(s) : s; }
  function arrow(){ return lang() === 'ur' ? '&larr;' : '&rarr;'; }

  function stripHtml(html){
    var d = document.createElement('div');
    d.innerHTML = html;
    return d.textContent || '';
  }

  /* Two haystacks per poem: title/first-line alone (so a match there
     can rank above a match buried in the verses) and everything
     combined. Both cached on the item itself — same idea as
     itemHaystack in collection.js, kept independent since this script
     runs on a page collection.js never loads. */
  function ghazalTitleHay(item){
    if(item._zfHaySearchTitle) return item._zfHaySearchTitle;
    var h = (item.firstLine + ' ' + (item.firstLineEn||'') + ' ' + urText(item.firstLine)).toLowerCase().normalize('NFC');
    item._zfHaySearchTitle = h;
    return h;
  }
  function ghazalFullHay(item){
    if(item._zfHaySearch) return item._zfHaySearch;
    var body = item.versesHtml.map(stripHtml).join(' ');
    var h = (ghazalTitleHay(item) + ' ' + body).toLowerCase().normalize('NFC');
    item._zfHaySearch = h;
    return h;
  }
  function nazmTitleHay(item){
    if(item._zfHaySearchTitle) return item._zfHaySearchTitle;
    var h = (item.title + ' ' + (item.titleEn||'') + ' ' + urText(item.title)).toLowerCase().normalize('NFC');
    item._zfHaySearchTitle = h;
    return h;
  }
  function nazmFullHay(item){
    if(item._zfHaySearch) return item._zfHaySearch;
    var body = item.versesHtml.map(stripHtml).join(' ');
    var h = (nazmTitleHay(item) + ' ' + body).toLowerCase().normalize('NFC');
    item._zfHaySearch = h;
    return h;
  }
  function pageHay(p){
    if(p._zfHaySearch) return p._zfHaySearch;
    var h = (p.title.hi + ' ' + p.title.en + ' ' + urText(p.title.hi) + ' ' + p.kw).toLowerCase().normalize('NFC');
    p._zfHaySearch = h;
    return h;
  }

  function ghazalLabel(item){
    var l = lang();
    if(l === 'en') return item.firstLineEn || item.firstLine;
    if(l === 'ur') return urText(item.firstLine);
    return item.firstLine;
  }
  function nazmLabel(item){
    var l = lang();
    if(l === 'en') return item.titleEn || item.title;
    if(l === 'ur') return urText(item.title);
    return item.title;
  }
  function pageLabel(p){ var l = lang(); return l === 'en' ? p.title.en : (l === 'ur' ? p.title.ur : p.title.hi); }
  function pageUrl(p){ var l = lang(); return l === 'en' ? p.url.en : (l === 'ur' ? p.url.ur : p.url.hi); }

  /* ZFS (zf-find.js) does the real matching: any word or sher, in Hindi/Roman/Urdu spelling, plus meanings from the glossary. */
  function loadFind(cb){
    if(window.ZFS){ cb(); return; }
    var s = document.createElement('script'); s.src = 'zf-find.js?v=3'; s.onload = cb; document.head.appendChild(s);
  }
  loadFind(function(){ window.ZFS.ready(function(){ if(input.value) render(input.value); }); });

  function resultRow(kindLabel, label, url, snipHtml){
    var a = document.createElement('a');
    a.href = url;
    a.className = 'poem-item';
    a.innerHTML =
      '<div class="poem-item-text">' +
        '<div class="poem-item-num">' + kindLabel + '</div>' +
        '<div class="poem-item-line">' + label + '</div>' + (snipHtml || '') +
      '</div>' +
      '<div class="poem-item-go">' + arrow() + '</div>';
    return a;
  }

  function render(query){
    var q = (query || '').trim().toLowerCase().normalize('NFC');
    resultsEl.innerHTML = '';
    if(q === ''){
      noResultsEl.classList.remove('show');
      return;
    }
    if(!window.ZFS){ loadFind(function(){ render(input.value); }); return; }
    var Z = window.ZFS, P = Z.parse(query), L = lang();
    var qs = '?q=' + encodeURIComponent(query.trim());

    /* Pages rank first (typing "contact" should jump straight to the Contact page), then poems whose title/first line
       matches, then poems that only match somewhere inside the verses (those show the matching sher). */
    var pageHits = [], titleHits = [], bodyHits = [];

    PAGES.forEach(function(p){
      if(pageHay(p).indexOf(q) !== -1){
        pageHits.push(resultRow(PAGE_KIND[L], pageLabel(p), pageUrl(p)));
      }
    });

    /* v79: typing a behr pattern such as 1222 1222 or 2122 finds the ghazals written in it */
    var behrQ = q.replace(/\s+/g, '');
    if(/^[12]{3,}$/.test(behrQ) && typeof GHAZAL_ITEMS !== 'undefined'){
      var BK = {hi:'बहर', en:'Behr', ur:'بحر'};
      GHAZAL_ITEMS.forEach(function(it){
        if(it.behr && it.behr.replace(/\s+/g, '').indexOf(behrQ) !== -1){
          pageHits.push(resultRow(BK[L], ghazalLabel(it) + ' &nbsp;<span style="direction:ltr;unicode-bidi:isolate;letter-spacing:.1em;color:var(--gold-soft)">' + it.behr + '</span>', it.id + '.html'));
        }
      });
    }
    var seen = {};
    function addPoem(item, labelFn){
      var m = Z.match(item, P); if(!m) return; seen[item.id] = 1;
      var label = Z.highlightHtml(labelFn(item), P.vars), url = item.id + '.html' + qs + (m.verses.length ? '&v=' + m.verses[0] : '');
      var row = resultRow(item.kind, label, url, m.verses.length ? Z.snippets(item, m, P, L, 2) : '');
      (m.title ? titleHits : bodyHits).push({row: row, n: m.verses.length});
    }
    if(typeof GHAZAL_ITEMS !== 'undefined') GHAZAL_ITEMS.forEach(function(it){ addPoem(it, ghazalLabel); });
    if(typeof NAZM_ITEMS !== 'undefined') NAZM_ITEMS.forEach(function(it){ addPoem(it, nazmLabel); });
    bodyHits.sort(function(a, b){ return b.n - a.n; });

    var exactAll = pageHits.concat(titleHits.map(function(x){ return x.row; }), bodyHits.map(function(x){ return x.row; })).slice(0, MAX_RESULTS);
    var all = exactAll.slice();

    /* v81: RELATED results - when the exact search finds fewer than 3 poems, show the poems that contain most of the typed words (small spelling slips allowed) */
    var exactPoems = titleHits.length + bodyHits.length;
    if(q.replace(/\s+/g, '').length >= 3 && exactPoems < 3 && Z.related && !/^[12]{3,}$/.test(behrQ)){
      var pool = [];
      if(typeof GHAZAL_ITEMS !== 'undefined') pool = pool.concat(GHAZAL_ITEMS);
      if(typeof NAZM_ITEMS !== 'undefined') pool = pool.concat(NAZM_ITEMS);
      var rel = Z.related(pool.filter(function(it){ return !seen[it.id]; }), P, 8);
      if(rel.length){
        var HEAD = exactPoems ? {hi:'मिलते-जुलते नतीजे', en:'Related results', ur:'ملتے جلتے نتائج'} : {hi:'सीधा मेल नहीं मिला — ये मिलते-जुलते हैं', en:'No exact match \u2014 these are close', ur:'عین مطابق نہیں ملا — یہ قریب ہیں'};
        var head = document.createElement('div'); head.className = 'zf-rel-head'; head.textContent = HEAD[L]; all.push(head);
        rel.forEach(function(r){
          var it = r.item, lab = it.id.indexOf('ghazal') === 0 ? ghazalLabel(it) : nazmLabel(it);
          all.push(resultRow(it.kind, Z.highlightHtml(lab, r.P.vars), it.id + '.html' + (r.m.verses.length ? '?v=' + r.m.verses[0] : ''), r.m.verses.length ? Z.snippets(it, r.m, r.P, L, 2) : ''));
        });
      }
    }
    all.forEach(function(row){ resultsEl.appendChild(row); });
    noResultsEl.classList.toggle('show', all.length === 0);
    if(exactAll.length === 0 && window.ZF_stat) window.ZF_stat('search_miss', query);      /* v67: what people look for and do not find (counted even when related results are shown) */
  }

  input.addEventListener('input', function(e){ render(e.target.value); });

  /* Enter jumps straight to the top result, same as pressing it. */
  input.addEventListener('keydown', function(e){
    if(e.key !== 'Enter') return;
    var first = resultsEl.querySelector('.poem-item');
    if(first){ e.preventDefault(); window.location.href = first.getAttribute('href'); }
  });

  /* Re-run with whatever's currently typed when the language toggle
     flips (see i18n.js -> zfApplyLang). home-features.js sets this same
     hook first (to repaint the "Today's Sher" widget), so this CHAINS
     onto whatever was already there instead of replacing it — same
     pattern favorites.js uses for the same reason. Overwriting it
     outright previously broke the sher widget's language switching,
     since this script loads after home-features.js. */
  var prevRerender = window.ZF_rerenderCollection;
  window.ZF_rerenderCollection = function(){
    if(typeof prevRerender === 'function') prevRerender();
    render(input.value);
  };
})();
