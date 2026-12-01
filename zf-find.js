/* zf-find.js — shared search brain for the site (home search box, Ghazals/Nazms search, and the highlight on a poem page).
   Finds a word or a whole sher anywhere in every ghazal and nazm, in Hindi, Roman (English) or Urdu spelling, ignoring nukta, apostrophes
   and hyphens ("ग़म" = "गम", "ma'ni" = "mani"). Returns the matching shers/lines with the matched word highlighted.
   It also understands meanings from the Lafz-o-Matlab glossary: typing "separation" or "जुदाई" also finds हिज्र / फ़िराक़ shers. */
(function(){
  'use strict';
  if(window.ZFS) return;
  var STRIP = /[़ً-ٰٟـ‌‍‎‏]/;
  var PUNCT = /[,.;:!?"“”‘’'`()\[\]{}।॥—–\-\/|]/;
  function nc(c){
    /* normalise ONE character -> '' (dropped), ' ' (separator) or a string */
    if(c === '’' || c === 'ʼ' || c === 'ʻ' || c === "'" || c === '`' || c === '-') return '';
    if(PUNCT.test(c) || /\s/.test(c)) return ' ';
    var d = c.normalize('NFD'), o = '', i;
    for(i = 0; i < d.length; i++){
      var x = d[i];
      if(STRIP.test(x) || /[̀-ͯ]/.test(x)) continue;
      o += x;
    }
    o = o.toLowerCase();
    if(o === 'ي') o = 'ی'; else if(o === 'ك') o = 'ک'; else if(o === 'ۃ' || o === 'ۂ') o = 'ہ';
    if(o === 'ँ') o = 'ं';
    return o;
  }
  function norm(s){
    var out = '', last = ' ';
    s = String(s == null ? '' : s);
    for(var i = 0; i < s.length; i++){
      var r = nc(s[i]);
      if(r === ' '){ if(last !== ' '){ out += ' '; last = ' '; } }
      else if(r){ out += r; last = r.slice(-1); }
    }
    return out.trim();
  }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function strip(h){ var d = document.createElement('div'); d.innerHTML = h || ''; return d; }
  function urT(s){ try{ return window.ZF_UR_transliterateText ? window.ZF_UR_transliterateText(s) : ''; }catch(e){ return ''; } }

  /* ---- glossary (meanings) ---- */
  var gloss = null, glossLoading = false, waiting = [];
  function buildGloss(){
    gloss = (window.ZF_LAFZ || []).map(function(e){
      var vars = [];
      e.k.forEach(function(k){ var n = norm(k); if(n && vars.indexOf(n) < 0) vars.push(n); });
      (e.r || []).forEach(function(r){ var n = norm(r); if(n && vars.indexOf(n) < 0) vars.push(n); });
      return {e: e, vars: vars, eTok: norm(e.e).split(' '), hTok: norm(e.h).split(' ')};
    });
  }
  function ready(cb){
    if(gloss){ cb && cb(); return; }
    if(window.ZF_LAFZ){ buildGloss(); cb && cb(); return; }
    if(cb) waiting.push(cb);
    if(glossLoading) return; glossLoading = true;
    var s = document.createElement('script'); s.src = 'lafz-data.js?v=1';
    s.onload = s.onerror = function(){ if(!gloss) buildGloss(); var w = waiting; waiting = []; w.forEach(function(f){ try{ f(); }catch(e){} }); };
    document.head.appendChild(s);
  }

  /* ---- Roman spelling tolerance (v67) ----
     People type the same Urdu word many ways: tanhai / tanhayi / tanhaee, mohabbat / muhabbat, zindagi / zindagee, khwab / khawab / khvab.
     Every Roman word that really occurs in the ghazals and nazms is given a "sound key" (skel). A typed word is compared with those keys:
     same key, or a key one letter away (only for words of 5+ letters) — and the REAL spellings found that way are searched too (and highlighted),
     next to what was typed. Nothing is ever removed from the normal search, so exact searches behave exactly as before. */
  function skel(w){
    w = String(w).toLowerCase().replace(/[^a-z]/g, '');
    w = w.replace(/ph/g, 'f').replace(/gh/g, 'g').replace(/q/g, 'k').replace(/w/g, 'v');
    w = w.replace(/([aeiou])h$/, '$1');                       /* wajah = waja, allah = alla */
    w = w.replace(/ee|ii|ie/g, 'i').replace(/oo|uu/g, 'u').replace(/aa/g, 'a');
    w = w.replace(/([aeiou])y(?=[aeiou]|$)/g, '$1');          /* tanhayi = tanhai, hay = ha */
    w = w.replace(/ai|ae|ei|ey/g, 'e').replace(/au|ou/g, 'o');
    w = w.replace(/(.)\1+/g, '$1');                           /* doubled letters: mohabbat = mohabat */
    return w;
  }
  /* same consonants; the two keys differ only by ONE vowel added/dropped (khwab / khawab) or an o <-> u swap (muhabbat / mohabbat).
     e <-> i and a <-> e swaps are NOT allowed: dekha / dikha and khuda / khada are different words. */
  function vowelEdit1(a, b){
    var la = a.length, lb = b.length;
    if(la === lb){
      var d = -1;
      for(var i = 0; i < la; i++){ if(a[i] !== b[i]){ if(d >= 0) return false; d = i; } }
      return d >= 0 && ((a[d] === 'o' && b[d] === 'u') || (a[d] === 'u' && b[d] === 'o'));
    }
    if(Math.abs(la - lb) !== 1) return false;
    var s = la > lb ? a : b, t = la > lb ? b : a;                 /* s is the longer one: dropping one VOWEL from it must give t */
    for(var j = 1; j < s.length - 1; j++){ if('aeiou'.indexOf(s[j]) >= 0 && s.slice(0, j) + s.slice(j + 1) === t) return true; }      /* inner vowels only: mujhe / mujh, dekha / dekh are different words */
    return false;
  }
  var vocab = null;        /* {bySkel: {key: [words]}, keys: [key...]} */
  function buildVocab(){
    var by = {}, seen = {}, texts = [];
    function addItems(items){
      (items || []).forEach(function(it){
        [it.title, it.titleEn, it.firstLineEn].forEach(function(t){ if(t) texts.push(String(t)); });
        (it.versesHtmlEn || []).forEach(function(h){ texts.push(linesOf(h).join(' ')); });     /* lines joined with a space, so words never stick together across a line break */
      });
    }
    try{ if(typeof GHAZAL_ITEMS !== 'undefined') addItems(GHAZAL_ITEMS); }catch(e){}
    try{ if(typeof NAZM_ITEMS !== 'undefined') addItems(NAZM_ITEMS); }catch(e){}
    texts.forEach(function(t){
      t.replace(/[-'’ʼ`]/g, ' ').split(/\s+/).forEach(function(raw){
        var w = norm(raw); if(w.length < 4 || w.length > 14 || !/^[a-z]+$/.test(w) || seen[w]) return;
        seen[w] = 1; var k = skel(w); (by[k] = by[k] || []).push(w);
      });
    });
    vocab = {bySkel: by, keys: Object.keys(by)};
  }
  function similarWords(token){
    if(token.length < 3 || !/^[a-z]+$/.test(token)) return [];
    if(!vocab) buildVocab();
    var k = skel(token), out = [];
    /* an alternative that merely contains the typed word (dost -> dosti) is already found by the normal substring search, so it is skipped */
    function take(list){ list.forEach(function(w){ if(w !== token && w.indexOf(token) < 0 && out.indexOf(w) < 0 && out.length < 8) out.push(w); }); }
    if(vocab.bySkel[k]) take(vocab.bySkel[k]);
    if(k.length >= 5){      /* one vowel off (khwab / khawab, khush / khosh): only keys with exactly the same consonants, so kharaab never stands in for khwab */
      var kc = k.replace(/[aeiou]/g, '');
      for(var i = 0; i < vocab.keys.length && out.length < 10; i++){ var kk = vocab.keys[i]; if(kk !== k && kk.replace(/[aeiou]/g, '') === kc && vowelEdit1(k, kk)) take(vocab.bySkel[kk]); }
    }
    return out;
  }
  function addSimilar(qn, vars){
    if(!qn || !/^[a-z0-9 ]+$/.test(qn)) return 0;
    var toks = qn.split(' '), added = 0;
    toks.forEach(function(tok, ti){
      similarWords(tok).forEach(function(alt){
        if(added >= 24) return;
        var v = toks.length === 1 ? alt : toks.map(function(x, i){ return i === ti ? alt : x; }).join(' ');
        if(vars.indexOf(v) < 0){ vars.push(v); added++; }
      });
    });
    return added;
  }

  /* ---- query ---- */
  function parse(q){
    var qn = norm(q), vars = qn ? [qn] : [], g = [];
    if(qn && gloss && qn.length >= 3){
      gloss.forEach(function(x){
        var hit = false;
        if(qn.length >= 4) hit = x.eTok.some(function(t){ return t.indexOf(qn) === 0; });
        if(!hit) hit = x.hTok.some(function(t){ return t === qn || (qn.length >= 3 && t.indexOf(qn) === 0); });
        if(hit){ g.push(x.e); x.vars.forEach(function(v){ if(v.length >= 2 && vars.indexOf(v) < 0) vars.push(v); }); }
      });
    }
    var similar = addSimilar(qn, vars);      /* v67: other spellings of the same Roman word */
    return {qn: qn, vars: vars, gloss: g, raw: q, similar: similar};
  }
  /* v81: spacing does not matter - "mujhko" finds "mujh ko" (and the other way round): vars of 6+ letters are also compared with the spaces taken out */
  function hasAny(text, vars){
    var i, tc = null;
    for(i = 0; i < vars.length; i++) if(text.indexOf(vars[i]) !== -1) return true;
    for(i = 0; i < vars.length; i++){
      var vc = vars[i].indexOf(' ') !== -1 ? vars[i].replace(/ /g, '') : vars[i];
      if(vc.length >= 6){ if(tc === null) tc = text.replace(/ /g, ''); if(tc.indexOf(vc) !== -1) return true; }
    }
    return false;
  }


  /* ---- v81: RELATED results ----
     When the exact search finds nothing (or very little), look for poems whose lines contain MOST of the typed words, allowing for small spelling slips
     (aur/or, tanhai/tanhayi, one letter more or less) and ignoring very common little words (ko, ka, hai...). The caller shows them under "Related results". */
  var STOP = {ko:1, ka:1, ki:1, ke:1, hai:1, hain:1, na:1, ne:1, se:1, me:1, mein:1, bhi:1, to:1, ya:1, aur:1, par:1, pe:1, ho:1, hi:1, tha:1, thi:1, the:1, ye:1, yeh:1, wo:1, woh:1, is:1, us:1, jo:1, koi:1, kuch:1,
               'का':1, 'की':1, 'के':1, 'को':1, 'है':1, 'हैं':1, 'न':1, 'ने':1, 'से':1, 'में':1, 'भी':1, 'तो':1, 'या':1, 'और':1, 'पर':1, 'हो':1, 'ही':1, 'था':1, 'थी':1, 'थे':1, 'ये':1, 'वो':1, 'जो':1, 'कोई':1, 'कुछ':1};
  function lev(a, b, max){
    if(a === b) return 0;
    var la = a.length, lb = b.length; if(Math.abs(la - lb) > max) return max + 1;
    var prev = [], cur = [], i, j;
    for(j = 0; j <= lb; j++) prev[j] = j;
    for(i = 1; i <= la; i++){
      cur[0] = i; var rowMin = i;
      for(j = 1; j <= lb; j++){ cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if(cur[j] < rowMin) rowMin = cur[j]; }
      if(rowMin > max) return max + 1;
      var t = prev; prev = cur; cur = t;
    }
    return prev[lb];
  }
  function tokHit(t, words, tc){
    var i, w, roman = /^[a-z]+$/.test(t);
    for(i = 0; i < words.length; i++){ if(words[i] === t) return words[i]; }                    /* the word itself */
    if(t.length < 4) return null;                                                                 /* tiny words: only an exact word counts */
    for(i = 0; i < words.length; i++){ if(words[i].indexOf(t) !== -1) return words[i]; }         /* inside a longer word (mohabbat / mohabbatein) */
    if(t.length >= 6 && tc.indexOf(t) !== -1) return t;                                           /* typed without spaces */
    if(roman && t.length >= 7){                                                                   /* typed without spaces AND spelt differently (terasahara / tera sahaara) */
      var st = skel(t); if(st.length >= 6 && skel(tc).indexOf(st) !== -1) return t;
    }
    if(t.length >= 5){
      var max = t.length >= 8 ? 2 : 1, stt = roman ? skel(t) : '';
      for(i = 0; i < words.length; i++){
        w = words[i]; if(Math.abs(w.length - t.length) > max) continue;
        if(roman && /^[a-z]+$/.test(w) && skel(w) === stt) return w;                              /* same sound, other spelling */
        if(lev(w, t, max) <= max) return w;                                                       /* one (or two, for long words) letters different */
      }
    }
    return null;
  }
  function related(items, P, limit){
    var toks = String(P && P.qn || '').split(' ').filter(function(t){ return t.length >= 2; }), out = [];
    var content = toks.filter(function(t){ return !STOP[t]; }); if(content.length) toks = content;
    if(!toks.length) return out;
    var need = toks.length <= 2 ? toks.length : toks.length - 1;                  /* 1-2 words: all of them; 3+ words: all but one */
    (items || []).forEach(function(item){
      var c = cache(item), hits = [], words = {}, best = 0;
      c.verses.forEach(function(v, i){
        var top = 0, tw = [];
        ['hi', 'en', 'ur'].forEach(function(sc){
          var text = v.N[sc]; if(!text) return;
          var ws = text.split(' '), tc = text.replace(/ /g, ''), n = 0, found = [];
          toks.forEach(function(t){ var h = tokHit(t, ws, tc); if(h){ n++; found.push(h); } });
          if(n > top){ top = n; tw = found; }
        });
        if(top >= need){ hits.push({i: i, s: top}); tw.forEach(function(x){ words[x] = 1; }); if(top > best) best = top; }
      });
      var titleHit = 0, tws = c.title.split(' ');
      toks.forEach(function(t){ if(tokHit(t, tws, c.title.replace(/ /g, ''))) titleHit++; });
      if(!hits.length && titleHit < need) return;
      hits.sort(function(a, b){ return b.s - a.s || a.i - b.i; });
      out.push({item: item, score: (best || titleHit) / toks.length + Math.min(hits.length, 5) * 0.02, m: {title: titleHit >= need, verses: hits.map(function(h){ return h.i; })},
                P: {qn: P.qn, vars: Object.keys(words), gloss: [], raw: P.raw, similar: 0}});
    });
    out.sort(function(a, b){ return b.score - a.score; });
    return out.slice(0, limit || 8);
  }

  /* ---- highlight: wrap matches in <mark>; map positions in the normalised text back to the original ---- */
  function highlightHtml(text, vars){
    text = String(text == null ? '' : text);
    if(!vars || !vars.length) return esc(text);
    var norm_ = '', map = [], last = ' ', i, ns = '', nmap = [];
    for(i = 0; i < text.length; i++){
      var r = nc(text[i]);
      if(r === ' '){ if(last !== ' '){ norm_ += ' '; map.push(i); last = ' '; } }
      else if(r){ for(var k = 0; k < r.length; k++){ norm_ += r[k]; map.push(i); ns += r[k]; nmap.push(i); } last = r.slice(-1); }
    }
    var ranges = [];
    vars.forEach(function(v){
      if(!v) return; var from = 0, p;
      while((p = norm_.indexOf(v, from)) !== -1){
        var s = map[p], e = map[p + v.length - 1] + 1;
        while(e < text.length && nc(text[e]) === '' && text[e] !== '-' && text[e] !== "'" && text[e] !== '’') e++;
        ranges.push([s, e]); from = p + v.length;
      }
    });
    vars.forEach(function(v){            /* v81: matches that only exist once the spaces are ignored ("mujhko" in "mujh ko") */
      var vc = v ? v.replace(/ /g, '') : ''; if(vc.length < 6) return; var from = 0, p;
      while((p = ns.indexOf(vc, from)) !== -1){
        var s = nmap[p], e = nmap[p + vc.length - 1] + 1;
        while(e < text.length && nc(text[e]) === '' && text[e] !== '-' && text[e] !== "'" && text[e] !== '’') e++;
        ranges.push([s, e]); from = p + vc.length;
      }
    });
    if(!ranges.length) return esc(text);
    ranges.sort(function(a, b){ return a[0] - b[0] || b[1] - a[1]; });
    var merged = [ranges[0].slice()];
    for(i = 1; i < ranges.length; i++){ var m = merged[merged.length - 1]; if(ranges[i][0] <= m[1]) m[1] = Math.max(m[1], ranges[i][1]); else merged.push(ranges[i].slice()); }
    var out = '', pos = 0;
    merged.forEach(function(m){ out += esc(text.slice(pos, m[0])) + '<mark class="zf-hit">' + esc(text.slice(m[0], m[1])) + '</mark>'; pos = m[1]; });
    return out + esc(text.slice(pos));
  }

  /* ---- per-item cache ---- */
  function linesOf(html){
    var d = strip(html), sp = d.querySelectorAll('.line');
    if(sp.length) return [].map.call(sp, function(n){ return n.textContent.trim(); });
    var t = d.textContent.trim(); return t ? [t] : [];
  }
  function cache(item){
    if(item._zfs) return item._zfs;
    var isNazm = item.title != null && item.firstLine == null;
    var c = {title: norm([item.kind, item.title, item.titleEn, urT(item.title || ''), item.firstLine, item.firstLineEn, urT(item.firstLine || '')].join(' ')), verses: [], nazm: isNazm};
    (item.versesHtml || []).forEach(function(vh, i){
      var hi = linesOf(vh), en = item.versesHtmlEn && item.versesHtmlEn[i] ? linesOf(item.versesHtmlEn[i]) : [], ur = hi.map(urT);
      c.verses.push({L: {hi: hi, en: en, ur: ur}, N: {hi: norm(hi.join(' ')), en: norm(en.join(' ')), ur: norm(ur.join(' '))}});
    });
    item._zfs = c; return c;
  }

  /* Does this poem match? Returns null, or {title:Boolean, verses:[indexes]} */
  function match(item, P){
    if(!P.qn) return null;
    var c = cache(item), titleHit = hasAny(c.title, P.vars), vs = [];
    c.verses.forEach(function(v, i){ if(hasAny(v.N.hi, P.vars) || hasAny(v.N.en, P.vars) || hasAny(v.N.ur, P.vars)) vs.push(i); });
    if(!titleHit && !vs.length) return null;
    return {title: titleHit, verses: vs};
  }

  /* HTML for the matching shers (or lines, for a nazm), matched words highlighted. */
  function snippets(item, m, P, lang, max){
    var c = cache(item), order = lang === 'en' ? ['en', 'hi', 'ur'] : (lang === 'ur' ? ['ur', 'hi', 'en'] : ['hi', 'en', 'ur']), html = '', shown = 0;
    max = max || 2;
    m.verses.slice(0, max).forEach(function(i){
      var v = c.verses[i], sc = order.filter(function(s){ return v.N[s] && hasAny(v.N[s], P.vars); })[0] || order[0], L = v.L[sc].length ? v.L[sc] : v.L.hi;
      var lines = L;
      if(c.nazm && i + 1 < c.verses.length){ var nx = c.verses[i + 1].L[sc]; if(nx && nx.length) lines = L.concat(nx.slice(0, 1)); }
      var ltr = sc === 'en' ? ' dir="ltr"' : (sc === 'ur' ? ' dir="rtl"' : '');
      html += '<div class="zf-snip"' + ltr + '>' + lines.map(function(l){ return '<span>' + highlightHtml(l, P.vars) + '</span>'; }).join('') + '</div>';
      shown++;
    });
    var more = m.verses.length - shown;
    if(more > 0){
      var T = lang === 'en' ? '+' + more + ' more' : (lang === 'ur' ? more + '+ اور' : '+' + more + ' और');
      html += '<div class="zf-snip-more">' + T + '</div>';
    }
    if(P.gloss.length){
      var g = P.gloss[0];
      html += '<div class="zf-snip-gl">' + esc(g.k[0]) + ' = ' + esc(lang === 'en' ? g.e : g.h) + '</div>';
    }
    return html;
  }

  /* ---- highlight inside a live poem (detail view or a poem page); scrolls to the first match ---- */
  function highlightIn(root, P, scroll, vIdx){
    if(!root || !P || !P.vars.length) return 0;
    [].forEach.call(root.querySelectorAll('mark.zf-hit'), function(mk){ var p = mk.parentNode; p.replaceChild(document.createTextNode(mk.textContent), mk); p.normalize(); });
    var els = root.querySelectorAll('.line, .nazm-line'), count = 0;
    [].forEach.call(els, function(el){
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while((n = w.nextNode())) nodes.push(n);
      nodes.forEach(function(tn){
        var h = highlightHtml(tn.nodeValue, P.vars);
        if(h.indexOf('zf-hit') < 0) return;
        var sp = document.createElement('span'); sp.innerHTML = h;
        var f = document.createDocumentFragment(); while(sp.firstChild) f.appendChild(sp.firstChild);
        tn.parentNode.replaceChild(f, tn); count++;
      });
    });
    if(!count && vIdx != null && vIdx >= 0){
      /* the word is spelt in a script this page doesn't show (e.g. a Roman search on a Hindi page): mark the whole matching sher instead */
      var vs = root.querySelectorAll('.verse'), ve = vs[vIdx];
      if(ve){ ve.classList.add('zf-hit-verse'); if(scroll !== false) setTimeout(function(){ try{ ve.scrollIntoView({behavior: 'smooth', block: 'center'}); }catch(e){ ve.scrollIntoView(); } }, 250); return 1; }
    }
    if(scroll !== false){
      var first = [].filter.call(root.querySelectorAll('mark.zf-hit'), function(m){ return m.offsetParent !== null; })[0];
      if(first) setTimeout(function(){ try{ first.scrollIntoView({behavior: 'smooth', block: 'center'}); }catch(e){ first.scrollIntoView(); } }, 250);
    }
    return count;
  }

  /* shared look */
  var st = document.createElement('style');
  st.textContent =
    'mark.zf-hit{background:rgba(242,241,236,.24);color:inherit;border-radius:3px;padding:0 .12em;box-shadow:0 0 0 1px rgba(242,241,236,.12)}' +
    '.zf-snip{margin-top:.45rem;font-size:.86rem;line-height:1.6;opacity:.88;padding-inline-start:.65rem;border-inline-start:2px solid rgba(220,220,214,.28)}' +
    '.zf-snip span{display:block}' +
    '.zf-hit-verse{background:rgba(242,241,236,.10);border-radius:8px;box-shadow:0 0 0 6px rgba(242,241,236,.10)}' +
    '.zf-snip-more,.zf-snip-gl{margin-top:.3rem;font-size:.76rem;opacity:.6}';
  document.head.appendChild(st);

  window.ZFS = {related: related, skel: skel, norm: norm, parse: parse, match: match, snippets: snippets, highlightHtml: highlightHtml, highlightIn: highlightIn, ready: ready, cache: cache};
})();
