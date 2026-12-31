/* Creative briefing form (native on the hub). Generated from the Apps Script handover files. */
window.initBriefingForm = function (CFG, ROOT) {
  function bfTop() { var r = ROOT.getBoundingClientRect(); window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 84), behavior: 'smooth' }); }
// Client part 1 of 5. Core: state, helpers, choice chips, title.
// These parts are pasted into one function by Index.html, in this order, so they share variables.
  var $ = function (id) { return document.getElementById(id); };
  var detailRenderers = [], sectionSync = [];
  var state = { compliance: '', awareness: [], awarenessNone: false, awareKnow: '', audKind: '', audSeg: '', priority: '', personaNeed: '', newPersonas: [], newPersonaSeq: 0, pVertical: '', pRegion: '', personas: [], cVertical: '', cRegion: '', product: {}, sections: {}, motion: {}, copy: {}, resources: {}, team: '', brands: [], regions: [], creativeIs: '', tightUrgent: '', formats: [], teamReqs: [], requirements: [] };

  $('theme').onclick = function () { var r = ROOT; r.dataset.theme = r.dataset.theme === 'light' ? 'dark' : 'light'; };
  if (CFG.testMode) $('testBanner').hidden = false;
  (function () {
    // No separate confirmation page: the form opens straight away, says who it is sending as, and offers "No, that's not me".
    function stop(q, sub) { $('idQ').textContent = q; $('idSub').textContent = sub; $('idView').hidden = false; $('formView').hidden = true; }
    if (!CFG.email) { stop('We cannot see who you are', 'Open this page signed in to your Quantum Google account, then try again.'); return; }
    if (CFG.blocked) { stop('This is for Quantum accounts', 'You are signed in as ' + CFG.email + '. Sign in with your Quantum Google account and reopen this page.'); return; }
    var first = String(CFG.name || '').split(' ')[0];
    $('jobIntro').textContent = (first ? 'Hi ' + first + ', w' : 'W') + $('jobIntro').textContent.slice(1);
    function record(ans, done) {
      if (!window.BF_API) { done({ ok: ans === 'yes' }); return; }
      BF_API('confirmIdentity', { answer: ans }).then(done, function () { done({ ok: ans === 'yes' }); });
    }
    // Run once every part of the form has loaded.
    setTimeout(function () { showTeam(); record('yes', function (r) { if (r && r.ok === false && r.error) stop('We could not confirm who you are', r.error); }); }, 0);
    $('idNo').onclick = function () { $('idNoMsg').hidden = false; $('idNo').disabled = true; $('next').disabled = true; $('send').disabled = true; record('no', function () {}); };
  })();
  function showTeam() {
    var box = $('teams'); box.innerHTML = '';
    state.team = state.team || '';
    function hint() {
      $('teamHint').textContent = !state.team ? 'Choose the department this brief is for.'
        : 'This brief is for ' + state.team + '.';
    }
    // A drop-down: there are too many departments for chips. It opens on the person's own department when we know it.
    var sel = document.createElement('select'); sel.className = 'field'; sel.id = 'team'; sel.setAttribute('aria-label', 'Your department');
    var ph = document.createElement('option'); ph.value = ''; ph.textContent = 'Choose a department'; sel.appendChild(ph);
    CFG.departments.slice().sort(function (a, b) { return a.localeCompare(b, 'en', { sensitivity: 'base' }); }).forEach(function (d) {
      var o = document.createElement('option'); o.value = d; o.textContent = d; sel.appendChild(o);
    });
    sel.value = state.team;
    sel.onchange = function () { state.team = sel.value; if (window.applyAudience) applyAudience(); hint(); buildBrands(); brandsChanged(); refreshTitle(); };
    box.appendChild(sel);
    hint();
    buildBrands(); brandsChanged();
    $('formView').hidden = false;
    layout();
  }
  $('whoami').textContent = CFG.email ? 'Sending as ' + CFG.name + ' (' + CFG.email + ')' : 'We could not see your email. Open this page signed in to your Quantum account.';


  function codeOf(b) { return b.split(' ')[0]; }
  function titleCase(t) { return String(t); }   // sentence case (Quantum voice): keep the wording as written
  function titleCaseOld(t) {
    var small = ['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'vs', 'v'];
    var first = true;
    return String(t).replace(/[A-Za-z][A-Za-z0-9'\u2019]*/g, function (w, off, whole) {
      var isFirst = first; first = false;
      if (w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w)) return w; // keep acronyms like UK, SLW, CRM
      if (/[a-z][A-Z]/.test(w)) return w; // keep brand-style words like iGaming, LinkedIn
      var lower = w.toLowerCase();
      var isLast = !/[A-Za-z]/.test(whole.slice(off + w.length));
      if (!isFirst && !isLast && small.indexOf(lower) !== -1) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    });
  }
  // After a card collapses the page gets shorter. Keep the card where the person was looking instead of letting the page jump.
  // exact: keep the element exactly where it was (for tall cards that are picked in place). Otherwise it is nudged into a comfortable spot.
  function holdPos(el, find, exact) {
    var t0 = el.getBoundingClientRect().top;
    return function () {
      if (exact) {
        // Keep the picked card where it was for a moment while the page settles. Stops as soon as the person scrolls.
        var stop = false, t1 = Date.now(), halt = function () { stop = true; };
        window.addEventListener('wheel', halt, { once: true, passive: true }); window.addEventListener('touchmove', halt, { once: true, passive: true }); window.addEventListener('keydown', halt, { once: true });
        (function tick() { var n = find(); if (n && !stop) { var dy = n.getBoundingClientRect().top - t0; if (Math.abs(dy) > 1) window.scrollBy(0, dy); } if (!stop && Date.now() - t1 < 500) requestAnimationFrame(tick); })();
        return;
      }
      var n = find(); if (!n) return;
      var target = exact ? t0 : Math.min(Math.max(t0, 190), window.innerHeight - 240);
      window.scrollBy(0, n.getBoundingClientRect().top - target);
    };
  }
  // brands and regions are optional: the Review passes only the ones the versions use.
  function composeTitle(brands, regions) {
    var name = titleCase($('title').value.trim() || 'Project title');
    brands = brands || state.brands; regions = regions || state.regions;
    var codes = brands.length ? brands.map(codeOf).join('/') : 'BRAND';
    var regs = regions.length ? regions.join('/') : 'GEO';
    var dc = (CFG.departmentCodes || {})[state.team];
    return name + ' | ' + codes + ' | ' + regs + (dc ? ' | ' + dc : state.team ? '' : ' | DEPT');
  }
  function refreshTitle() { $('titlePreview').textContent = 'The title will read: ' + composeTitle() + (state.brands.length > 1 || state.regions.length > 1 ? '. Brands and geos your versions do not use are dropped.' : ''); }

  // Every choice says whether it takes one answer or one or more.
  function pickTag(multi) { var s = document.createElement('span'); s.className = 'pick'; s.textContent = multi ? 'Choose one or more' : 'Choose one'; return s; }
  function signpost(box, multi) {
    var lab = box.previousElementSibling; if (!lab || !lab.classList.contains('label')) lab = null;
    if (!lab && box.parentNode) lab = box.parentNode.querySelector(':scope > .label');
    if (lab && !lab.querySelector('.pick')) lab.appendChild(pickTag(multi));
  }
  var chipSync = [];
  function chips(id, list, key, multi, after) {
    var box = $(id); box.innerHTML = ''; signpost(box, multi);
    chipSync.push(function () {
      Array.prototype.forEach.call(box.children, function (c) {
        var on = multi ? state[key].indexOf(c.textContent) !== -1 : state[key] === c.textContent;
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
    list.forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', 'false'); b.textContent = v;
      b.onclick = function () {
        if (multi) {
          var i = state[key].indexOf(v);
          if (i === -1) state[key].push(v); else state[key].splice(i, 1);
        } else { state[key] = state[key] === v ? '' : v; }
        Array.prototype.forEach.call(box.children, function (c) {
          var on = multi ? state[key].indexOf(c.textContent) !== -1 : state[key] === c.textContent;
          c.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (after) after();
      };
      box.appendChild(b);
    });
  }
  function usesReq() { return state.formats.some(function (f) { return f !== 'Static' && f !== 'Motion' && f !== 'Product' && f !== 'Resources' && f !== 'Content/Copy'; }); }
  function newPersonaObj(uid) { return state.newPersonas.filter(function (n) { return n.uid === uid; })[0]; }
  function personaById(id) {
    var n = newPersonaObj(id);
    if (n) return { id: id, name: 'New Persona to Test' + (n.title.trim() ? ': ' + n.title.trim() : ''), brand: n.brand, region: n.region, isNew: true };
    return CFG.options.personas.filter(function (p) { return p.id === id; })[0];
  }
  function personaNewActive() { return state.personaNeed === 'Yes' && state.newPersonas.length > 0; }
  function personaLibActive() { return state.personaNeed === 'Yes'; }
  // One line saying what has been chosen, reused wherever personas are mentioned.
  function personaSumText() {
    var lib = personaLibActive() ? state.personas.length : 0, nw = personaNewActive() ? state.newPersonas.length : 0;
    return 'Chosen: ' + lib + ' from the library, ' + nw + ' new to test.';
  }
  function paintPersonaSum() {
    var h = $('personaSum'); if (!h) return;
    var names = (personaLibActive() ? state.personas.map(function (id) { var p = personaById(id); return p ? p.name : ''; }) : []).concat(personaNewActive() ? state.newPersonas.map(function (n) { return (n.title || '').trim() || 'Untitled new persona'; }) : []).filter(Boolean);
    h.innerHTML = ''; var b = document.createElement('b'); b.textContent = personaSumText(); h.appendChild(b);
    if (names.length) { var sp = document.createElement('span'); sp.textContent = ' ' + names.join(', '); h.appendChild(sp); }
  }
  function activePersonas() { return (personaLibActive() ? state.personas.slice() : []).concat(personaNewActive() ? state.newPersonas.map(function (n) { return n.uid; }) : []); }
  // The server numbers new personas by their position (new1, new2 ...), so versions are sent with those ids.
  function personaTag(p) { return p.isNew ? p.brand.split(' \u2014 ')[0] + ' ' + p.region : p.brand; }
  function srvPersonaIds(a) { return (Array.isArray(a) ? a : []).map(function (id) { var k = state.newPersonas.map(function (n) { return n.uid; }).indexOf(id); return k === -1 ? id : 'new' + (k + 1); }); }

// Client part 2 of 5. Libraries: brands, regions, personas, characters and the fit rules.
// These parts are pasted into one function by Index.html, in this order, so they share variables.
  // Closing tile for a library: talk to the owner about adding to it. The button opens a Slack chat with them.
  // Small "i" icon for the top right of a selector card. The tip shows on hover or keyboard focus.
  function tipEl(card, text) {
    if (!text) return;
    card.classList.add('has-tip');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'tip'; b.setAttribute('aria-label', 'More information');
    b.innerHTML = '<span class="tip-i" aria-hidden="true">i</span><span class="tipbox" role="tooltip"></span>';
    b.querySelector('.tipbox').textContent = text;
    b.addEventListener('click', function (e) { e.stopPropagation(); });
    // Flip the tip above the icon when it would run under the bottom bar.
    var place = function () { var bx = b.querySelector('.tipbox'); bx.classList.remove('up'); var r = b.getBoundingClientRect(); if (r.bottom + 36 + 140 > window.innerHeight - 90 && r.top > 200) bx.classList.add('up'); };
    b.addEventListener('mouseenter', place); b.addEventListener('focus', place);
    card.appendChild(b);
  }
  function contactTile(kind, noun, text) {
    var c = CFG.options.libraryContacts[kind], t = document.createElement('div'); t.className = 'ctile';
    t.innerHTML = '<span class="ctxt"><b></b><p></p></span><a class="btn btn-primary" target="_blank" rel="noopener"></a>';
    t.querySelector('b').textContent = 'Need a new or different ' + noun + '?';
    t.querySelector('p').textContent = text || ('Talk to ' + c.first + ' about adding to the library.');
    var a = t.querySelector('a'); a.textContent = 'Chat to ' + c.name;
    a.href = 'https://slack.com/app_redirect?channel=' + encodeURIComponent(c.slackId);
    return t;
  }
  // The libraries only offer what fits the brands and regions chosen in About this job (everything until something is chosen).
  function fitsJob(code, region) {
    // The item's brand must be chosen and run in the item's region, and that region must be chosen (or none chosen yet).
    var picked = state.brands.filter(function (l) { return CFG.brandInfo[l].code === code; });
    if (state.brands.length && !picked.length) return false;
    if (picked.length && picked.every(function (l) { return CFG.brandInfo[l].markets.indexOf(region) === -1; })) return false;
    return !state.regions.length || state.regions.indexOf(region) !== -1;
  }
  function personaFits(p) { return fitsJob(p.brand.split(' ')[0], p.region); }
  function characterFits(p) { return fitsJob(p.brandCode || p.brand.split(' ')[0], p.region); }
  function refreshLibraries() {
    state.newPersonas.forEach(function (n) { if (state.brands.indexOf(n.brand) === -1) n.brand = ''; if (state.regions.indexOf(n.region) === -1) n.region = ''; });
    renderNewPersonas();
    state.personas = state.personas.filter(function (id) { var p = personaById(id); return p && personaFits(p); });
    renderPersonas();
    // Library flow: choose a vertical, then a region, then the options appear. Only choices that lead somewhere are offered.
    function stage(p, items, fits, noRegion) {
      var vKey = p + 'Vertical', rKey = p + 'Region', eligible = items.filter(fits), vOk = {}, rOk = {};
      eligible.forEach(function (x) { vOk[x.vertical] = 1; });
      Array.prototype.forEach.call($(vKey).children, function (c) {
        var ok = !!vOk[c.textContent]; c.style.display = ok ? '' : 'none';
        if (!ok && state[vKey] === c.textContent) state[vKey] = '';
      });
      if (!state[vKey]) state[rKey] = '';
      eligible.filter(function (x) { return x.vertical === state[vKey]; }).forEach(function (x) { rOk[x.region] = 1; });
      Array.prototype.forEach.call($(rKey).children, function (c) {
        var ok = !!state[vKey] && !!rOk[c.textContent]; c.style.display = ok ? '' : 'none';
        if (!ok && state[rKey] === c.textContent) state[rKey] = '';
      });
      [vKey, rKey].forEach(function (k) { Array.prototype.forEach.call($(k).children, function (c) { c.setAttribute('aria-pressed', state[k] === c.textContent ? 'true' : 'false'); }); });
      $(p + 'RegionWrap').hidden = noRegion || !state[vKey];
      if (noRegion) { $(p + 'ListWrap').hidden = !eligible.length; $(p + 'VerticalWrap').hidden = true; }
      else $(p + 'ListWrap').hidden = !(state[vKey] && state[rKey]);
      $(p + 'StepHint').textContent = !eligible.length ? 'Nothing in the library fits your brands and geos yet.'
        : !state[vKey] && !noRegion ? 'Choose a vertical to continue.'
        : !noRegion && !state[rKey] ? 'Now choose a geo to see the options.' : '';
    }
    stage('p', CFG.options.personas, personaFits, true);
    renderPersonas(); refreshPersonaPickers();
  }
  function characterById(id) { return CFG.options.characters.filter(function (p) { return p.id === id; })[0]; }
  function refreshPersonaPickers() { detailRenderers.forEach(function (f) { f(); }); }
  function personaLayout() {
    $('personaYes').hidden = state.personaNeed !== 'Yes';
  }
  var NEW_MAX = 5;
  function npField(card, n, key, label, ph, area) {
    var f = document.createElement('div'); f.className = 'f';
    var lb = document.createElement('label'); lb.className = 'label'; lb.textContent = label; f.appendChild(lb);
    var el = document.createElement(area ? 'textarea' : 'input'); el.className = 'field'; el.value = n[key] || ''; el.placeholder = ph; el.maxLength = area ? 600 : (key === 'title' ? 100 : 200);
    if (area) el.style.minHeight = '70px';
    el.addEventListener('input', function () {
      n[key] = el.value; if (key === 'title') paintPersonaSum();
      if (key === 'title') Array.prototype.forEach.call(document.querySelectorAll('.newp-chip'), function (c) { if (c.getAttribute('data-uid') === n.uid) c.textContent = personaById(n.uid).name + ' \u00b7 ' + personaTag(personaById(n.uid)); });
    });
    n.els[key] = el; f.appendChild(el); card.appendChild(f); return f;
  }
  function npChoice(card, n, key, label, list) {
    var f = document.createElement('div'); f.className = 'f';
    var lb = document.createElement('span'); lb.className = 'label'; lb.textContent = label; f.appendChild(lb);
    var row = document.createElement('div'); row.className = 'chips'; f.appendChild(row);
    if (list.length === 1) n[key] = list[0];
    else if (list.indexOf(n[key]) === -1) n[key] = '';
    list.forEach(function (v) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = v.indexOf(' — ') !== -1 ? v.split(' — ')[0] : v; b.title = v;
      b.setAttribute('aria-pressed', n[key] === v ? 'true' : 'false');
      b.onclick = function () { n[key] = n[key] === v ? '' : v; Array.prototype.forEach.call(row.children, function (c, k) { c.setAttribute('aria-pressed', n[key] === list[k] ? 'true' : 'false'); }); refreshPersonaPickers(); };
      row.appendChild(b);
    });
    if (!list.length) { var h = document.createElement('p'); h.className = 'hint'; h.style.margin = '0'; h.textContent = 'Choose a ' + key + ' in section 1 first.'; f.appendChild(h); }
    n.els[key] = f; card.appendChild(f); return f;
  }
  var NP_FIELDS = [['title', 'persona title'], ['brand', 'brand'], ['region', 'geo'], ['motivator', 'motivator'], ['painPoints', 'pain points'], ['outcome', 'desired outcome'], ['failedAlt', 'failed alternatives'], ['lifeStage', 'life stage']];
  function npMissing(n) { return NP_FIELDS.filter(function (f) { return !String(n[f[0]] || '').trim(); }); }
  function renderNewPersonas() {
    var host = $('newPersonaList'); if (!host) return; host.innerHTML = '';
    state.newPersonas.forEach(function (n, i) {
      n.els = {};
      if (n.done && npMissing(n).length) n.done = false;
      var card = document.createElement('div'); card.className = 'npcard' + (n.done ? ' npdone' : ''); n.card = card;
      var head = document.createElement('div'); head.className = 'nphead';
      var tt = document.createElement('b'); tt.textContent = 'New Persona ' + (i + 1); head.appendChild(tt);
      var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'btn btn-danger btn-sm nprm'; rm.textContent = 'Remove';
      rm.onclick = function () { state.newPersonas.splice(i, 1); renderNewPersonas(); layout(); refreshPersonaPickers(); };
      if (n.done) {
        // A finished persona collapses to one summary row, like a finished version.
        var ed = document.createElement('button'); ed.type = 'button'; ed.className = 'btn btn-ghost btn-sm nprm'; ed.textContent = 'Edit';
        ed.onclick = function () { n.done = false; renderNewPersonas(); layout(); if (n.els.title) n.els.title.focus(); };
        var bt = document.createElement('div'); bt.className = 'npbtns'; bt.appendChild(ed); bt.appendChild(rm); head.appendChild(bt); card.appendChild(head);
        var sm = document.createElement('div'); sm.className = 'npsum';
        var nm = document.createElement('b'); nm.textContent = n.title; sm.appendChild(nm);
        var pl = document.createElement('span'); pl.className = 'pills';
        [n.brand.split(' \u2014 ')[0], n.region, n.lifeStage].filter(Boolean).forEach(function (t) { var e = document.createElement('span'); e.className = 'pl'; e.textContent = t; pl.appendChild(e); });
        sm.appendChild(pl); card.appendChild(sm); host.appendChild(card); return;
      }
      head.appendChild(rm); card.appendChild(head);
      npField(card, n, 'title', 'Persona title', 'For example: The Emotionally Overloaded Parent');
      npChoice(card, n, 'brand', 'Brand', state.brands);
      npChoice(card, n, 'region', 'Geo', state.regions);
      npField(card, n, 'motivator', 'Motivator', 'What drives them to act? For example relief, convenience or enjoyment.', true);
      npField(card, n, 'painPoints', 'Pain points', 'What are they struggling with? For example decision fatigue or time pressure.', true);
      npField(card, n, 'outcome', 'Desired outcome', 'What are they looking for? For example eating better, or more confidence.', true);
      npField(card, n, 'failedAlt', 'Failed alternatives', 'What have they already tried that did not work?', true);
      npField(card, n, 'lifeStage', 'Life stage', 'For example: Parent, Career focused, Empty nester');
      var dn = document.createElement('div'); dn.className = 'vdone npdn';
      var db = document.createElement('button'); db.type = 'button'; db.className = 'btn btn-primary btn-sm'; db.textContent = 'Complete persona';
      var dm = document.createElement('span'); dm.className = 'err'; dm.hidden = true;
      db.onclick = function () {
        var miss = npMissing(n);
        if (miss.length) { dm.textContent = 'Finish the ' + miss.map(function (m) { return m[1]; }).join(', ') + ' first.'; dm.hidden = false; showFieldErrors(miss.map(function (m) { return { el: n.els[m[0]], msg: 'Add the ' + m[1] + '.' }; })); return; }
        var keepP = holdPos(card, function () { return state.newPersonas[i] && state.newPersonas[i].card; });
        n.done = true; renderNewPersonas(); layout(); refreshPersonaPickers(); keepP();
        var add0 = $('addNewPersona'); if (add0 && !add0.disabled) add0.focus({ preventScroll: true });
      };
      var dh = document.createElement('span'); dh.className = 'vdone-hint'; dh.textContent = 'Finished with this persona? Press Complete to save it.'; db.textContent = '\u2713 ' + db.textContent;
      dn.appendChild(db); dn.appendChild(dh); dn.appendChild(dm); card.appendChild(dn);
      host.appendChild(card);
    });
    var open = state.newPersonas.some(function (n) { return !n.done; });
    var add = $('addNewPersona'); add.disabled = state.newPersonas.length >= NEW_MAX || open;
    var row = $('npAddRow'); if (row) row.classList.toggle('has', state.newPersonas.length > 0);
    $('newPersonaCount').textContent = open ? 'Complete the persona above to add another.' : state.newPersonas.length ? state.newPersonas.length + ' of ' + NEW_MAX + ' added.' : 'None added yet. You can add up to ' + NEW_MAX + '.'; paintPersonaSum();
  }
  $('addNewPersona').onclick = function () {
    if (state.newPersonas.length >= NEW_MAX) return;
    state.newPersonas.push({ uid: 'n' + (++state.newPersonaSeq), title: '', brand: '', region: '', motivator: '', painPoints: '', outcome: '', failedAlt: '', lifeStage: '', done: false, els: {} });
    renderNewPersonas(); layout(); refreshPersonaPickers();
    var last = state.newPersonas[state.newPersonas.length - 1]; if (last.els.title) last.els.title.focus();
  };

  function syncTarget() {
    if (!state.awareKnow) state.awareKnow = state.awarenessNone ? 'No' : (state.awareness.length ? 'Yes' : '');
    var t = $('targetF'); if (t) t.hidden = state.awareKnow !== 'No';
    var a = $('awarenessF'); if (a) a.hidden = state.awareKnow !== 'Yes';
  }
  window.syncTarget = syncTarget;
  function layout() {
    syncTarget();
    $('existingWrap').hidden = state.creativeIs !== 'Existing';
    var isStatic = state.formats.indexOf('Static') !== -1;
    var otherFmt = usesReq();
    $('staticWrap').hidden = !isStatic;
    $('motionWrap').hidden = state.formats.indexOf('Motion') === -1;
    $('productWrap').hidden = state.formats.indexOf('Product') === -1;
    $('copyWrap').hidden = state.formats.indexOf('Content/Copy') === -1;
    $('resourceWrap').hidden = state.formats.indexOf('Resources') === -1;
    if (window.lpDropLinks) window.lpDropLinks();
    personaLayout();
    renderReceipt();
    $('reqWrap').hidden = !otherFmt;
    $('deptWrap').hidden = !otherFmt;
    $('otherWrap').hidden = !otherFmt || state.requirements.indexOf('Other') === -1;
    refreshTitle();
  }
  // Brands are same-size cards: full name first, code beneath, then vertical and markets. They are always open, with a search box and a filter for each vertical.
  var brandFilter = 'All', brandQuery = '';
  function buildBrands() {
    var box = $('brands'); box.innerHTML = '';
    var list = CFG.options.brands;
    state.brands = state.brands.filter(function (l) { return list.indexOf(l) !== -1; });
    var segs = ['All'].concat((CFG.segments || ['Other']).filter(function (sg) { return list.some(function (l) { return (CFG.brandInfo[l].segment || 'Other') === sg; }); }));
    var fb = $('brandFilter'); fb.innerHTML = '';
    segs.forEach(function (sg) {
      var c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.textContent = sg; c.setAttribute('aria-pressed', brandFilter === sg ? 'true' : 'false');
      c.onclick = function () { brandFilter = sg; buildBrands(); };
      fb.appendChild(c);
    });
    var q = brandQuery.trim().toLowerCase();
    list.forEach(function (l) {
      var bi = CFG.brandInfo[l], seg = bi.segment || 'Other';
      if (brandFilter !== 'All' && seg !== brandFilter) return;
      if (q && (bi.code + ' ' + bi.name).toLowerCase().indexOf(q) === -1) return;
      var on = state.brands.indexOf(l) !== -1;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'bcard'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('data-l', l);
      b.innerHTML = '<span class="btx"><span class="bnm"></span><span class="bcd"></span><span class="bft"></span></span><span class="btick" aria-hidden="true">\u2713</span>';
      b.querySelector('.bnm').textContent = bi.name + ' - ' + bi.code; b.querySelector('.bcd').remove();
      b.querySelector('.bft').textContent = seg + ' - ' + bi.markets.join(', ');
      b.onclick = function () {
        var i = state.brands.indexOf(l);
        if (i === -1) state.brands.push(l); else state.brands.splice(i, 1);
        b.setAttribute('aria-pressed', i === -1 ? 'true' : 'false');
        brandsChanged();
      };
      box.appendChild(b);
    });
    if (!box.children.length) { var em = document.createElement('p'); em.className = 'hint'; em.textContent = 'No brands match that search.'; box.appendChild(em); }
  }
  $('brandQ').oninput = function () { brandQuery = this.value; buildBrands(); };

  // Every market is always shown. Markets no chosen brand runs in are greyed out, and a market that stops being
  // allowed when the brand changes is cleared.
  var regionAuto = false;
  function brandsChanged() {
    var avail = [];
    state.brands.forEach(function (l) { CFG.brandInfo[l].markets.forEach(function (r) { if (avail.indexOf(r) === -1) avail.push(r); }); });
    var restrict = state.brands.length > 0;
    if (restrict) state.regions = state.regions.filter(function (r) { return avail.indexOf(r) !== -1; });
    // When the chosen brands share one market there is nothing to choose: it is set for them and the question is hidden.
    // It still counts in the title, the summaries and the tracking sheet.
    var onlyMarket = restrict && avail.length === 1;
    if (onlyMarket) { state.regions = [avail[0]]; regionAuto = true; }
    else if (regionAuto) { state.regions = []; regionAuto = false; }
    var box = $('regions'); box.innerHTML = '';
    $('regionF').hidden = !restrict || onlyMarket;
    CFG.options.regions.filter(function (r) { return restrict && avail.indexOf(r) !== -1; }).forEach(function (r) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = r;
      b.setAttribute('aria-pressed', state.regions.indexOf(r) !== -1 ? 'true' : 'false');
      b.onclick = function () {
        var i = state.regions.indexOf(r);
        if (i === -1) state.regions.push(r); else state.regions.splice(i, 1);
        brandsChanged();
      };
      box.appendChild(b);
    });
    var divs = [];
    state.brands.forEach(function (l) {
      var by = CFG.brandInfo[l].divisionBy;
      state.regions.forEach(function (r) { if (by[r] && divs.indexOf(by[r]) === -1) divs.push(by[r]); });
    });
    $('divHint').textContent = !state.brands.length ? ''
      : !state.regions.length ? 'Pick the market this brief is for.'
      : 'Division: ' + divs.join(', ');
    layout();
    refreshLibraries();
    if (window.renderAwareness) renderAwareness();
  }
  buildBrands(); brandsChanged();
  chips('creativeIs', ['New', 'Existing'], 'creativeIs', false, function () { layout(); syncExistingNote(); });
  chips('awareKnow', ['Yes', 'No'], 'awareKnow', false, function () {
    state.awarenessNone = state.awareKnow === 'No';
    if (state.awareKnow !== 'Yes') state.awareness = [];
    if (window.renderAwareness) renderAwareness(); syncTarget(); if (window.refreshPersonaPickers) refreshPersonaPickers();
  });
  chips('compliance', ['Yes', 'No'], 'compliance', false, function () { $('complianceHint').hidden = state.compliance !== 'No'; });
  chips('formats', CFG.options.formats, 'formats', true, layout);
  // Every department except Performance Marketing: internal or external, and for external B2C or B2B.
  window.isPM = function () { return !state.team || state.team === 'Performance Marketing'; };
  window.audSegCode = function () { return state.audSeg === 'B2C' || state.audSeg === 'B2B' || state.audSeg === 'Corporate' ? state.audSeg : ''; };
  window.audLabel = function () { return state.audKind === 'Internal' ? 'Internal' : state.audKind === 'External' ? 'External' + (audSegCode() ? ': ' + audSegCode() : '') : ''; };
  window.applyAudience = function () {
    var pm = isPM();
    $('audPM').hidden = !pm; $('audOther').hidden = pm; $('audSegF').hidden = pm || state.audKind !== 'External';
    var h = document.querySelector('[data-step="2"] .pane-h .hint');
    if (h) { if (!h.getAttribute('data-pm')) h.setAttribute('data-pm', h.textContent); h.textContent = pm ? h.getAttribute('data-pm') : 'Tell us who the creative is for.'; }
    if (!pm) { state.awareness = []; state.awarenessNone = false; state.awareKnow = ''; state.personaNeed = ''; if (window.syncNeed) syncNeed(); if (window.renderAwareness) renderAwareness(); syncTarget(); layout(); }
  };
  // Audience options are cards with a tool tip, like creative intent.
  function audCards(id, key, items, onSet) {
    var grid = $(id); grid.innerHTML = '';
    function sync() { Array.prototype.forEach.call(grid.children, function (c, k) { var on = state[key] === items[k].v; c.classList.toggle('on', on); c.querySelector('.mt-head').setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    items.forEach(function (o) {
      var card = document.createElement('div'); card.className = 'mt';
      card.innerHTML = '<button type="button" class="mt-head" aria-pressed="false"><span class="box">\u2713</span><span><b></b><span class="s"></span></span></button>';
      card.querySelector('b').textContent = o.t; card.querySelector('.s').textContent = o.d;
      card.querySelector('.mt-head').onclick = function () { state[key] = state[key] === o.v ? '' : o.v; sync(); if (onSet) onSet(); };
      tipEl(card, o.tip); grid.appendChild(card);
    });
    chipSync.push(sync); sync();
  }
  audCards('audKind', 'audKind', [
    { v: 'Internal', t: 'Internal', d: 'For colleagues at Quantum.', tip: 'Internal. This creative is for people at Quantum, not for our customers or partners.' },
    { v: 'External', t: 'External', d: 'For people outside Quantum.', tip: 'External. This creative will be seen by people outside Quantum, either the end consumer or one of our partners.' }
  ], function () { if (state.audKind !== 'External') state.audSeg = ''; chipSync.forEach(function (f) { f(); }); applyAudience(); });
  audCards('audSeg', 'audSeg', [
    { v: 'B2C', t: 'End consumer', d: 'The customers of the brands we partner with.', tip: 'B2C. This creative will be delivered to the customers of the brands we partner with.' },
    { v: 'B2B', t: 'Partners', d: 'A partner brand or merchant, not the end user.', tip: 'B2B. This is directly to a partner or merchant, not the end user.' },
    { v: 'Corporate', t: 'Corporate', d: 'The wider public, such as our website and LinkedIn.', tip: 'Corporate. This creative is for the wider public, such as investors, press, candidates and followers on our website or LinkedIn. It is not for end consumers or partners.' }
  ]);
  chips('personaNeed', ['Yes', 'No'], 'personaNeed', false, function () { layout(); refreshPersonaPickers(); });
  function syncNeed() { Array.prototype.forEach.call($('personaNeed').children, function (c) { c.setAttribute('aria-pressed', c.textContent === state.personaNeed ? 'true' : 'false'); }); }
  syncNeed(); renderNewPersonas();
  chips('pVertical', CFG.options.personaFilters.verticals, 'pVertical', false, refreshLibraries);
  chips('pRegion', CFG.options.personaFilters.regions, 'pRegion', false, refreshLibraries);
  // The library list is rebuilt when a filter changes. Picks are kept even while a persona is filtered out.
  function renderPersonas() {
    var box = $('personaList'); box.innerHTML = '';
    var shown = CFG.options.personas.filter(function (p) {
      return personaFits(p);
    });
    // With more than one market, personas sit under a heading for each market so a pick is never mistaken for the other one.
    var mkts = []; shown.forEach(function (p) { if (mkts.indexOf(p.region) === -1) mkts.push(p.region); });
    shown = mkts.reduce(function (a, r) { return a.concat(shown.filter(function (p) { return p.region === r; })); }, []);
    var lastR = '';
    shown.forEach(function (p) {
      if (mkts.length > 1 && p.region !== lastR) { lastR = p.region; var gh = document.createElement('div'); gh.className = 'mt-group label'; gh.textContent = p.region + ' personas'; box.appendChild(gh); }
      var on = state.personas.indexOf(p.id) !== -1;
      var card = document.createElement('div'); card.className = 'mt pcard compact' + (on ? ' on' : '');
      card.innerHTML = '<button type="button" class="mt-head" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="box">✓</span><span class="pbody"><b></b><span class="ptags"></span></span></button>';
      card.querySelector('b').textContent = p.name;
      // Name first, then just enough to tell personas apart. The full detail lives in the library.
      [p.brand].forEach(function (t) { var sp = document.createElement('span'); sp.className = 'ptag'; sp.textContent = t; card.querySelector('.ptags').appendChild(sp); });
      card.setAttribute('data-id', p.id);
      card.querySelector('.mt-head').onclick = function () { togglePersona(p.id); };
      box.appendChild(card);
    });
    box.appendChild(contactTile('persona', 'persona'));
    $('pEmpty').hidden = shown.length > 0;
    counts(shown.length);
  }
  // One place to pick or drop a persona, so the tiles and the library overlay always agree.
  function togglePersona(id) {
    var i = state.personas.indexOf(id);
    if (i === -1) state.personas.push(id); else state.personas.splice(i, 1);
    syncPersonaUI(); counts(); refreshPersonaPickers();
  }
  function syncPersonaUI() {
    Array.prototype.forEach.call(document.querySelectorAll('#personaList .pcard, #plBody .plcard'), function (c) {
      var on = state.personas.indexOf(c.getAttribute('data-id')) !== -1;
      c.classList.toggle('on', on);
      var h = c.querySelector('.mt-head'); if (h) h.setAttribute('aria-pressed', on ? 'true' : 'false');
      var b = c.querySelector('.plpick'); if (b) { b.textContent = on ? 'Added' : 'Add to brief'; b.className = 'btn btn-sm plpick ' + (on ? 'btn-primary' : 'btn-ghost'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    });
  }
  // The library overlay: every persona for the brands and markets chosen, with the detail from the Persona Library sheet.
  function renderPersonaLib() {
    var body = $('plBody'); body.innerHTML = '';
    var list = CFG.options.personas.filter(personaFits);
    $('plSub').textContent = list.length ? 'Showing ' + list.length + ' personas for your brands and markets. Add the ones you want, then close.' : 'No personas for the brands and markets chosen yet.';
    list.forEach(function (p) {
      var c = document.createElement('section'); c.className = 'plcard pv-sec'; c.setAttribute('data-id', p.id);
      var hd = document.createElement('div'); hd.className = 'pv-h';
      var h = document.createElement('h3'); h.textContent = p.name; hd.appendChild(h);
      var pick = document.createElement('button'); pick.type = 'button'; pick.className = 'btn btn-sm btn-ghost plpick'; pick.onclick = function () { togglePersona(p.id); };
      hd.appendChild(pick); c.appendChild(hd);
      var tags = document.createElement('div'); tags.className = 'ptags';
      [p.brand, p.division, p.status, p.source].forEach(function (t) { if (!t) return; var sp = document.createElement('span'); sp.className = 'ptag'; sp.textContent = t; tags.appendChild(sp); });
      c.appendChild(tags);
      var ul = document.createElement('ul'); ul.className = 'ptraits';
      p.traits.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
      c.appendChild(ul);
      var ft = document.createElement('p'); ft.className = 'hint'; ft.style.margin = '0 0 var(--s3)';
      ft.appendChild(document.createTextNode('Owner: ' + (p.owner || '—') + ' · '));
      var a = document.createElement('a'); a.href = p.link; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Full persona in Confluence'; ft.appendChild(a);
      c.appendChild(ft);
      body.appendChild(c);
    });
    syncPersonaUI();
  }
  function openPersonaLib() { renderPersonaLib(); $('plBack').hidden = false; $('plClose').focus(); }
  function closePersonaLib() { $('plBack').hidden = true; $('personaLibBtn').focus(); }
  $('personaLibBtn').onclick = openPersonaLib;
  $('plClose').onclick = closePersonaLib;
  $('plBack').addEventListener('click', function (e) { if (e.target === $('plBack')) closePersonaLib(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('plBack').hidden) closePersonaLib(); });
  function counts(n) {
    if (typeof n === 'number') counts.shown = n;
    var total = CFG.options.personas.filter(personaFits).length;
    $('pCount').textContent = 'Showing ' + counts.shown + ' of ' + total + ' personas for your brands and geos. ' + state.personas.length + ' selected.'; paintPersonaSum();
  }
  renderPersonas();

  function initials(n) { return n.split(/\s+/).slice(-1)[0].charAt(0).toUpperCase(); }
  function photoEl(p, host) {
    if (p.photo) {
      var im = document.createElement('img'); im.alt = p.name; im.loading = 'lazy'; im.src = p.photo;
      im.onerror = function () { host.textContent = initials(p.name); };
      host.appendChild(im);
    } else { host.textContent = initials(p.name); }
  }
  refreshLibraries();


// Client part 3 of 5. Production: versions, variations, pickers and the per-version time maths.
// These parts are pasted into one function by Index.html, in this order, so they share variables.
  function fmtMins(m) {
    var h = Math.floor(m / 60), r = m % 60;
    return h && r ? h + 'h ' + r + 'm' : h ? h + 'h' : r + 'm';
  }
  var VER_PH = 'Tell us about the concept and idea you would like to produce.';
  var COPY_PH = 'Write the copy, or tell us about this variation. What should change in the words?';
  var MOTION_VER_PH = 'Tell us about the concept you want produced. If it needs a script, include the dialogue or voiceover and any key actions.';
  var MOTION_HOOK_PH = 'You have 1 to 3 seconds to grab attention. What is the hook, and what is the message behind it: an offer, a product, or the brand?';
  function copyPh() { return 'What should change in the words or the hook? Use it for an offer or a brand message.'; }
  var COPY_VER_PH = 'Tell us about the copy you need: what it is for and what it should say.';
  var IMG_PH = 'Tell us about the visual/image variation. Is it a different image or a game?';
  function mk(m) { return m.id || m.name; }
  // The video type decides which fields a version has and, for Brand and B-Roll Batch, its own time.
  function typeDef(x, i) { var n = ((x.vty && x.vty[i]) || [])[0]; return (CFG.options.videoTypes || []).filter(function (t) { return t.name === n; })[0] || {}; }
  // Product versions: the section lists types (Landing page, Merchant logo, App). A type decides the media types, or asks for dimensions.
  function prodType(sec, x, i) { var n = ((x.vty && x.vty[i]) || [])[0]; return (sec.types || []).filter(function (t) { return t.name === n; })[0] || null; }
  function prodMedia(sec, pt) { return sec.media.filter(function (m) { return !sec.types || (pt && (!m.types || m.types.indexOf(pt.name) !== -1)); }); }
  function batchText(v, bt) { return (bt[v.key] || [v.def]).map(function (o) { return o === CFG.options.batchOther ? 'Other: ' + (bt[v.key + 'Other'] || '') : o; }).join(', '); }
  function kindName(k) { return k === 'motion' ? 'Motion' : k === 'copy' ? 'Copy' : k === 'product' ? 'Product' : k === 'resource' ? 'Resources' : 'Static'; }
  function typeAdj(x, i, kind) { var tm = CFG.sla.typeVersionMins || {}, n = ((x.vty && x.vty[i]) || [])[0]; return kind === 'motion' && tm[n] !== undefined ? tm[n] - vMins(kind) : 0; }
  function ml(m) { return m.label || m.name; }
  function vMins(kind) { return kind === 'motion' ? CFG.sla.motionVersionMins : kind === 'copy' ? CFG.sla.copyVersionMins : CFG.sla.versionMins; }
  function mMins(kind) { return kind === 'motion' && CFG.sla.motionMediaMins ? CFG.sla.motionMediaMins : CFG.sla.mediaMins; }
  function wMins(kind) { return kind === 'motion' ? CFG.sla.motionVariationMins : kind === 'copy' ? CFG.sla.copyVariationMins : CFG.sla.variationMins; }
  // An added hook has its own rate on static and motion (CP-11). Copy keeps its own variation rate.
  function hMins(kind) { return kind === 'copy' ? wMins(kind) : CFG.sla.hookRateMins; }
  function ml0(m) { return m.label || m.name; }
  // Media-only sections have no version time. Each row is what the work itself takes.
  function mediaOnlyRows(sec) {
    if (sec.logoMins) return [['Each logo, at each size', fmtMins(sec.logoMins), '30 logos at 3 sizes is ' + fmtMins(30 * 3 * sec.logoMins)]];
    return sec.media.map(function (m) { return m.qty ? [m.name + ', each ' + m.qty.one, fmtMins(m.unitMins), 'Time is the number of ' + m.qty.many + ' x ' + fmtMins(m.unitMins)] : [ml0(m), fmtMins(m.mins), 'A separate deliverable. No version time']; });
  }
  function slaRows(kind) {
    var mo = kind === 'motion';
    if (kind === 'copy') return [
      ['Each version', fmtMins(vMins(kind)), 'includes its base copy'],
      ['Each extra persona', fmtMins(vMins(kind)), 'counts like another version'],
      ['Each added copy variation', fmtMins(wMins(kind)), '']
    ];
    return [
      ['Each version', fmtMins(vMins(kind)), 'includes its base ' + (mo ? 'on screen text hook' : 'copy/hook')],
      mo && CFG.sla.typeVersionMins ? ['Brand version', fmtMins(CFG.sla.typeVersionMins['Brand']), 'replaces the version time'] : null,
      mo && CFG.sla.typeVersionMins ? ['B-Roll Batch', fmtMins(CFG.sla.typeVersionMins['B-Roll (Batch)']), 'flat, however many clips or personas'] : null,
      ['Each extra persona' + (mo ? ' or video element' : ''), fmtMins(vMins(kind)), 'counts like another version'],
      ['Each added ' + (mo ? 'on screen text hook' : 'copy/hook') + ' variation', fmtMins(hMins(kind)), ''],
      ['Each added visual/image variation', fmtMins(wMins(kind)), ''],
      ['Each media type', fmtMins(mMins(kind)), 'for each version. Supporting Assets count as a media type']
    ];
  }
  function paintSla(root, kind, sec) {
    var dl = root.querySelector('.slatable'); if (!dl) return; dl.innerHTML = '';
    (sec && sec.flatMins ? [['Each module', fmtMins(sec.flatMins), 'whatever the media type']] : sec && sec.mediaOnly ? mediaOnlyRows(sec) : slaRows(kind)).filter(Boolean).forEach(function (r) {
      var dt = document.createElement('dt'); dt.textContent = r[0] + (r[2] ? ' ' : ''); if (r[2]) { var s = document.createElement('span'); s.textContent = '(' + r[2] + ')'; dt.appendChild(s); }
      var dd = document.createElement('dd'); dd.textContent = r[1]; dl.appendChild(dt); dl.appendChild(dd);
    });
  }

  // The personas offered to a version: only those for its brand and, once chosen, its market.
  function personasFor(x, i) {
    var vcode = x.vb[i] && CFG.brandInfo[x.vb[i]] ? CFG.brandInfo[x.vb[i]].code : '';
    return activePersonas().filter(function (id) { var q = personaById(id); return q && vcode && (q.isNew ? (q.brand === x.vb[i] && (!x.vm[i] || q.region === x.vm[i])) : (q.brand.split(' ')[0] === vcode && (!x.vm[i] || q.region === x.vm[i]))); });
  }
  var sectionApi = {};
  var dupInfo = {};
  // When Motion, Static or Product is switched off, the links between them go too, and the attached landing page versions with them.
  window.lpDropLinks = function () {
    var api = sectionApi['product:landing-page'], any = false;
    [['motion', state.motion, 'Motion'], ['static', state.sections, 'Static']].forEach(function (g) {
      Object.keys(g[1] || {}).forEach(function (id) {
        var m = g[1][id]; if (!m || !m.vlp) return;
        var off = state.formats.indexOf('Product') === -1 || state.formats.indexOf(g[2]) === -1, touched = false;
        m.vlp.forEach(function (uid, n) { if (uid && off) { if (api) api.removeBySrc(uid); delete dupInfo[uid]; m.vlp[n] = ''; touched = true; } });
        if (touched) { any = true; var a = sectionApi[g[0] + ':' + id]; if (a) a.refresh(); }
      });
    });
    return any;
  };
  // The landing page cards under Supporting Assets. Each one adds a version to Product, in the Landing page section.
  var LPS = { std: { card: 'Static landing page', media: 'landing-standard', label: 'Standard Landing Page' }, int: { card: 'Interactive landing page', media: 'landing-interactive', label: 'Interactive Landing Page' } };
  // After a reload the saved answers come back but the links do not, so look the copy up again from the motion version that made it.
  function dupOf(uid) {
    if (!uid) return null;
    if (dupInfo[uid]) return dupInfo[uid];
    var found = null;
    [['Motion', state.motion, CFG.options.motionSections, 'motion'], ['Static', state.sections, CFG.options.staticSections, 'static']].forEach(function (g) {
      Object.keys(g[1] || {}).forEach(function (id) {
        var m = g[1][id]; if (!m || found) return;
        var isLp = !!(m.vlp && m.vlp.indexOf(uid) !== -1), isDup = !!(m.vdup && m.vdup.indexOf(uid) !== -1);
        if (!isLp && !isDup) return;
        var ms = g[2].filter(function (q) { return q.id === id; })[0], arr = isLp ? m.vlp : m.vdup;
        var rf = function () { var a = sectionApi[g[3] + ':' + id]; if (a) a.refresh(); };
        found = {
          lp: isLp, from: g[0], what: isLp ? 'the landing pages' : 'Duplicate for static',
          where: function () { return (ms ? ms.name : id) + ' \u00b7 Version ' + (arr.indexOf(uid) + 1); },
          no: function () { return arr.indexOf(uid) + 1; },
          untick: function () { var k = arr.indexOf(uid); if (k >= 0) arr[k] = ''; delete dupInfo[uid]; rf(); },
          aware: function () { var k = arr.indexOf(uid); return (k >= 0 && m.va && m.va[k]) ? m.va[k].slice() : []; },
          refresh: rf
        };
      });
    });
    if (found) dupInfo[uid] = found;
    return found;
  }  // copies made with Duplicate for static: where each came from, and how to untick it there
  function mediaUnits(x) { var n = 0; for (var i = 0; i < x.v; i++) n += (x.vmed && x.vmed[i] || []).length; return n; }
  function supCount(sec, x) { return sec.media.filter(function (m) { return m.supporting && x.media.indexOf(mk(m)) !== -1; }).length; }
  // Counts come from what is added to each version. The first hook is the base and sits inside the version time. Every visual/image variation is added.
  // Hooks or images beyond the base are variations. A persona or video style beyond the first counts like another version.
  // A media type can carry its own time (AppLovin on motion). Its difference from the standard media time is added to adj.
  function perUnit(k) { var r = 0; (CFG.options.motionSections || []).forEach(function (sc) { sc.media.forEach(function (m) { if (mk(m) === k && m.perUnitMins) r = m.perUnitMins; }); }); return r; }
  function calc(x, kind) {
    var o = { mult: 0, work: [], am: 0, amAppl: 0, appl: 0, hooks: 0, images: 0, personas: 0, styles: 0, th: 0, ti: 0, cw: 0, adj: 0, clips: 0, clipsExtra: 0 };
    for (var i = 0; i < x.v; i++) {
      var T = typeDef(x, i), nh = (x.ct[i] || []).length, ni = T.noVisual ? 0 : (x.mt[i] || []).length;
      o.th += nh; o.ti += ni; if (x.vcw[i] && nh) o.cw += nh;
      o.hooks += Math.max(0, nh - 1); o.images += ni;
      o.personas += T.batch ? 0 : Math.max(0, (x.vp[i] || []).length - 1); o.styles += T.noStyle ? 0 : Math.max(0, (x.vs[i] || []).length - 1);
      o.adj += x.vty ? typeAdj(x, i, 'motion') : 0;
      // Assets are files that get made: a file per media type on each version. A B-Roll Batch makes clips instead.
      if (!T.batch) {
        // One asset per media type, multiplied by the hook (text) versions, the image variations and the personas.
        var mN = ((x.vmed && x.vmed[i]) || []).length, hF = Math.max(1, nh), iF = 1 + ni, pF = Math.max(1, (x.vp[i] || []).length), mV = mN * hF * iF * pF;
        o.mult += mV;
        if (mN) o.work.push({ i: i, mN: mN, hF: hF, iF: iF, pF: pF, total: mV });
      }
      if (!T.batch) { var vmL = (x.vmed && x.vmed[i]) || []; o.am += vmL.length; if (kind === 'motion') vmL.forEach(function (k) { if (perUnit(k)) o.amAppl++; }); }
      if (kind === 'motion' || kind === 'static') (x.vmed && x.vmed[i] || []).forEach(function (k) { var pu = perUnit(k); if (pu) { o.adj += pu - mMins(kind); o.appl++; } });
      if (T.batch && x.vbr && x.vbr[i]) { var nc = Math.max(1, +x.vbr[i].clips || 1); o.clips += nc; o.clipsExtra += nc - 1; }
    }
    o.units = x.v + o.personas; o.vars = o.hooks + o.images + o.styles;
    return o;
  }
  // Landing pages are timed by media type alone: each type carries its own minutes and there is no version time.
  function dimList(x, i) { var d = x.vdim && x.vdim[i]; d = Array.isArray(d) ? d : (d ? [d] : []); return d.map(function (t) { return (t || '').trim(); }).filter(Boolean); }
  function qtyOf(x, i, k) { var q = x.vqty && x.vqty[i]; return Math.max(0, parseInt(q && q[k], 10) || 0); }
  // Time and assets for one version of a media-only section: landing page media are fixed, app media are per slide, a merchant list is per logo and size.
  function mediaOnlyVersion(sec, x, i) {
    var mins = 0, assets = 0;
    (x.vmed && x.vmed[i] || []).forEach(function (k) {
      var m = sec.media.filter(function (q) { return mk(q) === k; })[0]; if (!m) return;
      if (m.qty) { var n = qtyOf(x, i, k); mins += n * m.unitMins; assets += n; }
      else if (m.auto) { var l = Math.max(0, parseInt(x.vlogos && x.vlogos[i], 10) || 0) * dimList(x, i).length; mins += l * (sec.logoMins || 0); assets += l; }
      else { mins += m.mins || 0; assets += m.assetsPer || 1; }
    });
    return { mins: mins, assets: assets };
  }
  function mediaOnlyMins(sec, x) { var t = 0; for (var i = 0; i < x.v; i++) t += mediaOnlyVersion(sec, x, i).mins; return t; }
  function mediaOnlyAssets(sec, x) { var t = 0; for (var i = 0; i < x.v; i++) t += mediaOnlyVersion(sec, x, i).assets; return t; }
  function secAssets(x, kind, sec) { var c = calc(x, kind); return (kind === 'copy' || (sec && sec.flatMins)) ? c.units + c.vars : c.mult + c.styles + c.clips; }
  function secMins(x, n, kind, sup, sec) { if (sec && sec.flatMins) return calc(x, kind).units * sec.flatMins; if (sec && sec.mediaOnly) return mediaOnlyMins(sec, x); var c = calc(x, kind); return c.units * vMins(kind) + c.adj + (c.vars - c.hooks) * wMins(kind) + c.hooks * hMins(kind) + n * mMins(kind) + c.cw * (CFG.sla.copywriterMins || 5); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  function buildSection(sec, kind) {
    var isCopy = kind === 'copy';
    var HK = kind === 'motion' ? 'On Screen Text Hook' : 'Copy/hook', hk = HK.toLowerCase();
    function joinList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
    function explainerHtml() {
      var one = function (t) { return '<div class="explainer"><p>' + t + '</p></div>'; };
      if (isCopy) return one('<b>A version is one new piece of copy.</b> Add one, choose the tone, then add variations.');
      if (sec.simple) return one('<b>A version is one new video.</b> Add one, describe it, then choose the media types.');
      if (sec.logoMins) return one('<b>A merchant list is one set of logos.</b> Add one, give the number of logos and the sizes.');
      if (sec.media && sec.media.some(function (m) { return m.qty; })) return one('<b>A version is one app job.</b> Add one, choose Appstore or App Screens, then give the number of slides.');
      if (sec.types) return one('<b>A version is one ' + sec.name.toLowerCase() + '.</b> Add one, then tell us what you need.');
      if (sec.noHook && sec.noVisual) return one('<b>A version is one new template.</b> Add one, then choose the media types.');
      return one('<b>A version is one new concept.</b> Add one, then add ' + hk + ' or visual/image variations inside it.');
    }
    var store = kind === 'motion' ? state.motion : isCopy ? state.copy : kind === 'product' ? state.product : state.sections;
    var IT = sec.itemName || 'Version';
    var st = store[sec.id] = { v: 0, media: [], vt: [], ct: [], mt: [], vu: [], vi: [], vp: [], vb: [], vm: [], vba: [], vma: [], vch: [], vn: [], va: [], vs: [], vsd: [], vty: [], vit: [], vcw: [], vbr: [], vcol: [], vcx: [], vtn: [], vts: [], vsrc: [], vmed: [], vsov: [], vdup: [], vlp: [], vdim: [], vqty: [], vlogos: [] };
    var root = document.createElement('div'); root.className = 'acc glass-inset';
    root.innerHTML =
      '<button type="button" class="acc-head" aria-expanded="false"><span><h2></h2><span class="s"></span></span><span class="chev" aria-hidden="true">▾</span></button>' +
      '<div class="acc-body" hidden>' +
        '<section class="sub"><h3>Versions</h3>' +
        explainerHtml() +
        '<div class="details"></div>' +
        '</section>' +
      '</div>';
    root.querySelector('h2').textContent = sec.name;
    paintSla(root, kind, sec);
    var head = root.querySelector('.acc-head'), body = root.querySelector('.acc-body'), sum = root.querySelector('.s');
    head.onclick = function () {
      var open = head.getAttribute('aria-expanded') !== 'true';
      head.setAttribute('aria-expanded', open ? 'true' : 'false'); body.hidden = !open;
    };
    var det = root.querySelector('.details');
    function refs(host, i) {
      var d = document.createElement('div'); d.className = 'refs';
      var a = document.createElement('div');
      a.innerHTML = '<span class="label">Reference URL (optional)</span>';
      var u = document.createElement('input'); u.type = 'url'; u.className = 'field'; u.maxLength = 500; u.placeholder = 'https://'; u.value = st.vu[i] || '';
      u.addEventListener('input', function () { st.vu[i] = u.value; });
      a.appendChild(u);
      var b = document.createElement('div');
      b.innerHTML = '<span class="label">Reference images (optional)<span class="pick">Up to 3</span></span>';
      if (!st.vi[i] || !Array.isArray(st.vi[i])) st.vi[i] = [];
      var row = document.createElement('div'); row.className = 'refimg';
      var inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true; inp.accept = 'image/png,image/jpeg,image/webp,image/gif';
      var thumbs = document.createElement('span'); thumbs.className = 'refthumbs';
      var pick = document.createElement('button'); pick.type = 'button'; pick.className = 'btn btn-ghost btn-sm';
      var nm = document.createElement('span'); nm.className = 'nm';
      function show() {
        var ims = st.vi[i]; thumbs.innerHTML = '';
        ims.forEach(function (im, k) {
          var w = document.createElement('span'); w.className = 'refthumb';
          var t = document.createElement('img'); t.alt = im.name; t.src = im.preview; w.appendChild(t);
          var x = document.createElement('button'); x.type = 'button'; x.className = 'refx'; x.setAttribute('aria-label', 'Remove ' + im.name); x.textContent = '\u00d7';
          x.onclick = function () { ims.splice(k, 1); nm.textContent = ''; show(); };
          w.appendChild(x); thumbs.appendChild(w);
        });
        pick.hidden = ims.length >= 3; pick.textContent = ims.length ? 'Add another' : 'Upload images';
        if (ims.length >= 3 && !nm.textContent) nm.textContent = 'That is the most for one version.';
      }
      pick.onclick = function () { nm.textContent = ''; inp.click(); };
      function addFile(f, done) {
        if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) { nm.textContent = 'Use a PNG, JPG, WebP or GIF.'; return done(); }
        if (f.size > 12 * 1024 * 1024) { nm.textContent = 'That image is too large. Use one under 12 MB.'; return done(); }
        var rd = new FileReader();
        rd.onload = function () {
          var img = new Image();
          img.onload = function () {
            var s = Math.min(1, 1600 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
            cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
            var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
            var url = cv.toDataURL('image/jpeg', 0.85);
            if (st.vi[i].length < 3) st.vi[i].push({ name: f.name.replace(/\.[^.]+$/, '') + '.jpg', type: 'image/jpeg', data: url.split(',')[1], preview: url });
            done();
          };
          img.onerror = function () { nm.textContent = 'We could not read that image.'; done(); };
          img.src = rd.result;
        };
        rd.readAsDataURL(f);
      }
      inp.onchange = function () {
        var files = Array.prototype.slice.call(inp.files || []); inp.value = '';
        var room = 3 - st.vi[i].length; if (files.length > room) { nm.textContent = 'Only the first ' + room + ' were added. The limit is 3 per version.'; files = files.slice(0, room); }
        (function next() { var f = files.shift(); if (!f) { show(); queueProgress(); return; } addFile(f, next); })();
      };
      row.appendChild(thumbs); row.appendChild(pick); row.appendChild(nm); row.appendChild(inp);
      b.appendChild(row); d.appendChild(a); d.appendChild(b); host.appendChild(d);
      show();
    }
    // Multi-select chips for a version. arr is the version's own array, changed in place.
    function chipsMulti(host, label, opts, arr, noteFn, lockNote, single) {
      var d = document.createElement('div'); d.className = 'vpick';
      var lb = document.createElement('span'); lb.className = 'label'; lb.textContent = label; lb.appendChild(pickTag(!single)); d.appendChild(lb);
      var row = document.createElement('div'); row.className = 'chips';
      var note = document.createElement('p'); note.className = 'hint'; note.style.margin = 'var(--s2) 0 0';
      var locked = opts.length === 1;
      function paintNote() { note.textContent = locked ? (lockNote || '') : (noteFn ? noteFn(arr.length) : ''); note.hidden = !note.textContent; }
      opts.forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = o.t;
        b.setAttribute('aria-pressed', arr.indexOf(o.k) !== -1 ? 'true' : 'false');
        if (locked) { b.setAttribute('aria-disabled', 'true'); b.classList.add('locked'); return row.appendChild(b); }
        b.onclick = function () {
          if (single) { arr.length = 0; arr.push(o.k); Array.prototype.forEach.call(row.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); }); paintNote(); paint(); return; }
          var ix = arr.indexOf(o.k); if (ix === -1) arr.push(o.k); else arr.splice(ix, 1);
          b.setAttribute('aria-pressed', ix === -1 ? 'true' : 'false'); paintNote(); paint();
        };
        row.appendChild(b);
      });
      d.appendChild(row); d.appendChild(note); paintNote(); host.appendChild(d); return d;
    }
    function extraNote(n) { return n > 1 ? 'Each one after the first counts like another version (' + fmtMins(vMins(kind)) + ' each).' : ''; }
    function styleNote(n) { return n > 1 ? 'Each one after the first adds ' + fmtMins(wMins(kind)) + '.' : ''; }
    // Personas: one or more per version, from the ones chosen above. A single persona is attached automatically.
    function personaPick(host, i) {
      // Only the personas that exist for this version's brand (and market, once chosen) are offered.
      var all = activePersonas(), vcode = st.vb[i] && CFG.brandInfo[st.vb[i]] ? CFG.brandInfo[st.vb[i]].code : '';
      var ids = personasFor(st, i);
      if (!ids.length) {
        st.vp[i] = [];
        if (!all.length) return;
        var nd = document.createElement('div'); nd.className = 'vpick';
        nd.innerHTML = '<span class="label">Personas for this version</span><p class="hint" style="margin:var(--s2) 0 0"></p>';
        nd.querySelector('.hint').textContent = vcode ? 'None of the personas you chose in section 2 are for this brand and market, and no new persona is being tested.' : 'Choose the brand for this version to see its personas.';
        host.appendChild(nd); return nd;
      }
      st.vp[i] = (st.vp[i] || []).filter(function (id) { return ids.indexOf(id) !== -1; }).slice(0, 1);
      if (ids.length === 1) st.vp[i] = [ids[0]];
      var pdv = chipsMulti(host, 'Persona for this version', ids.map(function (id) { var p = personaById(id); return { k: id, t: p.name + ' · ' + personaTag(p) }; }), st.vp[i], null, 'This is the only persona for this brand, so it is attached.', true);
      var sh = document.createElement('p'); sh.className = 'hint'; sh.style.margin = 'var(--s2) 0 0'; sh.textContent = 'From section 2. ' + personaSumText(); pdv.appendChild(sh);
      Array.prototype.forEach.call(pdv.querySelectorAll('.chip'), function (c, k) { if (personaById(ids[k]) && personaById(ids[k]).isNew) { c.classList.add('newp-chip'); c.setAttribute('data-uid', ids[k]); } });
      return pdv;
    }
    // Brand and market: every version belongs to one brand, and to one of that brand's markets. With one option it is attached automatically.
    function versionMarkets(i) {
      var b = st.vb[i]; if (!b || !CFG.brandInfo[b]) return [];
      return CFG.brandInfo[b].markets.filter(function (r) { return !state.regions.length || state.regions.indexOf(r) !== -1; });
    }
    function chipsOne(host, label, opts, key, autoKey, i, lockNote, onSet) {
      var d = document.createElement('div'); d.className = 'vpick';
      var lb = document.createElement('span'); lb.className = 'label'; lb.textContent = label; lb.appendChild(pickTag(false)); d.appendChild(lb);
      var row = document.createElement('div'); row.className = 'chips'; d.appendChild(row);
      var locked = opts.length === 1;
      if (locked) { st[key][i] = opts[0]; st[autoKey][i] = true; }
      else if (opts.indexOf(st[key][i]) === -1 || st[autoKey][i]) { st[key][i] = ''; st[autoKey][i] = false; }
      opts.forEach(function (o) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (locked ? ' locked' : ''); b.textContent = o;
        b.setAttribute('aria-pressed', st[key][i] === o ? 'true' : 'false');
        if (locked) b.setAttribute('aria-disabled', 'true');
        else b.onclick = function () { st[key][i] = o; st[autoKey][i] = false; Array.prototype.forEach.call(row.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); }); if (onSet) onSet(); };
        row.appendChild(b);
      });
      if (locked && lockNote) { var n = document.createElement('p'); n.className = 'hint'; n.style.margin = 'var(--s2) 0 0'; n.textContent = lockNote; d.appendChild(n); }
      host.appendChild(d); return d;
    }
    function brandPick(host, i) {
      if (!state.brands.length) { st.vb[i] = ''; return; }
      return chipsOne(host, 'Brand for this version', state.brands.slice(), 'vb', 'vba', i, 'Only one brand was chosen in section 1, so it is attached to every version.', function () { st.vm[i] = ''; st.vma[i] = false; renderDetails(); paint(); });
    }
    function marketPick(host, i) {
      var opts = versionMarkets(i);
      if (!opts.length) { st.vm[i] = ''; return; }
      return chipsOne(host, 'Market for this version', opts, 'vm', 'vma', i, 'This brand runs in one of the markets you chose, so it is attached to every version.', function () { renderDetails(); paint(); });
    }
    // Character: chosen per version. No character, a New character (described, with an optional image), or one from the library.
    function charCard(p, on, onPick) {
      var card = document.createElement('div'); card.className = 'mt ccard single' + (on ? ' on' : ''); card.setAttribute('data-id', p.id);
      card.innerHTML = '<button type="button" class="mt-head" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="box">✓</span><span class="cphoto"></span><span class="pbody"><b></b><span class="cdesc"></span><span class="ptags"></span><span class="cbio"></span></span></button>';
      photoEl(p, card.querySelector('.cphoto'));
      card.querySelector('b').textContent = p.name;
      [p.brand, p.vertical].forEach(function (t) { var s = document.createElement('span'); s.className = 'ptag'; s.textContent = t; card.querySelector('.ptags').appendChild(s); });
      var cut = p.bio.search(/\.\s/), look = '', rest = p.bio, m2;
      if (cut > 0) { look = p.bio.slice(0, cut + 1); rest = p.bio.slice(cut + 2); }
      else if ((m2 = p.bio.match(/^([^,]+,[^,]+),\s+(.*)$/))) { look = m2[1] + '.'; rest = m2[2].charAt(0).toUpperCase() + m2[2].slice(1); }
      card.querySelector('.cdesc').textContent = look; card.querySelector('.cbio').textContent = rest; card.title = p.bio;
      card.querySelector('.mt-head').onclick = onPick;
      return card;
    }
    // Characters: a version can have up to three. "+ Character" adds one, which is either new (described, with an optional image) or from the library.
    var CHAR_MAX = 3;
    function characterPick(host, i) {
      if (!Array.isArray(st.vch[i])) st.vch[i] = [];
      var list = st.vch[i], adding = false;
      function charOk(p) {
        return characterFits(p) && (!st.vb[i] || !CFG.brandInfo[st.vb[i]] || (p.brandCode || p.brand.split(' ')[0]) === CFG.brandInfo[st.vb[i]].code) && (!st.vm[i] || p.region === st.vm[i]);
      }
      // A library character that no longer fits the brand or market (it was changed above) is cleared, and the card asks again.
      list.forEach(function (ch) { if (ch.kind === 'lib' && ch.id && !(characterById(ch.id) && charOk(characterById(ch.id)))) ch.id = ''; });
      var d = document.createElement('div'); d.className = 'vpick vchars';
      var lb = document.createElement('span'); lb.className = 'label'; lb.textContent = 'Characters for this version';
      var op = document.createElement('span'); op.className = 'pick'; op.textContent = 'Optional, up to ' + CHAR_MAX; lb.appendChild(op); d.appendChild(lb);
      var cards = document.createElement('div'); cards.className = 'chcards'; d.appendChild(cards);
      var addrow = document.createElement('div'); addrow.className = 'addrow'; addrow.style.marginLeft = '0'; d.appendChild(addrow);
      function uniq(a) { return a.filter(function (x, k) { return a.indexOf(x) === k; }); }
      function imageRow(ch, host2) {
        var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/gif';
        var pk = document.createElement('button'); pk.type = 'button'; pk.className = 'btn btn-ghost btn-sm';
        var nm = document.createElement('span'); nm.className = 'nm';
        var th = document.createElement('img'); th.alt = ''; th.hidden = true;
        var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'btn btn-danger btn-sm'; rm.textContent = 'Remove';
        function show() { var im = ch.image; pk.textContent = im ? 'Replace' : 'Upload image'; rm.hidden = !im; th.hidden = !im; nm.textContent = im ? im.name : ''; if (im) th.src = im.preview; }
        pk.onclick = function () { inp.click(); };
        rm.onclick = function () { ch.image = null; inp.value = ''; show(); };
        inp.onchange = function () {
          var f = inp.files && inp.files[0]; if (!f) return;
          if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) { nm.textContent = 'Use a PNG, JPG, WebP or GIF.'; return; }
          if (f.size > 12 * 1024 * 1024) { nm.textContent = 'That image is too large. Use one under 12 MB.'; return; }
          var rd = new FileReader();
          rd.onload = function () {
            var img = new Image();
            img.onload = function () {
              var s = Math.min(1, 1600 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
              cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
              var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
              var url = cv.toDataURL('image/jpeg', 0.85);
              ch.image = { name: f.name.replace(/\.[^.]+$/, '') + '.jpg', type: 'image/jpeg', data: url.split(',')[1], preview: url };
              show();
            };
            img.onerror = function () { nm.textContent = 'We could not read that image.'; };
            img.src = rd.result;
          };
          rd.readAsDataURL(f);
        };
        host2.appendChild(th); host2.appendChild(pk); host2.appendChild(nm); host2.appendChild(rm); host2.appendChild(inp); show();
      }
      function newBody(ch, k, box) {
        var nd = document.createElement('div');
        nd.innerHTML = '<div class="f"><span class="label">Describe the character</span><textarea class="field" maxlength="1500" rows="4" placeholder="Who they are: age, look, clothing, setting, mood. Add any reference you have."></textarea></div><div class="f"><span class="label">Reference image<span class="pick">Optional</span></span><div class="refimg"></div></div><p class="hint"></p>';
        nd.querySelector('.hint').textContent = 'A new character adds ' + fmtMins(CFG.sla.newCharacterMins || 30) + ' to this version. It is not repeated for each brand.';
        var ta = nd.querySelector('textarea'); ta.value = ch.desc || '';
        ta.addEventListener('input', function () { ch.desc = ta.value; });
        imageRow(ch, nd.querySelector('.refimg'));
        box.appendChild(nd);
      }
      function libBody(ch, k, box) {
        var taken = list.filter(function (o) { return o !== ch && o.kind === 'lib' && o.id; }).map(function (o) { return o.id; });
        var chosen = ch.id && characterById(ch.id);
        if (chosen) { ch.vert = chosen.vertical; ch.reg = chosen.region; }
        var elig = CFG.options.characters.filter(charOk);
        var verts = uniq(elig.map(function (p) { return p.vertical; }));
        if (verts.indexOf(ch.vert) === -1) ch.vert = verts.indexOf(state.cVertical) !== -1 ? state.cVertical : (verts.length === 1 ? verts[0] : '');
        var regs = uniq(elig.filter(function (p) { return p.vertical === ch.vert; }).map(function (p) { return p.region; }));
        if (regs.indexOf(ch.reg) === -1) ch.reg = regs.indexOf(state.cRegion) !== -1 ? state.cRegion : (regs.length === 1 ? regs[0] : '');
        function filt(label, opts, key, stateKey) {
          var w = document.createElement('div'); w.className = 'f'; w.innerHTML = '<span class="label">' + label + '<span class="pick">Choose one</span></span>';
          var r = document.createElement('div'); r.className = 'chips';
          opts.forEach(function (o) {
            var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = o; b.setAttribute('aria-pressed', ch[key] === o ? 'true' : 'false');
            b.onclick = function () { ch[key] = o; state[stateKey] = o; if (key === 'vert') ch.reg = ''; paintCards(); };
            r.appendChild(b);
          });
          w.appendChild(r); box.appendChild(w);
        }
        if (!elig.length) { var ne = document.createElement('p'); ne.className = 'hint'; ne.textContent = 'Nothing in the library fits your brands and geos yet.'; box.appendChild(ne); return; }
        filt('Vertical', verts, 'vert', 'cVertical');
        if (ch.vert) filt('Geo', regs, 'reg', 'cRegion');
        if (!ch.vert) { var h1 = document.createElement('p'); h1.className = 'hint'; h1.textContent = 'Choose a vertical to continue.'; box.appendChild(h1); return; }
        if (!ch.reg) { var h2 = document.createElement('p'); h2.className = 'hint'; h2.textContent = 'Now choose a geo to see the options.'; box.appendChild(h2); return; }
        var shown = elig.filter(function (p) { return p.vertical === ch.vert && p.region === ch.reg && taken.indexOf(p.id) === -1; });
        var lbl = document.createElement('span'); lbl.className = 'label'; lbl.textContent = 'Characters'; lbl.appendChild(pickTag(false)); box.appendChild(lbl);
        var grid = document.createElement('div'); grid.className = 'mtypes';
        shown.forEach(function (p) {
          grid.appendChild(charCard(p, ch.id === p.id, function (ev) { var keep = holdPos(ev && ev.currentTarget ? ev.currentTarget : box, function () { return cards.querySelector('.ccard[data-id="' + p.id + '"]'); }, true); ch.id = ch.id === p.id ? '' : p.id; paintCards(); paint(); keep(); }));
        });
        grid.appendChild(contactTile('character', 'character'));
        box.appendChild(grid);
        if (!shown.length) { var e2 = document.createElement('p'); e2.className = 'hint'; e2.textContent = 'No characters match these filters yet.'; box.appendChild(e2); }
      }
      // Opening or changing the library grid must not move the page. If the block is above the screen, the questions below it stay put.
      function paintCards() {
        var y0 = window.pageYOffset, nx = d.nextElementSibling, t0 = nx ? nx.getBoundingClientRect().top : 0, above = d.getBoundingClientRect().bottom < window.innerHeight * 0.3;
        paintCardsRaw();
        if (above && nx && document.contains(nx)) { var dy = nx.getBoundingClientRect().top - t0; if (Math.abs(dy) > 1) window.scrollBy(0, dy); }
        else if (Math.abs(window.pageYOffset - y0) > 1) window.scrollTo(0, y0);
      }
      function paintCardsRaw() {
        cards.innerHTML = '';
        list.forEach(function (ch, k) {
          var c = document.createElement('div'); c.className = 'glass-inset persona-box chcard';
          var hd = document.createElement('div'); hd.className = 'chhead';
          var t = document.createElement('h3'); t.textContent = 'Character ' + (k + 1) + ' · ' + (ch.kind === 'new' ? 'New' : 'From library'); hd.appendChild(t);
          var rmb = document.createElement('button'); rmb.type = 'button'; rmb.className = 'btn btn-danger btn-sm'; rmb.textContent = 'Remove';
          rmb.onclick = function () { list.splice(k, 1); paintCards(); paint(); };
          hd.appendChild(rmb); c.appendChild(hd);
          if (ch.kind === 'new' && ch.done && !(ch.desc || '').trim()) ch.done = false;
          if (ch.kind === 'new' && ch.done) {
            var eb = document.createElement('button'); eb.type = 'button'; eb.className = 'btn btn-ghost btn-sm'; eb.textContent = 'Edit';
            eb.onclick = function () { var keep = holdPos(eb, function () { return cards.children[k]; }); ch.done = false; paintCards(); paint(); keep(); };
            var bw = document.createElement('div'); bw.className = 'npbtns'; hd.removeChild(rmb); bw.appendChild(eb); bw.appendChild(rmb); hd.appendChild(bw);
            var sm = document.createElement('div'); sm.className = 'npsum'; var sb = document.createElement('b'); var dsc = (ch.desc || '').trim(); sb.textContent = dsc.length > 140 ? dsc.slice(0, 137) + '...' : dsc; sm.appendChild(sb);
            if (ch.image) { var pl = document.createElement('span'); pl.className = 'pills'; var e1 = document.createElement('span'); e1.className = 'pl'; e1.textContent = 'With image'; pl.appendChild(e1); sm.appendChild(pl); }
            c.appendChild(sm);
          } else if (ch.kind === 'new') {
            newBody(ch, k, c);
            var dn = document.createElement('div'); dn.className = 'chdn npdn';
            var db = document.createElement('button'); db.type = 'button'; db.className = 'btn btn-primary btn-sm'; db.textContent = 'Complete Character';
            var dm = document.createElement('span'); dm.className = 'err'; dm.hidden = true;
            db.onclick = function () {
              if (!(ch.desc || '').trim()) { dm.textContent = 'Describe the character first.'; dm.hidden = false; return; }
              var keep = holdPos(db, function () { return cards.children[k]; }); ch.done = true; paintCards(); paint(); keep();
            };
            var dh = document.createElement('span'); dh.className = 'vdone-hint'; dh.textContent = 'Finished with this character? Press Complete to save it.'; db.textContent = '\u2713 ' + db.textContent;
            dn.appendChild(db); dn.appendChild(dh); dn.appendChild(dm); c.appendChild(dn);
          } else libBody(ch, k, c);
          cards.appendChild(c);
        });
        paintAdd(); renderReceipt();
      }
      function paintAdd() {
        addrow.innerHTML = '';
        if (list.length >= CHAR_MAX) { var m = document.createElement('span'); m.className = 'hint'; m.style.margin = '0'; m.textContent = 'That is the most for one version.'; addrow.appendChild(m); return; }
        function mk(label, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.onclick = fn; addrow.appendChild(b); return b; }
        if (!adding) { mk(list.length ? '+ Add another character' : '+ Add character', 'btn btn-add btn-sm addchar', function () { adding = true; paintAdd(); var f = addrow.querySelector('button'); if (f) f.focus({ preventScroll: true }); }); return; }
        var q = document.createElement('span'); q.className = 'hint'; q.style.margin = '0'; q.textContent = 'Which kind?'; addrow.appendChild(q);
        mk('New character', 'btn btn-primary btn-sm', function () { list.push({ kind: 'new', desc: '', image: null }); adding = false; paintCards(); paint(); });
        mk('From library', 'btn btn-primary btn-sm', function () { list.push({ kind: 'lib', id: '', vert: '', reg: '', picking: true }); adding = false; paintCards(); paint(); });
        mk('Cancel', 'btn btn-ghost btn-sm', function () { adding = false; paintAdd(); });
      }
      paintCards();
      host.appendChild(d); return d;
    }
    function awarePick(host, i) {
      var par = st.vsrc && st.vsrc[i] ? dupOf(st.vsrc[i]) : null, pa = par && par.lp && par.aware ? par.aware() : [];
      var ids = pa.length ? pa.slice(0, 1) : state.awareness.slice();
      if (!ids.length) { st.va[i] = []; return; }
      st.va[i] = (st.va[i] || []).filter(function (n) { return ids.indexOf(n) !== -1; });
      if (ids.length === 1) st.va[i] = [ids[0]];
      st.va[i] = st.va[i].slice(0, 1);
      var d = document.createElement('div'); d.className = 'vpick';
      var lb = document.createElement('span'); lb.className = 'label'; lb.textContent = 'Awareness level for this version'; lb.appendChild(pickTag(false)); d.appendChild(lb);
      var row = document.createElement('div'); row.className = 'chips'; d.appendChild(row);
      var locked = ids.length === 1;
      ids.forEach(function (n) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (locked ? ' locked' : ''); b.textContent = n;
        b.setAttribute('aria-pressed', st.va[i][0] === n ? 'true' : 'false');
        if (locked) b.setAttribute('aria-disabled', 'true');
        else b.onclick = function () { st.va[i] = [n]; Array.prototype.forEach.call(row.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); }); paint(); if (st.vlp && st.vlp[i]) { var lpa = sectionApi['product:landing-page']; if (lpa) lpa.refresh(); } };
        row.appendChild(b);
      });
      var hn = document.createElement('p'); hn.className = 'hint'; hn.style.margin = 'var(--s2) 0 0';
      hn.textContent = pa.length ? 'This landing page follows the awareness level of the version it supports.' : locked ? 'Only one awareness level was chosen above, so it is attached to every version.' : 'Choose one level for this version. Use another version to test another level.';
      d.appendChild(hn); host.appendChild(d); return d;
    }
    // Motion only: one video type per version. It is the first question; nothing else in the version shows until it is chosen.
    function productTypePick(host, i) {
      st.vty[i] = st.vty[i] || [];
      var arr = st.vty[i];
      var d = document.createElement('div'); d.className = 'vpick';
      d.innerHTML = '<span class="label">Product type</span>'; d.firstChild.appendChild(pickTag(false));
      var grid = document.createElement('div'); grid.className = 'mtypes mt3 single';
      sec.types.forEach(function (o) {
        var on0 = arr.indexOf(o.name) !== -1;
        var card = document.createElement('div'); card.className = 'mt' + (on0 ? ' on' : '');
        card.innerHTML = '<button type="button" class="mt-head" aria-pressed="' + (on0 ? 'true' : 'false') + '"><span class="box">\u2713</span><span><b></b><span class="s"></span></span></button>';
        card.querySelector('b').textContent = o.name; card.querySelector('.s').textContent = o.desc;
        card.querySelector('.mt-head').onclick = function () {
          var on = arr.indexOf(o.name) === -1; arr.length = 0; if (on) arr.push(o.name);
          // Keep only the media types that belong to the new type. Merchant logo has one built in and asks for dimensions instead.
          var pt = on ? o : null, ok = prodMedia(sec, pt).map(mk);
          st.vmed[i] = (st.vmed[i] || []).filter(function (k) { return ok.indexOf(k) !== -1; });
          if (pt && pt.dims) st.vmed[i] = prodMedia(sec, pt).filter(function (m) { return m.auto; }).map(mk);
          renderDetails(); paint();
        };
        grid.appendChild(card);
      });
      d.appendChild(grid); host.appendChild(d); return d;
    }
    function typePick(host, i) {
      st.vty[i] = st.vty[i] || [];
      var arr = st.vty[i];
      var d = document.createElement('div'); d.className = 'vpick';
      d.innerHTML = '<span class="label">Video type</span>'; d.firstChild.appendChild(pickTag(false));
      var grid = document.createElement('div'); grid.className = 'mtypes single';
      (CFG.options.videoTypes || []).forEach(function (o) {
        var on0 = arr.indexOf(o.name) !== -1;
        var card = document.createElement('div'); card.className = 'mt' + (on0 ? ' on' : '');
        card.innerHTML = '<button type="button" class="mt-head" aria-pressed="' + (on0 ? 'true' : 'false') + '"><span class="box">✓</span><span><b></b><span class="s"></span></span></button>';
        card.querySelector('b').textContent = o.name; card.querySelector('.s').textContent = o.desc;
        // The time this type takes, so the choice is clear before it is made. Brand and B-Roll Batch have their own; the rest use the motion version time.
        var tmx = (CFG.sla.typeVersionMins || {})[o.name], tms = document.createElement('span'); tms.className = 'tm';
        tms.textContent = (tmx !== undefined ? fmtMins(tmx) : fmtMins(vMins('motion'))) + (o.batch ? ' flat, however many clips' : ' a version');
        card.querySelector('.s').parentNode.appendChild(tms);
        var mh = card.querySelector('.mt-head');
        mh.onclick = function () {
          // One video type per version: choosing one replaces the last.
          var on = arr.indexOf(o.name) === -1;
          // Some types remove fields. If the version already has something in them, say so before it is lost.
          var cur = arr.length ? (CFG.options.videoTypes || []).filter(function (t) { return t.name === arr[0]; })[0] : null;
          if (on && cur && cur.name !== o.name) {
            var lost = [];
            if (o.noChar && !cur.noChar && (st.vch[i] || []).length) lost.push('the character');
            if (o.noStyle && !cur.noStyle && (st.vs[i] || []).length) lost.push('the video elements');
            if (o.noVisual && !cur.noVisual && (st.mt[i] || []).some(function (t) { return (t || '').trim(); })) lost.push('the visual/image variations');
            var bv = st.vbr[i];
            if (cur.batch && !o.batch && bv && ((bv.actions || '').trim() || bv.clips !== CFG.options.batchClips.def)) lost.push('the B-Roll batch settings');
            if (lost.length) {
              var old = grid.parentNode.querySelector('.cfm'); if (old) old.remove();
              var cf = document.createElement('div'); cf.className = 'cfm'; cf.setAttribute('role', 'alert');
              var ct = document.createElement('p'); ct.textContent = 'Changing to ' + o.name + ' removes ' + lost.join(', ') + ' from this version. Do you want to change the type?'; cf.appendChild(ct);
              var ar = document.createElement('div'); ar.className = 'actions';
              var yb = document.createElement('button'); yb.type = 'button'; yb.className = 'btn btn-primary btn-sm'; yb.textContent = 'Change to ' + o.name;
              yb.onclick = function () { arr.length = 0; arr.push(o.name); renderDetails(); paint(); };
              var nb = document.createElement('button'); nb.type = 'button'; nb.className = 'btn btn-ghost btn-sm'; nb.textContent = 'Keep ' + cur.name;
              nb.onclick = function () { cf.remove(); };
              ar.appendChild(yb); ar.appendChild(nb); cf.appendChild(ar); grid.parentNode.insertBefore(cf, grid.nextSibling);
              return;
            }
          }
          arr.length = 0; if (on) arr.push(o.name);
          renderDetails(); paint();
        };
        tipEl(card, o.tip);
        grid.appendChild(card);
      });
      grid.appendChild(contactTile('videoType', 'video type', 'Talk to ' + CFG.options.libraryContacts.videoType.first + ' about adding a new video type.'));
      d.appendChild(grid); host.appendChild(d); return d;
    }
    // Creative intent: one per version. Optimise, Explore or Go wild, from the Creative Playground Framework. Each card's tool tip explains it.
    function intentPick(host, i) {
      st.vit[i] = st.vit[i] || [];
      var arr = st.vit[i];
      var d = document.createElement('div'); d.className = 'vpick';
      d.innerHTML = '<span class="label">Creative intent</span>'; d.firstChild.appendChild(pickTag(false));
      var hint = document.createElement('p'); hint.className = 'hint'; hint.style.margin = 'var(--s2) 0 var(--s3)'; hint.textContent = CFG.options.intentHint || ''; d.appendChild(hint);
      var grid = document.createElement('div'); grid.className = 'mtypes mt3 single';
      (CFG.options.intents || []).forEach(function (o) {
        var on0 = arr.indexOf(o.name) !== -1;
        var card = document.createElement('div'); card.className = 'mt' + (on0 ? ' on' : '');
        card.innerHTML = '<button type="button" class="mt-head" aria-pressed="' + (on0 ? 'true' : 'false') + '"><span class="box">✓</span><span><b></b><span class="s"></span></span></button>';
        card.querySelector('b').textContent = o.name; card.querySelector('.s').textContent = o.desc;
        card.querySelector('.mt-head').onclick = function () {
          var on = arr.indexOf(o.name) === -1; arr.length = 0; if (on) arr.push(o.name);
          Array.prototype.forEach.call(grid.querySelectorAll('.mt'), function (c) { var h = c.querySelector('b').textContent === o.name && on; c.classList.toggle('on', h); c.querySelector('.mt-head').setAttribute('aria-pressed', h ? 'true' : 'false'); });
          paint();
        };
        tipEl(card, o.tip);
        grid.appendChild(card);
      });
      d.appendChild(grid); host.appendChild(d); return d;
    }
    // B-Roll Batch only: the Weave-style variables. Single selects pick one. Multi-selects have Mix: Mix on its own, or specific options, never both.
    function batchPick(host, i) {
      var b = st.vbr[i] = st.vbr[i] || { clips: CFG.options.batchClips.def, actions: '' };
      var OT = CFG.options.batchOther;
      var d = document.createElement('div'); d.className = 'vpick bvars';
      var h = document.createElement('p'); h.className = 'hint'; h.style.margin = '0 0 var(--s3)'; h.textContent = 'Persona is context only. It does not fill these in, and extra personas add no time.'; d.appendChild(h);
      CFG.options.batchVars.forEach(function (v) {
        if (!b[v.key] || !b[v.key].length) b[v.key] = [v.def];
        var w = document.createElement('div'); w.className = 'bvar';
        w.innerHTML = '<span class="label"></span>'; w.firstChild.textContent = v.label; w.firstChild.appendChild(pickTag(!v.multi ? false : true));
        var row = document.createElement('div'); row.className = 'chips'; w.appendChild(row);
        var ot = null;
        if (v.other) {
          ot = document.createElement('input'); ot.type = 'text'; ot.className = 'field bother'; ot.maxLength = 200; ot.placeholder = 'Please specify'; ot.setAttribute('aria-label', v.label + ': other'); ot.value = b[v.key + 'Other'] || '';
          ot.addEventListener('input', function () { b[v.key + 'Other'] = ot.value; });
        }
        function paintV() {
          Array.prototype.forEach.call(row.children, function (c) {
            var n = c.getAttribute('data-o'), on = b[v.key].indexOf(n) !== -1, off = v.multi && n !== 'Mix' && b[v.key].indexOf('Mix') !== -1;
            c.setAttribute('aria-pressed', on ? 'true' : 'false'); c.classList.remove('muted');
          });
          if (ot) ot.hidden = b[v.key].indexOf(OT) === -1;
        }
        v.options.forEach(function (o) {
          var c = document.createElement('button'); c.type = 'button'; c.className = 'chip'; c.textContent = o; c.setAttribute('data-o', o);
          c.onclick = function () {
            if (!v.multi) b[v.key] = [o];
            else if (o === 'Mix') b[v.key] = ['Mix'];
            else { var a = b[v.key].filter(function (z) { return z !== 'Mix'; }), k = a.indexOf(o); if (k === -1) a.push(o); else a.splice(k, 1); b[v.key] = a.length ? a : ['Mix']; }
            paintV(); paint();
          };
          row.appendChild(c);
        });
        if (ot) w.appendChild(ot);
        paintV(); d.appendChild(w);
      });
      var cw = document.createElement('div'); cw.className = 'bvar';
      cw.innerHTML = '<span class="label">Number of clips</span>';
      var rg = document.createElement('div'); rg.className = 'bclips';
      var sl = document.createElement('input'); sl.type = 'range'; sl.min = CFG.options.batchClips.min; sl.max = CFG.options.batchClips.max; sl.step = 1; sl.value = b.clips; sl.setAttribute('aria-label', 'Number of clips');
      var ov = document.createElement('output'); ov.textContent = b.clips;
      sl.oninput = function () { b.clips = Number(sl.value); ov.textContent = sl.value; };
      rg.appendChild(sl); rg.appendChild(ov); cw.appendChild(rg); d.appendChild(cw);
      var aw = document.createElement('div'); aw.className = 'bvar';
      aw.innerHTML = '<label class="label" for="bact' + sec.id + i + '">Actions</label>';
      var ta = document.createElement('textarea'); ta.className = 'field'; ta.id = 'bact' + sec.id + i; ta.maxLength = 600; ta.placeholder = CFG.options.batchActionsPh; ta.value = b.actions || '';
      ta.addEventListener('input', function () { b.actions = ta.value; });
      aw.appendChild(ta); d.appendChild(aw);
      host.appendChild(d); return d;
    }
    // Motion only: one or more video styles per version. Looks like the media types, but it belongs to the version.
    function stylePick(host, i) {
      st.vs[i] = st.vs[i] || [];
      var arr = st.vs[i];
      var d = document.createElement('div'); d.className = 'vpick';
      d.innerHTML = '<span class="label">Video elements for version ' + (i + 1) + '</span>'; d.firstChild.appendChild(pickTag(true));
      var grid = document.createElement('div'); grid.className = 'mtypes';
      var note = document.createElement('p'); note.className = 'hint'; note.style.margin = 'var(--s1) 0 var(--s2)';
      function paintNote() { note.textContent = styleNote(arr.length); note.hidden = !note.textContent; }
      (CFG.options.videoStyles || []).forEach(function (o) {
        var on0 = arr.indexOf(o.name) !== -1;
        var card = document.createElement('div'); card.className = 'mt' + (on0 ? ' on' : '');
        card.innerHTML = '<button type="button" class="mt-head" aria-pressed="' + (on0 ? 'true' : 'false') + '"><span class="box">✓</span><span><b></b><span class="s"></span></span></button>';
        card.querySelector('b').textContent = o.name; card.querySelector('.s').textContent = o.desc;
        var mh = card.querySelector('.mt-head');
        // Some styles need details. The box shows when the style is selected.
        var sd = null;
        if (o.details) {
          st.vsd[i] = st.vsd[i] || {}; st.ui.vsd[i] = st.ui.vsd[i] || {};
          sd = document.createElement('div'); sd.className = 'sdet'; sd.hidden = !on0;
          var sl = document.createElement('label'); sl.className = 'label'; sl.textContent = 'Details'; sd.appendChild(sl);
          var sx = document.createElement('textarea'); sx.className = 'field'; sx.maxLength = 600; sx.value = st.vsd[i][o.name] || '';
          sx.placeholder = o.name === 'In-Situ Demo' ? 'Tell us about the demo: which device, where, what is shown.' : 'Tell us what the demo shows alongside the character.';
          sx.addEventListener('input', function () { st.vsd[i][o.name] = sx.value; });
          sd.appendChild(sx); card.appendChild(sd); st.ui.vsd[i][o.name] = sd;
        }
        mh.onclick = function () {
          var ix = arr.indexOf(o.name); if (ix === -1) arr.push(o.name); else arr.splice(ix, 1);
          var on = ix === -1; card.classList.toggle('on', on); mh.setAttribute('aria-pressed', on ? 'true' : 'false'); if (sd) sd.hidden = !on; paintNote(); paint();
        };
        tipEl(card, o.tip);
        grid.appendChild(card);
      });
      d.appendChild(grid); d.appendChild(note); paintNote(); host.appendChild(d); return d;
    }
    function tonePick(host, i) {
      var d = document.createElement('div'); d.className = 'tone';
      var l = document.createElement('label'); l.className = 'label'; l.textContent = isCopy ? 'Tone for the copy' : 'Headline ' + hk; d.appendChild(l);
      var s = document.createElement('input'); s.className = 'field'; s.maxLength = 100; s.placeholder = (isCopy ? '' : '70 Free Spins, ') + (CFG.options.tones || []).join(', '); s.value = st.vn[i] || '';
      s.addEventListener('input', function () { st.vn[i] = s.value; });
      d.appendChild(s); host.appendChild(d); return d;
    }
    // Training modules: how many sections, then a required script for each one.
    function trainingPick(host, i) {
      var max = CFG.options.trainingMax || 20;
      var n = Math.max(1, Math.min(max, parseInt(st.vtn[i], 10) || 1)); st.vtn[i] = n;
      var sc = st.vts[i] = Array.isArray(st.vts[i]) ? st.vts[i] : []; while (sc.length < n) sc.push(''); sc.length = n;
      var d = document.createElement('div'); d.className = 'vpick vtrain';
      d.innerHTML = '<label class="label">Sections required for module</label><div class="nstep"><button type="button" class="btn btn-ghost btn-sm" aria-label="Fewer sections">\u2212</button><input class="field" type="number" min="1" max="' + max + '" inputmode="numeric" aria-label="Sections required for module"><button type="button" class="btn btn-ghost btn-sm" aria-label="More sections">+</button></div><p class="hint">Every section needs its own script.</p>';
      var inp = d.querySelector('input'), bs = d.querySelectorAll('button'); inp.value = n;
      function setN(v) { v = Math.max(1, Math.min(max, parseInt(v, 10) || 1)); if (v === st.vtn[i]) { inp.value = v; return; } st.vtn[i] = v; focusKey = 'trn' + i; renderDetails(); paint(); }
      bs[0].onclick = function () { setN(st.vtn[i] - 1); }; bs[1].onclick = function () { setN(st.vtn[i] + 1); };
      inp.onchange = function () { setN(inp.value); };
      for (var k = 0; k < n; k++) (function (k) {
        var b = document.createElement('div'); b.className = 'dbox w';
        b.innerHTML = '<div class="lrow"><label class="label"></label></div><textarea class="field" maxlength="4000"></textarea>';
        b.querySelector('label').textContent = 'Script for section ' + (k + 1); b.querySelector('textarea').placeholder = 'Write the script for this section: the dialogue or voiceover, and any key actions or on-screen text.';
        var t = b.querySelector('textarea'); t.value = sc[k] || ''; t.addEventListener('input', function () { sc[k] = t.value; });
        d.appendChild(b);
      })(k);
      host.appendChild(d); return d;
    }
    var focusKey = '';
    // Ask a copywriter to improve or rewrite every copy/hook in the version. Adds copywriter time for each hook.
    function copywriterReq(i) {
      var r = document.createElement('div'); r.className = 'ctile cwreq';
      r.innerHTML = '<span class="ctxt"><b>' + (sec.noHook ? 'Want a copywriter on the copy?' : 'Want a copywriter on the ' + hk + 's?') + '</b><p class="hint"></p></span><button type="button" class="btn btn-primary"></button>';
      var hint = r.querySelector('.hint'), b = r.querySelector('button');
      function paintCw() {
        var n = (st.ct[i] || []).length, on = !!st.vcw[i], m = CFG.sla.copywriterMins || 5;
        r.classList.toggle('on', on);
        b.className = 'btn btn-primary'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? '✓ Copywriter requested' : 'Request a copywriter';
        if (sec.noHook) { hint.textContent = on ? 'A copywriter will write the copy for this version.' : 'Ask a copywriter to write the copy for this version.'; return; }
        hint.textContent = on ? 'A copywriter will rewrite ' + plural(n, hk) + '. Adds ' + fmtMins(n * m) + (n > 1 ? ' (' + fmtMins(m) + ' each).' : '.') : 'Ask a copywriter to rewrite them. ' + fmtMins(m) + ' a hook.';
      }
      b.onclick = function () { st.vcw[i] = !st.vcw[i]; paintCw(); paint(); };
      paintCw(); det.appendChild(r);
    }
    var VKEYS = ['vt', 'ct', 'mt', 'vu', 'vi', 'vp', 'vch', 'vb', 'vm', 'vba', 'vma', 'vn', 'va', 'vs', 'vsd', 'vty', 'vit', 'vcw', 'vbr', 'vtn', 'vts', 'vsrc', 'vmed', 'vsov', 'vdup', 'vlp', 'vdim', 'vqty', 'vlogos'];
    // Copy a version to the end. If the brand runs in another market, the copy starts in that market so the same concept can be briefed for both.
    // A half-filled character stops the next action: finish it (or remove it) first, so nothing is copied or added incomplete.
    function charGap(i) {
      var l = st.vch[i] || [];
      for (var k = 0; k < l.length; k++) { var ch = l[k]; if (ch.kind === 'new' ? (!(ch.desc || '').trim() || !ch.done) : !ch.id) return k + 1; }
      return 0;
    }
    function charStop(i) {
      var g = charGap(i); if (!g) return false;
      var h = st.ui && st.ui.vc && st.ui.vc[i];
      if (h) {
        var m = h.querySelector('.charstop');
        if (!m) { m = document.createElement('p'); m.className = 'hint charstop'; m.setAttribute('role', 'alert'); h.appendChild(m); }
        m.textContent = 'Finish Character ' + g + ' first. Complete it or remove it, then carry on.';
        h.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return true;
    }
    function dupVersion(i) {
      if (st.v >= 5) return;
      var n = st.v;
      VKEYS.forEach(function (k) { var v = st[k][i]; st[k][n] = v === undefined ? v : JSON.parse(JSON.stringify(v)); });
      var cur = st.vm[i], others = versionMarkets(i).filter(function (r) { return r !== cur; });
      if (others.length) { st.vm[n] = others[0]; st.vma[n] = false; st.vp[n] = []; }
      st.vsrc[n] = ''; st.vdup[n] = ''; st.vlp[n] = '';
      for (var j = 0; j < st.v; j++) if (!versionGaps(j).length) st.vcol[j] = true;
      st.vcol[n] = false; st.vcx[n] = true; st.v = n + 1;
      renderDetails(); paint();
    }
    // What is still missing before a version counts as finished (and can collapse).
    // Awareness level and persona: when there is a choice to make, the version needs one of them.
    function needAware(i) { return !sec.training && state.awareness.length > 1 && !(st.va[i] || []).length; }
    function needPersona(i) { return !sec.noPersona && personasFor(st, i).length > 1 && !(st.vp[i] || []).length; }
    function versionGaps(i) {
      var T = kind === 'motion' && !sec.noType ? typeDef(st, i) : {}, g = [];
      if (kind === 'motion' && !sec.noType && !(st.vty[i] || []).length) return ['video type'];
      if (sec.types && !(st.vty[i] || []).length) return ['product type'];
      var PT = sec.types ? prodType(sec, st, i) : null;
      if (!sec.noIntent && !(st.vit[i] || []).length) g.push('creative intent');
      if (needAware(i)) g.push('awareness level');
      if (needPersona(i)) g.push('persona');
      if (!T.batch && !(st.vt[i] || '').trim()) g.push('details');
      if (sec.training && (st.vts[i] || []).concat(st.vts[i] && st.vts[i].length ? [] : ['']).some(function (t) { return !(t || '').trim(); })) g.push('scripts');
      if ((st.ct[i] || []).some(function (t) { return !(t || '').trim(); })) g.push(isCopy ? 'copy' : hk);
      if (!isCopy && !sec.noVisual && !T.noVisual && (st.mt[i] || []).some(function (t) { return !(t || '').trim(); })) g.push('visual/image');
      if (PT && PT.dims) { if (!(parseInt(st.vlogos[i], 10) >= 1)) g.push('number of logos'); if (!dimList(st, i).length) g.push('sizes'); }
      else if (!isCopy && !realOn(i)) g.push('media type');
      else if ((st.vmed[i] || []).some(function (k) { var m = sec.media.filter(function (q) { return mk(q) === k; })[0]; return m && m.qty && qtyOf(st, i, k) < 1; })) g.push('number of slides');
      return g;
    }
    // The boxes behind versionGaps, so Complete version can mark each missing one with the pink trim.
    function gapItems(i) {
      var ui = st.ui || {}, T = kind === 'motion' && !sec.noType ? typeDef(st, i) : {}, L = [];
      var at = function (a, j, k) { var x = a && a[j]; return (k === undefined ? x : x && x[k]) || null; };
      var add = function (el, msg) { if (el) L.push({ el: el, msg: msg }); };
      if (kind === 'motion' && !sec.noType && !(st.vty[i] || []).length) { add(at(ui.vty, i), 'Choose a video type for this version.'); return L; }
      if (sec.types && !(st.vty[i] || []).length) { add(at(ui.vty, i), 'Choose a product type for this version.'); return L; }
      if (!sec.noIntent && !(st.vit[i] || []).length) add(at(ui.vit, i), 'Choose a creative intent.');
      if (needAware(i)) add(at(ui.aw, i), 'Choose the awareness level for this version.');
      if (needPersona(i)) add(at(ui.vp, i), 'Choose the persona for this version.');
      if (!T.batch && !(st.vt[i] || '').trim()) add(at(ui.v, i), 'Describe this version.');
      if (sec.training && (st.vts[i] || []).some(function (t) { return !(t || '').trim(); })) add(at(ui.vts, i), 'Write a script for every section.');
      (st.ct[i] || []).forEach(function (q, j) { if (!(q || '').trim()) add(at(ui.ct, i, j), isCopy ? 'Add the copy.' : 'Add the ' + hk + '.'); });
      if (!isCopy && !sec.noVisual && !T.noVisual) (st.mt[i] || []).forEach(function (q, j) { if (!(q || '').trim()) add(at(ui.mt, i, j), 'Describe this visual/image variation.'); });
      var PT2 = sec.types ? prodType(sec, st, i) : null;
      if (PT2 && PT2.dims) { if (!(parseInt(st.vlogos[i], 10) >= 1)) add(at(ui.dim, i), 'Add how many logos.'); else if (!dimList(st, i).length) add(at(ui.dim, i), 'Add at least one size.'); }
      else if (!isCopy && !realOn(i)) add(at(ui.med, i), 'Choose at least one media type.');
      else if ((st.vmed[i] || []).some(function (k) { var m = sec.media.filter(function (q) { return mk(q) === k; })[0]; return m && m.qty && qtyOf(st, i, k) < 1; })) add(at(ui.med, i), 'Add how many slides.');
      return L;
    }
    // The minutes this version adds on its own, before media types.
    function versionMins(i) {
      var o = {}; Object.keys(st).forEach(function (k) { o[k] = Array.isArray(st[k]) && k !== 'media' ? st[k].slice(i, i + 1) : st[k]; });
      o.v = 1; if (sec.flatMins) return sec.flatMins; if (sec.mediaOnly) return mediaOnlyMins(sec, o); o.media = []; return secMins(o, 0, kind, 0);
    }
    function ty0(i) { return sec.types ? ((st.vty[i] || [])[0] || '') : ''; }
    var vsubs = [];
    function subText(i) {
      var mv = mediaOnlyVersion(sec, st, i);
      if (mv.mins > 0) return fmtMins(mv.mins) + ' for this ' + IT.toLowerCase();
      return fromText();
    }
    function fromText() { return 'Time comes from ' + (sec.logoMins ? 'the number of logos and sizes' : sec.media.some(function (m) { return m.qty; }) ? 'the slides you add' : 'the media types you choose'); }
    function refreshSub(i) { if (vsubs[i]) vsubs[i].textContent = subText(i); paint(); }
    // A number with minus and plus buttons. It updates in place, so typing is not interrupted.
    function counter(host, label, aria, getv, setv, max, hint) {
      var d = document.createElement('div'); d.className = 'vpick vcount';
      d.innerHTML = '<label class="label"></label><div class="nstep"><button type="button" class="btn btn-ghost btn-sm">\u2212</button><input class="field" type="number" min="1" max="' + max + '" inputmode="numeric"><button type="button" class="btn btn-ghost btn-sm">+</button></div><p class="hint"></p>';
      var lb = d.querySelector('label'), inp = d.querySelector('input'), bs = d.querySelectorAll('button'), hn = d.querySelector('.hint');
      lb.textContent = label; inp.setAttribute('aria-label', aria); bs[0].setAttribute('aria-label', 'Fewer ' + aria); bs[1].setAttribute('aria-label', 'More ' + aria);
      function show() { inp.value = getv() || ''; hn.textContent = hint ? hint() : ''; }
      function set(v) { v = Math.max(1, Math.min(max, parseInt(v, 10) || 1)); setv(v); show(); }
      bs[0].onclick = function () { set((parseInt(getv(), 10) || 1) - 1); }; bs[1].onclick = function () { set((parseInt(getv(), 10) || 0) + 1); };
      inp.oninput = function () { var v = parseInt(inp.value, 10); if (v >= 1) { setv(Math.min(max, v)); hn.textContent = hint ? hint() : ''; } };
      inp.onchange = function () { set(inp.value); };
      d.__show = show; show(); host.appendChild(d); return d;
    }
    // Rebuilding the version questions must not move the page: hold the height and the scroll position while it is redrawn.
    function renderDetails() {
      var y0 = window.pageYOffset, h0 = det.offsetHeight;
      if (h0) det.style.minHeight = h0 + 'px';
      try { renderDetailsRaw(); } finally { det.style.minHeight = ''; if (Math.abs(window.pageYOffset - y0) > 1) window.scrollTo(0, y0); }
    }
    function renderDetailsRaw() {
      det.innerHTML = '';
      vsubs = [];
      st.ui = { v: [], tone: [], ct: [], mt: [], aw: [], vp: [], vs: [], vc: [], vb: [], vm: [], vsd: [], vty: [], vit: [], vbr: [], vts: [], med: [], dim: [], done: [] };
      // The box grows as copy is typed, so it can always be read in full. It is measured again when it first becomes visible.
      function grow(t) { if (!t.scrollHeight) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }
      function autoGrow(t) { t.style.overflowY = 'hidden'; grow(t); if (window.ResizeObserver) { var w0 = 0; new ResizeObserver(function () { if (t.offsetWidth !== w0) { w0 = t.offsetWidth; grow(t); } }).observe(t); } }
      function box(label, cls, getv, setv, ph, onRemove, key) {
        var d = document.createElement('div'); d.className = 'dbox ' + cls;
        var lr = document.createElement('div'); lr.className = 'lrow';
        var l = document.createElement('label'); l.className = 'label'; l.textContent = label; lr.appendChild(l);
        if (onRemove) { var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'btn btn-danger btn-sm rm-var'; rb.textContent = 'Remove'; rb.onclick = onRemove; lr.appendChild(rb); }
        d.appendChild(lr);
        var t = document.createElement('textarea'); t.className = 'field'; t.maxLength = 600; t.placeholder = ph; t.value = getv() || '';
        t.addEventListener('input', function () { setv(t.value); grow(t); });
        d.appendChild(t); det.appendChild(d);
        autoGrow(t);
        if (key && key === focusKey) { focusKey = ''; if (!/^addver/.test(key)) setTimeout(function () { t.focus(); }, 0); }
        return d;
      }
      function addRow(i, arr, cls, label, mins) {
        var r = document.createElement('div'); r.className = 'addrow';
        var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-add btn-sm ' + cls; b.textContent = '+ Add ' + label;
        b.disabled = arr.length >= 6;
        b.onclick = function () { arr.push(''); focusKey = cls + i + '-' + (arr.length - 1); renderDetails(); paint(); };
        var hn = document.createElement('span'); hn.className = 'hint'; hn.style.margin = '0'; hn.textContent = arr.length >= 6 ? 'That is the most for one version.' : 'Adds ' + fmtMins(mins);
        r.appendChild(b); r.appendChild(hn); det.appendChild(r);
      }
      if (!st.v) { var em = document.createElement('p'); em.className = 'hint'; em.textContent = 'No versions yet.'; det.appendChild(em); }
      for (var i = 0; i < st.v; i++) (function (i) {
        var T = kind === 'motion' && !sec.noType ? typeDef(st, i) : {};
        if (sec.noHook) st.ct[i] = []; else if (!st.ct[i] || !st.ct[i].length) st.ct[i] = [''];
        if (sec.noTone) st.vn[i] = '';
        if (isCopy || sec.noVisual || T.noVisual) st.mt[i] = []; else if (!st.mt[i]) st.mt[i] = [];
        // Every version opens with a header panel: title and Remove on one row. Motion adds the video type, and nothing else shows until it is chosen.
        var removeVer = function () { if (st.vlp[i]) { var lpa = sectionApi['product:landing-page']; if (lpa) lpa.removeBySrc(st.vlp[i]); delete dupInfo[st.vlp[i]]; st.vlp[i] = ''; } var du = st.vsrc[i]; if (du && dupOf(du)) dupOf(du).untick(); ['vt', 'ct', 'mt', 'vu', 'vi', 'vp', 'vch', 'vb', 'vm', 'vba', 'vma', 'vn', 'va', 'vs', 'vsd', 'vty', 'vit', 'vcw', 'vbr', 'vcol', 'vcx', 'vtn', 'vts', 'vsrc', 'vmed', 'vsov', 'vdup', 'vlp', 'vdim', 'vqty', 'vlogos'].forEach(function (k) { st[k].splice(i, 1); }); st.v = Math.max(0, st.v - 1); renderDetails(); paint(); };
        var vh0 = document.createElement('div'); vh0.className = 'vhead';
        var vtx = document.createElement('div'); vtx.className = 'vtxt';
        var vt = document.createElement('h3'); vt.textContent = (T.batch ? 'B-Roll Batch ' : IT + ' ') + (i + 1); vtx.appendChild(vt);
        var vsub = document.createElement('p');
        if (sec.fixedType && !(st.vty[i] || []).length) {
          st.vty[i] = [sec.fixedType];
          var ft0 = prodType(sec, st, i);
          if (ft0 && ft0.dims) st.vmed[i] = prodMedia(sec, ft0).filter(function (m) { return m.auto; }).map(mk);
        }
        vsubs[i] = vsub; vsub.textContent = sec.mediaOnly ? subText(i) : sec.types ? ((st.vty[i] || []).length ? (sec.fixedType ? '' : 'Product type: ' + st.vty[i][0] + ' \u00b7 ') + 'Adds ' + fmtMins(vMins(kind)) : 'Choose a product type to start this version.') : kind !== 'motion' || sec.noType ? 'Adds ' + fmtMins(sec.flatMins || vMins(kind)) : ((st.vty[i] || []).length ? 'Video type: ' + st.vty[i][0] + ' \u00b7 ' + (T.batch ? fmtMins(vMins(kind) + typeAdj(st, i, kind)) + ' flat' : 'Adds ' + fmtMins(vMins(kind) + typeAdj(st, i, kind))) : 'Choose a video type to start this version.');
        vtx.appendChild(vsub);
        vh0.appendChild(vtx);
        var gbw = document.createElement('div'); gbw.className = 'vacts';
        var gb = document.createElement('button'); gb.type = 'button'; gb.className = 'btn btn-danger btn-sm rm-var'; gb.textContent = 'Remove ' + IT.toLowerCase(); gb.onclick = removeVer; gbw.appendChild(gb); vh0.appendChild(gbw);
        det.appendChild(vh0);
        if (st.vsrc[i] && dupOf(st.vsrc[i])) {
          var dn0 = document.createElement('div'); dn0.className = 'explainer dupnote';
          var dpo = dupOf(st.vsrc[i]); dn0.innerHTML = '<p><b>' + (dpo.lp ? 'Attached to ' + dpo.from + ' Version ' + dpo.no() : 'Copied from Motion \u00b7 ' + dpo.where()) + '.</b> Removing this version also unticks ' + dpo.what + ' on ' + (dpo.lp ? 'that ' + dpo.from.toLowerCase() + ' version' : 'that motion version') + '.</p>';
          det.appendChild(dn0);
        }
        if (sec.fixedType && !(st.vty[i] || []).length) {
          st.vty[i] = [sec.fixedType];
          var ft = prodType(sec, st, i);
          if (ft && ft.dims) st.vmed[i] = prodMedia(sec, ft).filter(function (m) { return m.auto; }).map(mk);
        }
        if (!sec.fixedType && ((kind === 'motion' && !sec.noType) || sec.types)) {
          var vt0 = document.createElement('div'); vt0.className = 'vtype'; det.appendChild(vt0);
          st.ui.vty[i] = sec.types ? productTypePick(vt0, i) : typePick(vt0, i);
          if (!(st.vty[i] || []).length) return;
        }
        if (!sec.noIntent) { var it0 = document.createElement('div'); it0.className = 'vtype'; det.appendChild(it0); st.ui.vit[i] = intentPick(it0, i); }
        // Brand, market, awareness and persona are mostly known from sections 1 and 2, so they show as one summary line with Change.
        var cx = document.createElement('div'); cx.className = 'vctx'; det.appendChild(cx);
        var cxh = document.createElement('div'); cxh.className = 'vctx-h';
        cxh.innerHTML = '<span class="lbl">This version is for</span><span class="pills"></span><button type="button" class="btn btn-ghost btn-sm"></button>';
        var cxb = document.createElement('div'); cxb.className = 'vctx-b'; cx.appendChild(cxh); cx.appendChild(cxb);
        st.ui.vb[i] = brandPick(cxb, i);
        st.ui.vm[i] = marketPick(cxb, i);
        if (sec.training) st.va[i] = []; else st.ui.aw[i] = awarePick(cxb, i);
        if (sec.noPersona) st.vp[i] = []; else st.ui.vp[i] = personaPick(cxb, i);
        function ctxPaint() {
          var pills = cxh.querySelector('.pills'), bits = [];
          if (st.vb[i]) bits.push(st.vb[i]);
          if (st.vm[i]) bits.push(st.vm[i]);
          if (sec.training) { /* training has no awareness level */ } else if (!isPM()) bits.push(audLabel() || 'No audience'); else bits.push((st.va[i] || []).length ? st.va[i].join(', ') : (state.awarenessNone ? 'Test audience' : 'No awareness level'));
          if (isPM() && !sec.noPersona) bits.push((st.vp[i] || []).length ? st.vp[i].map(function (id) { var p = personaById(id); return p ? p.name : ''; }).filter(Boolean).join(', ') : 'No persona');
          pills.innerHTML = ''; bits.forEach(function (t) { var e = document.createElement('span'); e.className = 'pl'; e.textContent = t; pills.appendChild(e); });
          var must = needAware(i) || needPersona(i), open = !!st.vcx[i] || must; cxb.hidden = !open; cx.classList.toggle('is-open', open);
          cxh.querySelector('button').textContent = open ? 'Hide' : 'Change'; cxh.querySelector('button').hidden = must;
        }
        if (st.vcx[i] === undefined) st.vcx[i] = (state.brands.length && !st.vb[i]) || (versionMarkets(i).length && !st.vm[i]) || needAware(i) || needPersona(i);
        cxh.querySelector('button').onclick = function () { st.vcx[i] = !st.vcx[i]; ctxPaint(); };
        cx.__open = function () { if (!st.vcx[i]) { st.vcx[i] = true; ctxPaint(); } };
        cxb.addEventListener('click', function () { setTimeout(ctxPaint, 0); });
        ctxPaint();
        if (T.noChar || !isPM()) st.vch[i] = [];
        if (!isCopy && !sec.noCharacter && !T.noChar && isPM()) { var chh = document.createElement('div'); chh.className = 'vchar'; det.appendChild(chh); st.ui.vc[i] = characterPick(chh, i); }
        st.ui.v[i] = box((T.batch ? 'B-Roll Batch ' : IT + ' ') + (i + 1) + ' - Details', 'v', function () { return st.vt[i]; }, function (x) { st.vt[i] = x; }, T.batch ? CFG.options.batchDetailsPh : (sec.versionPh || (isCopy ? COPY_VER_PH : kind === 'motion' ? MOTION_VER_PH : VER_PH)), null, 'addver' + i);
        (function (vb) {
          var lr = vb.querySelector('.lrow'); if (!lr || sec.id !== 'marketing' || T.batch) return;
          var bar = document.createElement('div'); bar.className = 'ctile tplbar';
          bar.innerHTML = '<span class="ctxt"><b>Need a starting point?</b><p>Copy the template, paste it in and fill it in.</p></span>';
          var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'btn btn-primary tplcopy'; cb.textContent = 'Copy Template';
          cb.onclick = function () {
            var isMv = kind === 'motion' && !sec.noType, txt = (isMv ? CFG.options.motionTemplate : '') || CFG.options.detailsTemplate || '';
            var done = function () { cb.textContent = 'Copied'; cb.classList.add('is-on'); setTimeout(function () { cb.textContent = 'Copy Template'; cb.classList.remove('is-on'); }, 2200); };
            function fallback() { var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); }
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
          };
          var ex = document.createElement('button'); ex.type = 'button'; ex.className = 'btn btn-ghost tplex'; ex.textContent = 'See Example';
          ex.onclick = function () { if (window.openExample) window.openExample(T.batch ? 'B-Roll Batch' : IT, i + 1, kind === 'motion' && !sec.noType ? ((st.vty[i] || [])[0] || 'Video') : ''); };
          var bg = document.createElement('span'); bg.className = 'ctbtns'; bg.appendChild(ex); bg.appendChild(cb);
          bar.appendChild(bg); lr.insertAdjacentElement('afterend', bar);
        })(st.ui.v[i]);
        // The reference URL and image belong to the brief details, so they sit straight under it.
        if (!isCopy && !T.batch) refs(det.lastChild, i);
        if (T.batch) st.ui.vbr[i] = batchPick(det.lastChild, i);
        if (sec.training) st.ui.vts[i] = trainingPick(det, i);
        // Video elements come before the copy they shape.
        if (kind === 'motion' && (T.noStyle || sec.noType)) { st.vs[i] = []; st.vsd[i] = {}; }
        if (kind === 'motion' && !T.noStyle && !sec.noType) st.ui.vs[i] = stylePick(det, i);
        // Tone sits with the copy/hook variations, above them.
        // A mini title splits the version details from the content (tone, copy/hooks).
        if (!sec.noTone || !sec.noHook) { var mt0 = document.createElement('h4'); mt0.className = 'minititle'; mt0.textContent = 'Content'; det.appendChild(mt0); }
        if (!sec.noTone) st.ui.tone[i] = tonePick(det, i);
        st.ui.ct[i] = []; st.ui.mt[i] = [];
        st.ct[i].forEach(function (_, j) {
          st.ui.ct[i][j] = box((isCopy ? 'Copy variation ' : HK + ' variation ') + (i + 1) + '.' + j + (j === 0 ? ' · base' : ''), 'w', function () { return st.ct[i][j]; }, function (x) { st.ct[i][j] = x; }, isCopy ? COPY_PH : kind === 'motion' ? MOTION_HOOK_PH : copyPh(),
            j > 0 ? function () { st.ct[i].splice(j, 1); renderDetails(); paint(); } : null, 'addhook' + i + '-' + j);
        });
        if (!sec.noHook) addRow(i, st.ct[i], 'addhook', isCopy ? 'copy variation' : hk + ' variation', hMins(kind));
        if ((!sec.noHook || sec.copywriterAsk) && !isCopy) copywriterReq(i);
        if (!isCopy && !sec.noVisual && !T.noVisual) st.mt[i].forEach(function (_, j) {
          st.ui.mt[i][j] = box('Visual/Image variation ' + (i + 1) + '.' + (j + 1), 'w', function () { return st.mt[i][j]; }, function (x) { st.mt[i][j] = x; }, IMG_PH,
            function () { st.mt[i].splice(j, 1); renderDetails(); paint(); }, 'addimg' + i + '-' + j);
        });
        if (!isCopy && !sec.noVisual && !T.noVisual) addRow(i, st.mt[i], 'addimg', 'visual/image variation', wMins(kind));
        if (!isCopy) { var mp = mediaPick(det, i); if (mp.classList.contains('vdimbox')) st.ui.dim[i] = mp; else st.ui.med[i] = mp; }
        var dn = document.createElement('div'); dn.className = 'vdone';
        var db = document.createElement('button'); db.type = 'button'; db.className = 'btn btn-primary btn-sm'; db.textContent = 'Complete ' + IT.toLowerCase();
        var dm = document.createElement('span'); dm.className = 'err'; dm.hidden = true;
        db.onclick = function () {
          var g = versionGaps(i);
          if (g.length) { dm.hidden = true; showFieldErrors(gapItems(i)); return; }
          var wrapEl = db.closest('.vwrap'), hostEl = db.closest('.acc') || document, keep = wrapEl ? holdPos(wrapEl, function () { return hostEl.querySelectorAll('.vwrap')[i]; }) : null;
          st.vcol[i] = true; renderDetails(); paint(); if (keep) keep();
        };
        var dh = document.createElement('span'); dh.className = 'vdone-hint'; dh.textContent = 'Finished with this ' + IT.toLowerCase() + '? Press Complete to save it.';
        db.textContent = '\u2713 ' + db.textContent;
        dn.appendChild(db); dn.appendChild(dh); dn.appendChild(dm); det.appendChild(dn); st.ui.done[i] = dn;
      })(i);
      // Group each version into a wrapper: a summary row (finished) or the full questions (open).
      var wraps = [], wcur = null, wbody = null, wn = -1;
      Array.prototype.slice.call(det.children).forEach(function (n) {
        if (n.classList.contains('vhead')) {
          wn++;
          wcur = document.createElement('div'); wcur.className = 'vwrap'; det.insertBefore(wcur, n);
          wbody = document.createElement('div'); wbody.className = 'vbody';
          wcur.appendChild(document.createElement('div')); wcur.appendChild(wbody);
          wraps[wn] = wcur;
        }
        if (wcur) wbody.appendChild(n);
      });
      wraps.forEach(function (w, i) {
        var T = kind === 'motion' && !sec.noType ? typeDef(st, i) : {};
        var row = w.firstChild; row.className = 'vrow'; row.setAttribute('role', 'button'); row.tabIndex = 0;
        var tg = (st.vit[i] || [])[0], ty = (st.vty[i] || [])[0];
        var bits = [];
        if (!sec.noHook) bits.push(plural((st.ct[i] || []).length, isCopy ? 'copy variation' : hk));
        if (!isCopy && !sec.noVisual && !T.noVisual) bits.push(plural((st.mt[i] || []).length, 'visual/image'));
        if (!isCopy && !(sec.types && (prodType(sec, st, i) || {}).dims)) bits.push(plural((st.vmed[i] || []).length, 'media type'));
        if (sec.logoMins) bits.push(plural(parseInt(st.vlogos[i], 10) || 0, 'logo') + ' \u00b7 ' + plural(dimList(st, i).length, 'size'));
        else if (sec.mediaOnly && sec.media.some(function (m) { return m.qty; })) bits.push(plural(mediaOnlyVersion(sec, st, i).assets, 'slide'));
        row.innerHTML = '<span class="vn"></span><span class="vt"><b></b><span></span></span><span class="tm"></span><button type="button" class="btn btn-primary btn-sm ve">Edit</button><button type="button" class="btn btn-ghost btn-sm vd">Duplicate</button><button type="button" class="btn btn-danger btn-sm vr">Remove</button><span class="chev" aria-hidden="true">\u25be</span>';
        row.querySelector('.vn').textContent = i + 1;
        row.querySelector('b').textContent = (T.batch ? 'B-Roll Batch ' : IT + ' ') + (i + 1) + (ty ? ' \u00b7 ' + ty : '') + (tg ? ' \u00b7 ' + tg : '');
        if (st.vsrc[i] && dupOf(st.vsrc[i])) bits.unshift(dupOf(st.vsrc[i]).lp ? 'Attached to ' + dupOf(st.vsrc[i]).from + ' Version ' + dupOf(st.vsrc[i]).no() : 'Copied from Motion');
        row.querySelector('.vt span').textContent = bits.join(' \u00b7 ');
        row.querySelector('.tm').textContent = fmtMins(versionMins(i));
        row.querySelector('.tm').title = 'Time this version adds before media types';
        var body = w.lastChild;
        row.querySelector('.ve').onclick = function (e) { e.stopPropagation(); openMe(); };
        row.querySelector('.vd').onclick = function (e) { e.stopPropagation(); dupVersion(i); };
        row.querySelector('.vd').disabled = st.v >= 5;
        row.querySelector('.vr').onclick = function (e) { e.stopPropagation(); var rb = body.querySelector('.vhead .rm-var'); if (rb) rb.click(); };
        function paintWrap() { var c = !!st.vcol[i]; row.hidden = !c; body.hidden = c; w.classList.toggle('is-col', c); }
        function openMe() {
          st.vcol[i] = false;
          wraps.forEach(function (o, j) { if (j !== i && !versionGaps(j).length) o.__set(true); });
          paintWrap();
        }
        w.__set = function (c) { st.vcol[i] = c; paintWrap(); };
        w.__open = function () { if (st.vcol[i]) { st.vcol[i] = false; paintWrap(); } };
        row.onclick = openMe;
        row.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMe(); } };
        paintWrap();
      });
      var vr = document.createElement('div'); vr.className = 'addrow addver-row'; vr.style.marginLeft = '0';
      var vb = document.createElement('button'); vb.type = 'button'; vb.className = 'btn btn-primary btn-sm addver'; vb.textContent = '+ Add ' + IT.toLowerCase(); vb.disabled = st.v >= 5;
      vb.onclick = function () { for (var j0 = 0; j0 < st.v; j0++) if (charStop(j0)) return; for (var j = 0; j < st.v; j++) if (!versionGaps(j).length) st.vcol[j] = true; st.v = Math.min(5, st.v + 1); focusKey = 'addver' + (st.v - 1); renderDetails(); paint(); bfAnchorNewVersion(det); };
      var vh = document.createElement('span'); vh.className = 'hint'; vh.style.margin = '0'; vh.textContent = st.v >= 5 ? 'That is the most for one section.' : sec.mediaOnly ? fromText() : 'Adds ' + fmtMins(sec.flatMins || vMins(kind)) + (isCopy ? ', with a base copy' : (sec.noHook && sec.noVisual) ? '' : ', with a base hook and visual/image');
      vr.appendChild(vb);
      var vdup = document.createElement('button'); vdup.type = 'button'; vdup.className = 'btn btn-ghost btn-sm dup-var'; vdup.textContent = 'Duplicate ' + IT.toLowerCase(); vdup.disabled = st.v === 0 || st.v >= 5; vdup.title = st.v ? 'Copy version ' + st.v + ' as a new version' : 'Add a version first';
      vdup.onclick = function () { if (st.v) { if (charStop(st.v - 1)) return; dupVersion(st.v - 1); bfAnchorNewVersion(det); } };
      vr.appendChild(vdup); vr.appendChild(vh); det.appendChild(vr);
    }
    detailRenderers.push(renderDetails);
    // Other sections can add a version here (Duplicate for static) and take it away again.
    var REMOVE_KEYS = ['vt', 'ct', 'mt', 'vu', 'vi', 'vp', 'vch', 'vb', 'vm', 'vba', 'vma', 'vn', 'va', 'vs', 'vsd', 'vty', 'vit', 'vcw', 'vbr', 'vcol', 'vcx', 'vtn', 'vts', 'vsrc', 'vmed', 'vsov', 'vdup', 'vlp', 'vdim', 'vqty', 'vlogos'];
    sectionApi[kind + ':' + sec.id] = {
      refresh: function () { renderDetails(); paint(); },
      addFrom: function (src, tag) {
        if (st.v >= 5) return -1;
        var n = st.v;
        Object.keys(src).forEach(function (k) { st[k][n] = src[k]; });
        st.vsrc[n] = tag;
        for (var j = 0; j < st.v; j++) if (!versionGaps(j).length) st.vcol[j] = true;
        // A copy made from a completed version arrives complete: a collapsed row with Edit, Duplicate and Remove. If anything is missing it opens.
        st.vcx[n] = true; st.v = n + 1;
        st.vcol[n] = !versionGaps(n).length;
        renderDetails(); paint(); return n;
      },
      mediaBySrc: function (tag) { for (var j = 0; j < st.v; j++) if (st.vsrc[j] === tag) return (st.vmed[j] || []).slice(); return null; },
      setMediaBySrc: function (tag, list) { for (var j = 0; j < st.v; j++) if (st.vsrc[j] === tag) { st.vmed[j] = list.slice(); renderDetails(); paint(); return true; } return false; },
      removeBySrc: function (prefix) {
        for (var j = st.v - 1; j >= 0; j--) if ((st.vsrc[j] || '').indexOf(prefix) === 0) { REMOVE_KEYS.forEach(function (k) { st[k].splice(j, 1); }); st.v--; }
        renderDetails(); paint();
      }
    };
    function paintCopy() {
      var cc = calc(st, kind), mins = cc.units * vMins(kind) + (cc.vars - cc.hooks) * wMins(kind) + cc.hooks * hMins(kind);
      sum.textContent = plural(st.v, 'version') + ' · ' + plural(cc.th, 'copy variation') + (st.v ? ' · ' + fmtMins(mins) : ' · add a version to count it');
      renderReceipt();
    }
    // Media types belong to each version. The section keeps the union of them, for the summary and the receipt.
    function realOn(i) { return sec.media.some(function (m) { return !m.supporting && (st.vmed[i] || []).indexOf(mk(m)) !== -1; }); }
    function syncUnion() {
      st.media = [];
      for (var i = 0; i < st.v; i++) (st.vmed[i] || []).forEach(function (k) { if (st.media.indexOf(k) === -1) st.media.push(k); });
    }
    function paint() {
      if (isCopy) return paintCopy();
      syncUnion();
      var rows = sec.media.filter(function (m) { return st.media.indexOf(mk(m)) !== -1; });
      var n = mediaUnits(st), mins = n && st.v ? secMins(st, n, kind, 0, sec) : 0;
      var cc = calc(st, kind);
      if (sec.logoMins) {
        sum.textContent = plural(st.v, IT.toLowerCase()) + (st.v ? ' \u00b7 ' + plural(mediaOnlyAssets(sec, st), 'logo') + ' to make \u00b7 ' + fmtMins(mins) : ' \u00b7 add a merchant list to count it');
        renderReceipt(); return;
      }
      sum.textContent = plural(st.v, IT.toLowerCase()) + (sec.noHook ? '' : ' · ' + plural(cc.th, hk + ' variation')) + (sec.noVisual ? '' : ' · ' + plural(cc.ti, 'visual/image variation')) + (rows.length ? ' · ' + rows.map(ml).join(', ') + (sec.mediaOnly && sec.media.some(function (m) { return m.qty; }) && st.v ? ' · ' + plural(mediaOnlyAssets(sec, st), 'slide') : '') + (st.v ? ' · ' + fmtMins(mins) : ' · add a version to count it') : ' · no media types chosen');
      renderReceipt();
    }
    sectionSync.push(function () { renderDetails(); paint(); });
    // The last question in a version: its media types. Supporting Assets stay locked until a real media type is chosen.
    function mediaPick(host, i) {
      st.vmed[i] = st.vmed[i] || [];
      var arr = st.vmed[i];
      var PT = sec.types ? prodType(sec, st, i) : null, mlist = sec.types ? prodMedia(sec, PT) : sec.media;
      // A merchant list has no media types. It asks how many logos and which sizes. Every logo at every size takes logoMins.
      if (PT && PT.dims) {
        arr.length = 0; mlist.filter(function (m) { return m.auto; }).forEach(function (m) { arr.push(mk(m)); });
        if (!(parseInt(st.vlogos[i], 10) >= 1)) st.vlogos[i] = 1;
        var dl = Array.isArray(st.vdim[i]) ? st.vdim[i] : (st.vdim[i] ? [st.vdim[i]] : []); if (!dl.length) dl.push(''); st.vdim[i] = dl;
        var dd = document.createElement('div'); dd.className = 'vdimbox';
        var logoCount = counter(dd, 'Number of logos', 'logos', function () { return st.vlogos[i]; }, function (v) { st.vlogos[i] = v; refreshSub(i); }, 9999,
          function () { var n = (parseInt(st.vlogos[i], 10) || 0) * Math.max(1, dimList(st, i).length); return 'Each logo takes ' + fmtMins(sec.logoMins) + ' at each size. ' + n + ' logo' + (n === 1 ? '' : 's') + ' to make in all.'; });
        var sz = document.createElement('div'); sz.className = 'vpick vsizes';
        sz.innerHTML = '<span class="label">Sizes</span>';
        dl.forEach(function (v, j) {
          var r = document.createElement('div'); r.className = 'sizerow';
          r.innerHTML = '<input class="field" type="text" maxlength="60"><button type="button" class="btn btn-danger btn-sm">Remove</button>';
          var inp = r.querySelector('input'); inp.placeholder = PT.dimsPh || ''; inp.value = v || ''; inp.setAttribute('aria-label', 'Size ' + (j + 1));
          inp.addEventListener('input', function () { dl[j] = inp.value; logoCount.__show(); refreshSub(i); });
          var rb = r.querySelector('button'); if (dl.length < 2) rb.hidden = true;
          rb.onclick = function () { dl.splice(j, 1); renderDetails(); paint(); };
          sz.appendChild(r);
        });
        var ar = document.createElement('div'); ar.className = 'addrow';
        var ab = document.createElement('button'); ab.type = 'button'; ab.className = 'btn btn-add btn-sm addsize'; ab.textContent = '+ Add dimensions'; ab.disabled = dl.length >= 6;
        ab.onclick = function () { dl.push(''); renderDetails(); paint(); };
        var ah = document.createElement('span'); ah.className = 'hint'; ah.style.margin = '0'; ah.textContent = dl.length >= 6 ? 'That is the most for one list.' : 'Every logo is made at each size';
        ar.appendChild(ab); ar.appendChild(ah); sz.appendChild(ar);
        dd.appendChild(sz);
        host.appendChild(dd); return dd;
      }
      // A landing page version that is attached to a motion or static version tells that version when its media types change.
      function notifySrc() { var dp = st.vsrc[i] && dupOf(st.vsrc[i]); if (dp && dp.lp && dp.refresh) dp.refresh(); }
      var d = document.createElement('div'); d.className = 'vpick vmedia';
      d.innerHTML = '<span class="label">Media types</span><div class="actions" style="margin:var(--s2) 0 var(--s3)"><button type="button" class="btn btn-ghost btn-sm selall">Select all</button></div><div class="mtypes"></div>';
      d.firstChild.appendChild(pickTag(true));
      var box = d.querySelector('.mtypes'), selBtn = d.querySelector('.selall'), cards = [], lastGroup = '';
      mlist.forEach(function (m) {
        if ((m.group || '') !== lastGroup) { lastGroup = m.group || ''; if (lastGroup) { var gh = document.createElement('div'); gh.className = 'mt-group label'; gh.textContent = lastGroup; box.appendChild(gh); } }
        var card = document.createElement('div'); card.className = 'mt';
        card.innerHTML = '<button type="button" class="mt-head" aria-pressed="false"><span class="box">✓</span><span><b></b><span class="s"></span></span></button>';
        card.querySelector('b').textContent = m.name; card.querySelector('.s').textContent = m.spec;
        var mh = card.querySelector('.mt-head');
        mh.onclick = function () {
          var k = arr.indexOf(mk(m)), on = k === -1;
          if (on) arr.push(mk(m)); else arr.splice(k, 1);
          sync(); refreshSub(i); notifySrc();
        };
        var flagEl = null; if (m.flag) { flagEl = document.createElement('div'); flagEl.className = 'mt-flag'; flagEl.hidden = true; flagEl.textContent = m.flag; card.appendChild(flagEl); }
        box.appendChild(card); cards.push({ card: card, head: mh, name: mk(m), sup: !!m.supporting, flag: flagEl });
      });
      // Duplicate for static: copy this version into the matching static section, with the inputs a static brief shares.
      var dcard = null, dsub = null, dhead = null;
      if (kind === 'motion' && mlist.some(function (m) { return m.supporting; })) {
        dcard = document.createElement('div'); dcard.className = 'mt dupst';
        dcard.innerHTML = '<button type="button" class="mt-head" aria-pressed="false"><span class="box">✓</span><span><b>Duplicate for static</b><span class="s"></span></span></button>';
        dhead = dcard.querySelector('.mt-head'); dsub = dcard.querySelector('.s'); box.appendChild(dcard);
        dhead.onclick = function () {
          var api = sectionApi['static:' + sec.id];
          if (!api) return;
          if (!st.vdup[i] && charStop(i)) return;
          if (!st.vdup[i]) {
            var src = {}, uid = 'dup' + Math.random().toString(36).slice(2, 8);
            ['vt', 'vu', 'vi', 'vp', 'vch', 'vb', 'vm', 'vba', 'vma', 'va', 'vit', 'vn'].forEach(function (k) { var v = st[k][i]; if (v !== undefined) src[k] = JSON.parse(JSON.stringify(v)); });
            src.ct = [((st.ct[i] || [])[0]) || '']; src.mt = (st.mt[i] || []).slice();
            var ssec = CFG.options.staticSections.filter(function (q) { return q.id === sec.id; })[0];
            var skeys = ssec ? ssec.media.filter(function (m) { return !m.supporting; }).map(mk) : [];
            src.vmed = arr.filter(function (k) { return skeys.indexOf(k) !== -1; });
            dupInfo[uid] = {
              where: function () { return sec.name + ' \u00b7 Version ' + (st.vdup.indexOf(uid) + 1); },
              no: function () { return st.vdup.indexOf(uid) + 1; },
              untick: function () { var j = st.vdup.indexOf(uid); if (j >= 0) st.vdup[j] = ''; delete dupInfo[uid]; renderDetails(); paint(); }
            };
            st.vdup[i] = uid;
            if (api.addFrom(src, uid) < 0) { delete dupInfo[uid]; st.vdup[i] = ''; dsub.textContent = 'Static can hold up to 5 versions.'; return; }
            var sc = [].slice.call(document.querySelectorAll('#formats .chip')).filter(function (c) { return c.textContent.indexOf('Static') !== -1; })[0];
            if (sc && sc.getAttribute('aria-pressed') !== 'true') { state.autoStatic = true; sc.click(); }
          } else {
            api.removeBySrc(st.vdup[i]); delete dupInfo[st.vdup[i]]; st.vdup[i] = '';
            // Static was only added for the copy: take it away again once no static versions are left.
            var sleft = 0; Object.keys(state.sections || {}).forEach(function (id) { sleft += (state.sections[id] && state.sections[id].v) || 0; });
            if (state.autoStatic && !sleft) { state.autoStatic = false; var sc2 = [].slice.call(document.querySelectorAll('#formats .chip')).filter(function (c) { return c.textContent.indexOf('Static') !== -1; })[0]; if (sc2 && sc2.getAttribute('aria-pressed') === 'true') sc2.click(); }
          }
          sync(); renderReceipt();
        };
      }
      // Static and interactive landing pages sit under Supporting Assets. Both belong to ONE Product version (Landing page section) attached to this version.
      var lpCards = [];
      if ((kind === 'motion' && mlist.some(function (m) { return m.supporting; })) || (kind === 'static' && sec.id === 'marketing')) {
        if (kind === 'static') { var gh2 = document.createElement('div'); gh2.className = 'mt-group label'; gh2.textContent = 'Supporting Assets'; box.appendChild(gh2); }
        var lpApi = function () { return sectionApi['product:landing-page']; };
        ['std', 'int'].forEach(function (key) {
          var def = LPS[key], card = document.createElement('div'); card.className = 'mt dupst lpst';
          card.innerHTML = '<button type="button" class="mt-head" aria-pressed="false"><span class="box">\u2713</span><span><b></b><span class="s"></span></span></button>';
          card.querySelector('b').textContent = def.card;
          var head = card.querySelector('.mt-head'), sub = card.querySelector('.s'); box.appendChild(card);
          head.onclick = function () {
            var api = lpApi(); if (!api) return;
            var uid = st.vlp[i], cur = uid ? api.mediaBySrc(uid) : null;
            if (!cur) {
              uid = 'lp' + Math.random().toString(36).slice(2, 8);
              var src = {};
              ['vb', 'vm', 'vba', 'vma', 'va', 'vu', 'vi'].forEach(function (k) { var v = st[k][i]; if (v !== undefined) src[k] = JSON.parse(JSON.stringify(v)); });
              src.vmed = [def.media]; src.vty = ['Landing page']; src.vt = st.vt[i] || ''; src.ct = ['']; src.mt = [];
              st.vlp[i] = uid;
              if (api.addFrom(src, uid) < 0) { st.vlp[i] = ''; delete dupInfo[uid]; sub.textContent = 'Product can hold up to 5 versions.'; return; }
              var pc = [].slice.call(document.querySelectorAll('#formats .chip')).filter(function (q) { return q.textContent.indexOf('Product') !== -1; })[0];
              if (pc && pc.getAttribute('aria-pressed') !== 'true') { state.autoProduct = true; pc.click(); }
            } else {
              var next = cur.indexOf(def.media) !== -1 ? cur.filter(function (k) { return k !== def.media; }) : cur.concat(def.media);
              if (!next.length) {
                api.removeBySrc(uid); delete dupInfo[uid]; st.vlp[i] = '';
                // Product was only added for the landing page: take it away again once nothing is left in it.
                var left = 0; Object.keys(state.product || {}).forEach(function (id) { left += (state.product[id] && state.product[id].v) || 0; });
                if (state.autoProduct && !left) { state.autoProduct = false; var pc2 = [].slice.call(document.querySelectorAll('#formats .chip')).filter(function (q) { return q.textContent.indexOf('Product') !== -1; })[0]; if (pc2 && pc2.getAttribute('aria-pressed') === 'true') pc2.click(); }
              }
              else { next.sort(function (p, q) { return (p === 'landing-standard' ? 0 : 1) - (q === 'landing-standard' ? 0 : 1); }); api.setMediaBySrc(uid, next); }
            }
            sync(); renderReceipt();
          };
          lpCards.push({ key: key, media: def.media, card: card, head: head, sub: sub, label: def.label });
        });
      }
      // Every section with its own media list can ask Tom for a new or different type.
      if (!sec.types) box.appendChild(contactTile('mediaType', 'media type', 'Talk to ' + CFG.options.libraryContacts.mediaType.first + ' about adding a new media type.'));
      // Media with a quantity (App: slides) show a counter for each one chosen.
      var qbox = document.createElement('div'); qbox.className = 'vqty';
      function paintQty() {
        qbox.innerHTML = '';
        var q = st.vqty[i] = st.vqty[i] && typeof st.vqty[i] === 'object' ? st.vqty[i] : {};
        mlist.filter(function (m) { return m.qty && arr.indexOf(mk(m)) !== -1; }).forEach(function (m) {
          if (!(parseInt(q[mk(m)], 10) >= 1)) q[mk(m)] = 1;
          counter(qbox, m.name + ' ' + m.qty.many, m.name + ' ' + m.qty.many, function () { return q[mk(m)]; }, function (v) { q[mk(m)] = v; refreshSub(i); }, 999,
            function () { var n = parseInt(q[mk(m)], 10) || 0; return fmtMins(m.unitMins) + ' a ' + m.qty.one + '. ' + fmtMins(n * m.unitMins) + ' for ' + n + ' ' + (n === 1 ? m.qty.one : m.qty.many) + '.'; });
        });
      }
      d.appendChild(qbox);
      function sync() {
        var real = realOn(i);
        paintQty();
        cards.forEach(function (c) {
          var on = arr.indexOf(c.name) !== -1;
          if (c.sup) {
            if (!real && on) { arr.splice(arr.indexOf(c.name), 1); on = false; }
            c.head.disabled = !real; c.card.classList.toggle('locked', !real);
            var n = c.card.querySelector('.s'); if (n) n.textContent = real ? 'Supporting asset' : 'Choose a media type first';
            var ov = c.card.querySelector('.sov');
            if (on && !ov) {
              ov = document.createElement('button'); ov.type = 'button'; ov.className = 'chip sov'; ov.style.margin = '0 18px 16px'; ov.textContent = 'Add a text overlay (optional)';
              ov.onclick = function (e) { e.stopPropagation(); st.vsov[i] = !st.vsov[i]; ov.setAttribute('aria-pressed', st.vsov[i] ? 'true' : 'false'); };
              c.card.appendChild(ov);
            }
            if (ov) { ov.hidden = !on; ov.setAttribute('aria-pressed', st.vsov[i] ? 'true' : 'false'); }
            if (!on) st.vsov[i] = false;
          }
          c.card.classList.toggle('on', on); c.head.setAttribute('aria-pressed', on ? 'true' : 'false'); if (c.flag) c.flag.hidden = !on;
        });
        var main = mlist.filter(function (m) { return !m.supporting; }).map(mk);
        selBtn.textContent = main.every(function (k) { return arr.indexOf(k) !== -1; }) ? 'Clear all' : 'Select all';
        lpCards.forEach(function (q) { var api = sectionApi['product:landing-page'], uid = st.vlp[i], md = uid && api && state.formats.indexOf('Product') !== -1 ? api.mediaBySrc(uid) : null, on = !!(md && md.indexOf(q.media) !== -1); q.card.classList.toggle('on', on); q.head.setAttribute('aria-pressed', on ? 'true' : 'false'); q.sub.textContent = on ? 'Part of the landing page version in Product. Edit it there, or untick this to remove it.' : 'Adds a ' + q.label + ' to the landing page version in Product'; });
        if (dcard) { var don = !!st.vdup[i]; dcard.classList.toggle('on', don); dhead.setAttribute('aria-pressed', don ? 'true' : 'false'); dsub.textContent = don ? 'Added to Static · ' + sec.name + '. Edit it there, or untick this to remove it.' : 'Copies this version into a static version'; }
      }
      selBtn.onclick = function () {
        var main = mlist.filter(function (m) { return !m.supporting; }).map(mk);
        var all = main.every(function (k) { return arr.indexOf(k) !== -1; });
        arr.length = 0; if (!all) main.forEach(function (k) { arr.push(k); });
        sync(); paint(); notifySrc();
      };
      sync(); host.appendChild(d); return d;
    }
    renderDetails();
    if (isCopy) { $('copySections').appendChild(root); paint(); return; }
    $(kind === 'motion' ? 'motionSections' : kind === 'product' ? 'productSections' : 'sections').appendChild(root);
    paint();
  }

  // Resources: Presentation, Brand Guidelines, Brand Book and Toolkits, all in Google Slides or HTML. Pages replace versions and variations, a link points at the built resource, and a page takes 30m.
  function pgMins() { return CFG.sla.pageMins; }
  function buildResource(sec) {
    var st = state.resources[sec.id] = { p: 0, media: [], link: '' };
    var root = document.createElement('div'); root.className = 'acc glass-inset';
    root.innerHTML =
      '<button type="button" class="acc-head" aria-expanded="false"><span><h2></h2><span class="s"></span></span><span class="chev" aria-hidden="true">▾</span></button>' +
      '<div class="acc-body" hidden>' +
        '<section class="sub"><h3>Pages and link</h3><div class="steps2">' +
          '<div class="step"><span class="label">Pages</span><div class="nstep"><button type="button" class="btn btn-ghost btn-sm" aria-label="Fewer pages">−</button><input class="field" type="number" min="0" max="100" value="0" inputmode="numeric" aria-label="Number of pages"><button type="button" class="btn btn-ghost btn-sm" aria-label="More pages">+</button></div></div>' +
        '</div>' +
        '<div class="explainer"><p><b>Page</b> is one slide or one screen of the resource.</p><p class="hint slan" style="margin:var(--s2) 0 0"></p></div>' +
        '<div class="dbox" style="margin-top:var(--s4)"><label class="label">Link to the resource</label><input class="field plink2" type="url" maxlength="500" placeholder="https://"><p class="hint" style="margin:var(--s2) 0 0">Share it with the information you have already built in it.</p></div>' +
        '</section>' +
        '<section class="sub"><h3>Media types<span class="pick">Choose one or more</span></h3><div class="mtypes"></div></section>' +
      '</div>';
    root.querySelector('h2').textContent = sec.name;
    root.querySelector('.slan').textContent = 'We estimate ' + fmtMins(pgMins()) + ' for each page.';
    var head = root.querySelector('.acc-head'), body = root.querySelector('.acc-body'), sum = root.querySelector('.s');
    head.onclick = function () { var open = head.getAttribute('aria-expanded') !== 'true'; head.setAttribute('aria-expanded', open ? 'true' : 'false'); body.hidden = !open; };
    var inp = root.querySelector('.nstep input'), bs = root.querySelectorAll('.nstep button');
    function setPages(n) { st.p = Math.max(0, Math.min(100, Math.round(Number(n)) || 0)); inp.value = st.p; paint(); }
    bs[0].onclick = function () { setPages(st.p - 1); };
    bs[1].onclick = function () { setPages(st.p + 1); };
    inp.addEventListener('change', function () { setPages(inp.value); });
    root.querySelector('.plink2').addEventListener('input', function (e) { st.link = e.target.value; });
    st.linkEl = root.querySelector('.plink2').parentNode;
    function paint() {
      var rows = sec.media.filter(function (m) { return st.media.indexOf(mk(m)) !== -1; });
      sum.textContent = plural(st.p, 'page') + (rows.length ? ' · ' + rows.map(ml).join(', ') : ' · choose a media type') + (st.p && rows.length ? ' · ' + fmtMins(st.p * pgMins()) : '');
      renderReceipt();
    }
    var box = root.querySelector('.mtypes'), rcards = [];
    sec.media.forEach(function (m) {
      var card = document.createElement('div'); card.className = 'mt';
      card.innerHTML = '<button type="button" class="mt-head" aria-pressed="false"><span class="box">✓</span><span><b></b><span class="s"></span></span></button>';
      card.querySelector('b').textContent = m.name; card.querySelector('.s').textContent = m.spec;
      var mh = card.querySelector('.mt-head');
      mh.onclick = function () {
        var i = st.media.indexOf(mk(m)), on = i === -1;
        if (on) st.media.push(mk(m)); else st.media.splice(i, 1);
        card.classList.toggle('on', on); mh.setAttribute('aria-pressed', on ? 'true' : 'false'); paint();
      };
      box.appendChild(card); rcards.push({ card: card, head: mh, name: mk(m) });
    });
    sectionSync.push(function () {
      inp.value = st.p; root.querySelector('.plink2').value = st.link || '';
      rcards.forEach(function (c) { var on = st.media.indexOf(c.name) !== -1; c.card.classList.toggle('on', on); c.head.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      paint();
    });
    $('resourceSections').appendChild(root);
    paint();
  }


// Client part 4 of 5. Deadline: dates, capacity, current jobs, the receipt, and the payload sent to the server.
// These parts are pasted into one function by Index.html, in this order, so they share variables.
  function addDays(s, n) { var d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function isWeekend(s) { var g = new Date(s + 'T00:00:00Z').getUTCDay(); return g === 0 || g === 6; }
  function onWorking(s) { var x = s; while (isWeekend(x)) x = addDays(x, 1); return x; }
  function startDay() { return onWorking(CFG.capacity.nextStart); }
  function nextWorking(s) { var x = addDays(s, 1); while (isWeekend(x)) x = addDays(x, 1); return x; }
  // Earliest finish: work starts on the next available start date and runs for the working days needed.
  function earliestFinish(mins) {
    var days = Math.max(1, Math.ceil(mins / 60 / CFG.sla.hoursPerDay)), x = startDay();
    for (var i = 1; i < days; i++) x = nextWorking(x);
    return x;
  }
  function fmtDay(s) { return new Date(s + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); }
  function intensityOf(mins) { return mins <= CFG.sla.lowMaxMins ? 'Small' : mins <= CFG.sla.mediumMaxMins ? 'Medium' : 'Large'; }

  function renderPredict() {
    renderCapacity();
    var mins = state.totalMins || 0;
    $('pDate').textContent = fmtDay(startDay());
    if (!mins) {
      $('pBadge').hidden = true; $('pWarn').hidden = true; $('pMins').textContent = '—'; $('pFin').textContent = '—';
      $('pNote').textContent = 'Add versions in Production and we will work out the production time and the earliest delivery.';
      renderTight(); return;
    }
    var date = earliestFinish(mins), lvl = intensityOf(mins);
    var b = $('pBadge'); b.hidden = false; b.textContent = 'Project Size: ' + lvl;
    b.className = 'pill ' + (lvl === 'Small' ? 'pill-good' : lvl === 'Medium' ? 'pill-neutral' : 'pill-bad');
    $('pMins').textContent = fmtMins(mins); $('pFin').textContent = fmtDay(date);
    $('pNote').textContent = 'Worked out on a 37.5-hour week, from the start date above.';
    var w = $('pWarn');
    if (lvl === 'Large') { w.hidden = false; w.textContent = 'This is a large brief. Please set a realistic go live date.'; } else { w.hidden = true; }
    renderTight();
  }
  $('deadline').addEventListener('input', renderPredict);

  // A go live date on or before the earliest finish is too tight. The requester can still send it if the job is urgent.
  function tooTight() {
    var mins = state.totalMins || 0, d = $('deadline').value;
    return !!(mins && d && d <= earliestFinish(mins));
  }
  function renderTight() {
    var t = tooTight();
    $('tightWrap').hidden = !t;
    if (!t) { state.tightUrgent = ''; Array.prototype.forEach.call($('tightUrgent').children, function (c) { c.setAttribute('aria-pressed', 'false'); }); return; }
    $('tightHint').hidden = state.tightUrgent !== 'No';
    $('tightHint').textContent = 'Choose a later go live date, or tell us it is urgent.';
  }

  // Capacity: the hub's current estimated team capacity.
  function renderQueue() {
    var q = CFG.queue || { pending: [], assigned: [], pendingCount: 0, assignedCount: 0, pendingHours: 0, assignedHours: 0 };
    $('teamSum').textContent = '· ' + (q.pendingCount || 0) + ' pending, ' + (q.assignedCount || 0) + ' in progress';
    $('qSample').hidden = !q.sample;
    function col(host, title, sub, rows, count, hours, assigned) {
      host.innerHTML = '';
      var hd = document.createElement('div'); hd.className = 'q-h';
      var b = document.createElement('b'); b.textContent = title + ' (' + count + ')'; hd.appendChild(b);
      var n = document.createElement('span'); n.className = 'num'; n.textContent = fmtMins(Math.round(hours * 60)); hd.appendChild(n);
      host.appendChild(hd);
      var s = document.createElement('p'); s.className = 'q-sub'; s.textContent = sub; host.appendChild(s);
      if (!rows.length) { var e = document.createElement('p'); e.className = 'q-empty'; e.textContent = assigned ? 'Nothing assigned right now.' : 'Nothing waiting right now.'; host.appendChild(e); return; }
      var list = document.createElement('div'); list.className = 'q-list';
      rows.forEach(function (r) {
        var d = document.createElement('div'); d.className = 'qrow';
        var a = document.createElement('span'); a.className = 'qno'; a.textContent = r.no; d.appendChild(a);
        var t = document.createElement('span'); t.className = 'qt'; t.textContent = r.title; t.title = r.title; d.appendChild(t);
        var h = document.createElement('span'); h.className = 'qh'; h.textContent = fmtMins(Math.round((r.hours || 0) * 60)); d.appendChild(h);
        var m = document.createElement('span'); m.className = 'qm';
        m.textContent = [r.brands, r.market, r.goLive ? 'live ' + fmtDay(r.goLive) : '', assigned ? (r.who ? 'with ' + r.who : '') : (r.priority && r.priority !== 'Medium' ? r.priority + ' priority' : '')].filter(Boolean).join(' · ');
        d.appendChild(m); list.appendChild(d);
      });
      host.appendChild(list);
    }
    col($('qPending'), 'Pending', 'Waiting for a designer, in priority order.', q.pending || [], q.pendingCount || 0, q.pendingHours || 0, false);
    col($('qAssigned'), 'Assigned', 'With a designer or in progress, by go live date.', q.assigned || [], q.assignedCount || 0, q.assignedHours || 0, true);
  }
  // Share of the estimated hours by brand, for pending and in progress briefs. A brief with several brands splits its hours evenly.
  var BRAND_COLS = ['#0086ff', '#f42ca4', '#66b6e8', '#f880c4', '#eaeaea', '#99ceee', '#faaad6', '#b1b4b6', '#339ef2', '#8b8f92'];
  function brandSplit(rows) {
    var m = {}, tot = 0;
    rows.forEach(function (r) {
      var bs = String(r.brands || '').split(/,\s*/).filter(Boolean); if (!bs.length) bs = ['Other'];
      var h = (r.hours || 0) > 0 ? r.hours : 1; // a brief with no estimate still counts as one unit
      bs.forEach(function (b) { m[b] = (m[b] || 0) + h / bs.length; tot += h / bs.length; });
    });
    return Object.keys(m).map(function (b) { return { brand: b, hours: Math.round(m[b] * 10) / 10, pct: tot ? Math.round(m[b] / tot * 100) : 0 }; }).sort(function (a, b) { return b.hours - a.hours; });
  }
  function renderSplit() {
    var q = CFG.queue || {}, sp = q.split || {};
    var P = sp.pending || brandSplit(q.pending || []), A = sp.assigned || brandSplit(q.assigned || []);
    var order = []; P.concat(A).forEach(function (x) { if (order.indexOf(x.brand) === -1) order.push(x.brand); });
    var col = function (b) { return BRAND_COLS[order.indexOf(b) % BRAND_COLS.length]; };
    var host = $('split'); host.innerHTML = '';
    function row(title, list, count) {
      var d = document.createElement('div'); d.className = 'split-row';
      var h = document.createElement('div'); h.className = 'split-h'; var b = document.createElement('b'); b.textContent = title + ' (' + count + ')'; h.appendChild(b); d.appendChild(h);
      if (!list.length) { var e = document.createElement('p'); e.className = 'q-empty'; e.textContent = 'Nothing here right now.'; d.appendChild(e); host.appendChild(d); return; }
      var bar = document.createElement('div'); bar.className = 'split-bar'; bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', title + ' by brand: ' + list.map(function (x) { return x.brand + ' ' + x.pct + '%'; }).join(', '));
      list.forEach(function (x) { var s = document.createElement('span'); s.style.flexGrow = x.hours; s.style.background = col(x.brand); s.title = x.brand + ' ' + x.pct + '%'; bar.appendChild(s); });
      d.appendChild(bar);
      var key = document.createElement('div'); key.className = 'split-key';
      list.forEach(function (x) { var s = document.createElement('span'); s.innerHTML = '<i></i><b></b><em></em>'; s.querySelector('i').style.background = col(x.brand); s.querySelector('b').textContent = x.brand; s.querySelector('em').textContent = x.pct + '%'; key.appendChild(s); });
      d.appendChild(key); host.appendChild(d);
    }
    row('Pending', P, q.pendingCount || 0); row('In progress', A, q.assignedCount || 0);
  }
  function syncPriority() { $('priorityWhy').hidden = state.priority !== 'High'; }
  function renderCapacity() {
    var c = CFG.capacity; if (!c) { $('cap').hidden = true; return; }
    var pct = c.percent;
    var zone = pct > 90 ? ['Over capacity', 'pill-bad', '#f42ca4'] : pct >= 80 ? ['Stretching', 'pill-neutral', '#ff9f1c'] : ['Capacity available', 'pill-good', '#2ae864'];
    var left = Math.min(pct, 100);
    $('capPct').textContent = pct + '%'; $('capPct').style.left = left + '%';
    $('capPin').style.left = left + '%'; $('capPin').style.setProperty('--cap-c', zone[2]);
    $('capPill').textContent = zone[0]; $('capPill').className = 'pill ' + zone[1];
  }

  function renderReceipt() {
    var used = [];
    if (state.formats.indexOf('Motion') !== -1) CFG.options.motionSections.forEach(function (s) { var x = state.motion[s.id]; if (x && x.media.length && x.v > 0) used.push({ s: s, x: x, kind: 'motion' }); });
    if (state.formats.indexOf('Static') !== -1) CFG.options.staticSections.forEach(function (s) { var x = state.sections[s.id]; if (x && x.media.length && x.v > 0) used.push({ s: s, x: x, kind: 'static' }); });
    if (state.formats.indexOf('Product') !== -1) CFG.options.productSections.forEach(function (s) { var x = state.product[s.id]; if (x && x.media.length && x.v > 0) used.push({ s: s, x: x, kind: 'product' }); });
    if (state.formats.indexOf('Content/Copy') !== -1) CFG.options.copySections.forEach(function (s) { var x = state.copy[s.id]; if (x && x.v > 0) used.push({ s: s, x: x, kind: 'copy' }); });
    if (state.formats.indexOf('Resources') !== -1) CFG.options.resourceSections.forEach(function (s) { var x = state.resources[s.id]; if (x && x.media.length && x.p > 0) used.push({ s: s, x: x, kind: 'resource' }); });
    $('receipt').hidden = !used.length;
    var t = $('receiptTable'); t.innerHTML = '';
    state.totalMins = 0; state.totalAssets = 0; state.breakdown = [];
    if (!used.length) { renderPredict(); return; }
    var R = CFG.sla, assets = 0, total = 0;
    function cell(tr, txt, cls) { var td = document.createElement('td'); td.textContent = txt; if (cls) td.className = cls; tr.appendChild(td); return td; }
    function line(title, sub, count, time, ast) {
      var tr = document.createElement('tr');
      var a = document.createElement('td'), b = document.createElement('b'); b.textContent = title; a.appendChild(b);
      var sp = document.createElement('span'); sp.textContent = sub; a.appendChild(sp); tr.appendChild(a);
      assets += (ast || 0); cell(tr, count); cell(tr, ast ? ast : '\u2014', ast ? 'ast' : 'ast none'); cell(tr, time); t.appendChild(tr);
    }
    var hd = document.createElement('tr');
    ['Item', 'Count', 'Assets', 'Time'].forEach(function (x) { var th = document.createElement('th'); th.textContent = x; hd.appendChild(th); });
    t.appendChild(hd);
    used.forEach(function (u) {
      if (u.kind === 'resource') {
        var pg = u.x.p, pm = pg * pgMins();
        total += pm; state.breakdown.push(['Resources · ' + u.s.name, pm, pg]);
        var pgr = document.createElement('tr'); pgr.className = 'grp'; var pgc = cell(pgr, 'Resources · ' + u.s.name); pgc.colSpan = 4; t.appendChild(pgr);
        line('Pages', fmtMins(pgMins()) + ' each', pg, fmtMins(pm), pg);
        line('Media types', u.s.media.filter(function (m) { return u.x.media.indexOf(mk(m)) !== -1; }).map(ml).join(', ') + ', no extra time', u.x.media.length, '—');
        return;
      }
      var s = u.s, x = u.x, cc = calc(x, u.kind), k = u.kind === 'copy' ? 0 : mediaUnits(x), sp = 0, mins = secMins(x, k, u.kind, sp, s);
      // Versions, hooks and images multiply: assets are worked out once, on their own row. Copy and flat-rate sections just add up.
      var MULT = !(u.kind === 'copy' || s.flatMins), A = function (n) { return MULT ? 0 : n; };
      total += mins; state.breakdown.push([(kindName(u.kind) + ' · ') + s.name, mins, s.mediaOnly ? mediaOnlyAssets(s, x) : secAssets(x, u.kind, s)]);
      var g = document.createElement('tr'); g.className = 'grp'; var gc = cell(g, (kindName(u.kind) + ' · ') + s.name); gc.colSpan = 4; t.appendChild(g);
      // Landing pages list media types only: each has its own time and there is no version time.
      if (s.mediaOnly) {
        if (s.logoMins) {
          // Every logo at every size. One row for the lists, one line of working so the total adds up.
          var lg = 0, lc = 0, ls = 0;
          for (var vi3 = 0; vi3 < x.v; vi3++) { var ln = parseInt(x.vlogos[vi3], 10) || 0, sn = dimList(x, vi3).length; lg += ln; ls += sn; lc += ln * sn; }
          if (lc) line('Merchant logos', lg + ' logo' + (lg === 1 ? '' : 's') + ' at ' + ls + ' size' + (ls === 1 ? '' : 's') + ' in all, ' + fmtMins(s.logoMins) + ' each', lc, fmtMins(lc * s.logoMins), lc);
        } else s.media.forEach(function (m) {
          var cnt = 0, qty = 0;
          for (var vi2 = 0; vi2 < x.v; vi2++) if ((x.vmed[vi2] || []).indexOf(mk(m)) !== -1) { cnt++; qty += qtyOf(x, vi2, mk(m)); }
          if (!cnt) return;
          if (m.qty) line(ml(m), qty + ' ' + (qty === 1 ? m.qty.one : m.qty.many) + ', ' + fmtMins(m.unitMins) + ' each', qty, fmtMins(qty * m.unitMins), qty);
          else line(ml(m), fmtMins(m.mins) + ' each' + (m.assetsPer > 1 ? ', ' + m.assetsPer + ' assets' : ''), cnt, fmtMins(cnt * m.mins), cnt * (m.assetsPer || 1));
        });
        return;
      }
      // Types with their own version time (Brand, B-Roll Batch) get their own row, so the rows add up to the total.
      var tm = (CFG.sla.typeVersionMins || {}), tc = {}, baseN = 0;
      for (var vi = 0; vi < x.v; vi++) { var tn = u.kind === 'motion' && !s.noType ? ((x.vty && x.vty[vi]) || [])[0] : ''; if (tn && tm[tn] !== undefined) tc[tn] = (tc[tn] || 0) + 1; else baseN++; }
      if (baseN || !Object.keys(tc).length) line('Versions', fmtMins(vMins(u.kind)) + ' each', baseN, fmtMins(baseN * vMins(u.kind)), (u.kind === 'copy' || s.flatMins) ? baseN : 0);
      Object.keys(tc).forEach(function (tn) {
        var tt = tn === 'B-Roll (Batch)' ? 'B-Roll Batches' : tn + ' versions';
        line(tt, fmtMins(tm[tn]) + (tn === 'B-Roll (Batch)' ? ' each, flat' : ' each, replaces the standard version time'), tc[tn], fmtMins(tc[tn] * tm[tn]));
      });
      if (cc.clips) line('B-Roll clips', 'Each clip is an asset, no extra time', cc.clips, '—', cc.clips);
      if (cc.personas) line('Extra personas', 'Counted like a version, ' + fmtMins(vMins(u.kind)) + ' each', cc.personas, fmtMins(cc.personas * vMins(u.kind)), A(cc.personas));
      if (cc.styles) line('Extra video elements', 'Beyond the first, ' + fmtMins(wMins(u.kind)) + ' each', cc.styles, fmtMins(cc.styles * wMins(u.kind)), cc.styles);
      if (!s.noHook && (cc.hooks || u.kind === 'copy')) line(u.kind === 'copy' ? 'Added copy variations' : (u.kind === 'motion' ? 'Added on screen text hook variations' : 'Added copy/hook variations'), 'Beyond the base, ' + fmtMins(hMins(u.kind)) + ' each', cc.hooks, fmtMins(cc.hooks * hMins(u.kind)), A(cc.hooks));
      if (cc.cw) line('Copywriter', 'Improve or rewrite ' + (u.kind === 'motion' ? 'on screen text hooks' : 'copy/hooks') + ', ' + fmtMins(CFG.sla.copywriterMins || 5) + ' a hook', cc.cw, fmtMins(cc.cw * (CFG.sla.copywriterMins || 5)));
      if (u.kind === 'copy') return;
      if (!s.noVisual && cc.images) line('Added visual/image variations', 'Each one is added, ' + fmtMins(wMins(u.kind)) + ' each', cc.images, fmtMins(cc.images * wMins(u.kind)), A(cc.images));
      var names = s.media.filter(function (m) { return x.media.indexOf(mk(m)) !== -1 && !(cc.appl && m.name === 'AppLovin'); }).map(ml).join(', ');
      if (k - cc.appl > 0 || !cc.appl) line('Media types', names + ', ' + fmtMins(mMins(u.kind)) + ' each', k - cc.appl, fmtMins((k - cc.appl) * mMins(u.kind)), s.flatMins ? 0 : A(cc.am - cc.amAppl));
      if (cc.appl) line('AppLovin', 'Timed on its own, ' + fmtMins(perUnit('AppLovin')) + ' each', cc.appl, fmtMins(cc.appl * perUnit('AppLovin')), s.flatMins ? 0 : A(cc.amAppl));
      if (MULT && cc.mult) {
        var wk = cc.work.map(function (w) { return (cc.work.length > 1 ? 'Version ' + (w.i + 1) + ': ' : '') + w.mN + (w.mN === 1 ? ' media type' : ' media types') + (w.hF > 1 ? ' \u00d7 ' + w.hF + ' hooks' : '') + (w.iF > 1 ? ' \u00d7 ' + w.iF + ' images' : '') + (w.pF > 1 ? ' \u00d7 ' + w.pF + ' personas' : '') + (w.total !== w.mN ? ' = ' + w.total : ''); });
        line('Assets', wk.join(', '), '', '\u2014', cc.mult);
      }
    });
    // A new character is designed for the version that asks for it.
    var ncn = newCharCount();
    if (ncn) {
      var cg = document.createElement('tr'); cg.className = 'grp'; var cgc = cell(cg, 'Character'); cgc.colSpan = 4; t.appendChild(cg);
      var cm = CFG.sla.newCharacterMins || 30;
      line('New character' + (ncn > 1 ? 's' : ''), (ncn > 1 ? 'Each adds ' : 'Added once for the version, not repeated for each brand, ') + fmtMins(cm), ncn, fmtMins(cm * ncn));
      total += cm * ncn; state.breakdown.push(['New character' + (ncn > 1 ? 's' : ''), cm * ncn, null]);
    }
    var tot = document.createElement('tr'); tot.className = 'total';
    cell(tot, 'Overall total'); cell(tot, ''); cell(tot, plural(assets, 'asset'), 'ast'); cell(tot, fmtMins(total)); t.appendChild(tot);
    $('estNote').textContent = 'Estimated production time: ' + fmtMins(total) + '. Delivery dates are confirmed when the brief is assigned.';
    state.totalMins = total; state.totalAssets = assets;
    renderPredict();
  }
  CFG.options.staticSections.forEach(function (s) { buildSection(s, 'static'); });
  CFG.options.motionSections.forEach(function (s) { buildSection(s, 'motion'); });
  CFG.options.productSections.forEach(function (s) { buildSection(s, 'product'); });
  CFG.options.copySections.forEach(function (s) { buildSection(s, 'copy'); });
  CFG.options.resourceSections.forEach(buildResource);

  renderCapacity();
  chips('tightUrgent', ['Yes', 'No'], 'tightUrgent', false, renderPredict);
  chips('priority', CFG.options.priorities || ['High', 'Medium', 'Low'], 'priority', false, syncPriority);
  $('teamToggle').onclick = function () { var open = this.getAttribute('aria-expanded') !== 'true'; this.setAttribute('aria-expanded', open ? 'true' : 'false'); $('teamBody').hidden = !open; };
  renderQueue(); renderSplit(); syncPriority();
  chips('teamReqs', CFG.options.teamReqs, 'teamReqs', true);
  chips('requirements', CFG.options.requirements, 'requirements', true, layout);
  $('title').addEventListener('input', refreshTitle);
  $('deadline').min = CFG.today;
  // The go live date starts a week ahead of today. The person can change it.
  if (!$('deadline').value) { $('deadline').value = addDays(CFG.today, 7); $('deadline').dispatchEvent(new Event('input', { bubbles: true })); }

  function rng(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  // Optional reference images for the whole brief (Additional step). Up to 5, shrunk in the browser before sending.
  state.extraImages = [];
  (function () {
    var host = $('extraImgF'); if (!host) return;
    var EX_MAX = 5;
    host.innerHTML = '<span class="label">Reference images (optional)<span class="pick">Up to ' + EX_MAX + '</span></span>';
    var row = document.createElement('div'); row.className = 'refimg';
    var inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true; inp.accept = 'image/png,image/jpeg,image/webp,image/gif';
    var thumbs = document.createElement('span'); thumbs.className = 'refthumbs';
    var pick = document.createElement('button'); pick.type = 'button'; pick.className = 'btn btn-ghost btn-sm';
    var nm = document.createElement('span'); nm.className = 'nm'; nm.style.maxWidth = 'none'; nm.style.whiteSpace = 'normal';
    function show() {
      var ims = state.extraImages; thumbs.innerHTML = '';
      ims.forEach(function (im, k) {
        var w = document.createElement('span'); w.className = 'refthumb';
        var t = document.createElement('img'); t.alt = im.name; t.src = im.preview; w.appendChild(t);
        var x = document.createElement('button'); x.type = 'button'; x.className = 'refx'; x.setAttribute('aria-label', 'Remove ' + im.name); x.textContent = '\u00d7';
        x.onclick = function () { ims.splice(k, 1); nm.textContent = ''; show(); queueProgress(); };
        w.appendChild(x); thumbs.appendChild(w);
      });
      pick.hidden = ims.length >= EX_MAX; pick.textContent = ims.length ? 'Add another' : 'Upload images';
      if (ims.length >= EX_MAX && !nm.textContent) nm.textContent = 'That is the most for one brief.';
    }
    function addFile(f, done) {
      if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) { nm.textContent = 'Use a PNG, JPG, WebP or GIF.'; return done(); }
      if (f.size > 12 * 1024 * 1024) { nm.textContent = 'That image is too large. Use one under 12 MB.'; return done(); }
      var rd = new FileReader();
      rd.onload = function () {
        var img = new Image();
        img.onload = function () {
          var sc = Math.min(1, 1600 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
          cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
          var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
          var url = cv.toDataURL('image/jpeg', 0.85);
          if (state.extraImages.length < EX_MAX) state.extraImages.push({ name: f.name.replace(/\.[^.]+$/, '') + '.jpg', type: 'image/jpeg', data: url.split(',')[1], preview: url });
          done();
        };
        img.onerror = function () { nm.textContent = 'We could not read that image.'; done(); };
        img.src = rd.result;
      };
      rd.readAsDataURL(f);
    }
    pick.onclick = function () { nm.textContent = ''; inp.click(); };
    inp.onchange = function () {
      var files = Array.prototype.slice.call(inp.files || []); inp.value = '';
      var room = EX_MAX - state.extraImages.length; if (files.length > room) { nm.textContent = 'Only the first ' + room + ' were added. The limit is ' + EX_MAX + '.'; files = files.slice(0, room); }
      (function next() { var f = files.shift(); if (!f) { show(); queueProgress(); return; } addFile(f, next); })();
    };
    row.appendChild(thumbs); row.appendChild(pick); row.appendChild(nm); row.appendChild(inp); host.appendChild(row); show();
  })();
  // A copy of the form as it stands, kept with the job so the brief can be opened again for editing. Pictures are left out
  // (they are already on the Trello card); everything typed or chosen is kept.
  function editSnapshot() {
    var skip = { ui: 1, els: 1, card: 1, linkEl: 1, data: 1, preview: 1 };
    var st = JSON.stringify(state, function (k, v) {
      if (skip[k]) return undefined;
      if (k === 'vi' && Array.isArray(v)) return v.map(function () { return []; });
      if (k === 'image') return null;
      if (k === 'extraImages') return [];
      return v;
    });
    return JSON.stringify({ t: Date.now(), email: CFG.email, cur: 1, maxReached: 6, state: st, fields: qbFields() });
  }
  function payload() {
    var g = function (id) { return $(id).value; };
    return {
      level: CFG.levels[0].id, team: state.team, teamDetected: CFG.department || '',
      brands: state.brands, regions: state.regions, title: g('title'), tightUrgent: tooTight() ? state.tightUrgent : '', priority: state.priority, priorityReason: state.priority === 'High' ? g('priorityReason') : '', deadline: g('deadline'),
      creativeIs: state.creativeIs, existingLinks: g('existingLinks'), compliance: state.compliance === 'Yes', audience: { kind: isPM() ? '' : state.audKind, segment: isPM() ? '' : audSegCode(), awareness: state.awareness, awarenessUnknown: state.awarenessNone, targetAudience: g('targetAudience') },
      formats: state.formats, teamReqs: usesReq() ? state.teamReqs : [], requirements: state.requirements,
      static: state.formats.indexOf('Static') === -1 ? {} : (function () { var o = {}; Object.keys(state.sections).forEach(function (id) { var x = state.sections[id]; o[id] = { versions: x.v, media: x.media, versionMedia: rng(x.v).map(function (i) { return (x.vmed && x.vmed[i]) || []; }), versionOverlay: rng(x.v).map(function (i) { return !!(x.vsov && x.vsov[i]); }), versionText: x.vt.slice(0, x.v), versionTone: x.vn.slice(0, x.v), versionDupOf: rng(x.v).map(function (i) { var u = x.vsrc && x.vsrc[i]; return u && dupOf(u) ? 'motion ' + dupOf(u).no() : ''; }), versionIntent: x.vit.slice(0, x.v), versionCopywriter: rng(x.v).map(function (i) { return !!x.vcw[i]; }), versionAwareness: x.va.slice(0, x.v), versionUrl: x.vu.slice(0, x.v), versionPersona: x.vp.slice(0, x.v).map(srvPersonaIds), versionCharacters: rng(x.v).map(function (i) { return (x.vch[i] || []).map(function (ch) { return ch.kind === 'new' ? { kind: 'new', desc: ch.desc || '', image: ch.image ? { name: ch.image.name, type: ch.image.type, data: ch.image.data } : null } : { kind: 'lib', id: ch.id || '' }; }); }), versionBrand: rng(x.v).map(function (i) { return x.vb[i] || ''; }), versionMarket: rng(x.v).map(function (i) { return x.vm[i] || ''; }), versionImage: x.vi.slice(0, x.v).map(function (ims) { return (ims || []).map(function (im) { return { name: im.name, type: im.type, data: im.data }; }); }), copyText: x.ct.slice(0, x.v), imageText: x.mt.slice(0, x.v) }; }); return o; })(),
      product: state.formats.indexOf('Product') === -1 ? {} : (function () { var o = {}; Object.keys(state.product).forEach(function (id) { var x = state.product[id]; o[id] = { versions: x.v, versionType: x.vty.slice(0, x.v), versionDims: rng(x.v).map(function (i) { return dimList(x, i); }), versionLogos: rng(x.v).map(function (i) { return parseInt(x.vlogos && x.vlogos[i], 10) || 0; }), versionQty: rng(x.v).map(function (i) { return (x.vqty && x.vqty[i]) || {}; }), media: x.media, versionMedia: rng(x.v).map(function (i) { return (x.vmed && x.vmed[i]) || []; }), versionOverlay: rng(x.v).map(function (i) { return !!(x.vsov && x.vsov[i]); }), versionText: x.vt.slice(0, x.v), versionTone: x.vn.slice(0, x.v), versionDupOf: rng(x.v).map(function (i) { var u = x.vsrc && x.vsrc[i], dp = u && dupOf(u); return dp && dp.lp ? 'attached ' + dp.from.toLowerCase() + ' ' + dp.no() : ''; }), versionIntent: x.vit.slice(0, x.v), versionCopywriter: rng(x.v).map(function (i) { return !!x.vcw[i]; }), versionAwareness: x.va.slice(0, x.v), versionUrl: x.vu.slice(0, x.v), versionPersona: x.vp.slice(0, x.v).map(srvPersonaIds), versionCharacters: rng(x.v).map(function (i) { return (x.vch[i] || []).map(function (ch) { return ch.kind === 'new' ? { kind: 'new', desc: ch.desc || '', image: ch.image ? { name: ch.image.name, type: ch.image.type, data: ch.image.data } : null } : { kind: 'lib', id: ch.id || '' }; }); }), versionBrand: rng(x.v).map(function (i) { return x.vb[i] || ''; }), versionMarket: rng(x.v).map(function (i) { return x.vm[i] || ''; }), versionImage: x.vi.slice(0, x.v).map(function (ims) { return (ims || []).map(function (im) { return { name: im.name, type: im.type, data: im.data }; }); }), copyText: x.ct.slice(0, x.v), imageText: x.mt.slice(0, x.v) }; }); return o; })(),
      motion: state.formats.indexOf('Motion') === -1 ? {} : (function () { var o = {}; Object.keys(state.motion).forEach(function (id) { var x = state.motion[id]; o[id] = { versions: x.v, media: x.media, versionMedia: rng(x.v).map(function (i) { return (x.vmed && x.vmed[i]) || []; }), versionOverlay: rng(x.v).map(function (i) { return !!(x.vsov && x.vsov[i]); }), trainingSections: x.vtn.slice(0, x.v), trainingScripts: x.vts.slice(0, x.v), versionText: x.vt.slice(0, x.v), versionTone: x.vn.slice(0, x.v), versionIntent: x.vit.slice(0, x.v), versionCopywriter: rng(x.v).map(function (i) { return !!x.vcw[i]; }), versionAwareness: x.va.slice(0, x.v), versionStyle: x.vs.slice(0, x.v), versionType: x.vty.slice(0, x.v), versionBatch: rng(x.v).map(function (i) { return typeDef(x, i).batch ? x.vbr[i] : null; }), versionStyleDetails: x.vsd.slice(0, x.v), versionUrl: x.vu.slice(0, x.v), versionPersona: x.vp.slice(0, x.v).map(srvPersonaIds), versionCharacters: rng(x.v).map(function (i) { return (x.vch[i] || []).map(function (ch) { return ch.kind === 'new' ? { kind: 'new', desc: ch.desc || '', image: ch.image ? { name: ch.image.name, type: ch.image.type, data: ch.image.data } : null } : { kind: 'lib', id: ch.id || '' }; }); }), versionBrand: rng(x.v).map(function (i) { return x.vb[i] || ''; }), versionMarket: rng(x.v).map(function (i) { return x.vm[i] || ''; }), versionImage: x.vi.slice(0, x.v).map(function (ims) { return (ims || []).map(function (im) { return { name: im.name, type: im.type, data: im.data }; }); }), copyText: x.ct.slice(0, x.v), imageText: x.mt.slice(0, x.v) }; }); return o; })(),
      copy: state.formats.indexOf('Content/Copy') === -1 ? {} : (function () { var o = {}; Object.keys(state.copy).forEach(function (id) { var x = state.copy[id]; o[id] = { versions: x.v, versionText: x.vt.slice(0, x.v), versionTone: x.vn.slice(0, x.v), versionIntent: x.vit.slice(0, x.v), versionCopywriter: rng(x.v).map(function (i) { return !!x.vcw[i]; }), versionAwareness: x.va.slice(0, x.v), versionPersona: x.vp.slice(0, x.v).map(srvPersonaIds), versionBrand: rng(x.v).map(function (i) { return x.vb[i] || ''; }), versionMarket: rng(x.v).map(function (i) { return x.vm[i] || ''; }), copyText: x.ct.slice(0, x.v) }; }); return o; })(),
      resources: state.formats.indexOf('Resources') === -1 ? {} : (function () { var o = {}; Object.keys(state.resources).forEach(function (id) { var x = state.resources[id]; o[id] = { pages: x.p, media: x.media, link: x.link }; }); return o; })(),
      persona: { needed: state.personaNeed === 'Yes', news: personaNewActive() ? state.newPersonas.map(function (n) { return { title: n.title, brand: n.brand, region: n.region, motivator: n.motivator, painPoints: n.painPoints, outcome: n.outcome, failedAlt: n.failedAlt, lifeStage: n.lifeStage }; }) : [], source: 'Persona Library', ids: state.personaNeed === 'Yes' ? state.personas : [] },
      requirementOther: g('requirementOther'), brief: g('brief'), links: g('links'), extraImages: (state.extraImages || []).map(function (im) { return { name: im.name, type: im.type, data: im.data }; }),
      weave: (function () { try { return window.weaveText ? weaveText() : ''; } catch (e) { return ''; } })(),
      snapshot: (function () { try { return editSnapshot(); } catch (e) { return ''; } })()
    };
  }

  function showErrors(list) {
    var e = $('errors'); e.hidden = false; e.innerHTML = 'Fix these and send again.<ul></ul>';
    list.forEach(function (m) { var li = document.createElement('li'); li.textContent = m; e.lastChild.appendChild(li); });
    e.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // Full-page sending screen so nobody presses Send twice or leaves while the brief is being saved.
  var sendTimer = 0;
  function sendingOverlay(on) {
    var o = document.getElementById('bfSending');
    if (!o) {
      o = document.createElement('div'); o.id = 'bfSending'; o.hidden = true; o.setAttribute('role', 'status'); o.setAttribute('aria-live', 'polite');
      o.innerHTML = '<div class="bfs-box"><div class="bfs-spin" aria-hidden="true"></div><h2>Sending your brief</h2><p class="bfs-msg">Saving it and setting up your card. Please keep this page open.</p></div>';
      document.body.appendChild(o);
    }
    clearTimeout(sendTimer);
    o.hidden = !on; document.body.classList.toggle('bfs-on', !!on);
    if (on) { o.querySelector('.bfs-msg').textContent = 'Saving it and setting up your card. Please keep this page open.'; sendTimer = setTimeout(function () { o.querySelector('.bfs-msg').textContent = 'Still working. Brief with lots of versions or images take a little longer.'; }, 12000); }
  }
  $('form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    $('errors').hidden = true;
    if (!allMode) {
      if (cur < 6) { nextStep(); return; }
      var bad = firstBad(5);
      if (bad) { goTo(bad.n, 'back'); showFieldErrors(bad.list); return; }
    }
    if (state.compliance !== 'Yes') { showErrors(['Confirm you have checked your brief meets compliance. Answer Yes before sending.']); return; }
    if (tooTight() && state.tightUrgent !== 'Yes') {
      showErrors([state.tightUrgent === 'No' ? 'That go live date is too tight (earliest delivery ' + fmtDay(earliestFinish(state.totalMins)) + '). Choose a later date, or tell us it is urgent.' : 'That go live date is too tight. Tell us whether this is urgent.']); return;
    }
    var run = window.BF_API;
    $('send').disabled = true; $('status').textContent = ''; sendingOverlay(true);
    function okH(res) {
      $('send').disabled = false; $('status').textContent = ''; sendingOverlay(false);
      if (!res || !res.ok) { showErrors((res && res.errors) || ['Something went wrong.']); return; }
      if (window.qbClear && !CFG.edit && !CFG.again) qbClear();
      if (res.updated) {
        var dl = document.querySelector('#doneView .label'); if (dl) dl.textContent = 'Brief updated';
        var dp = document.querySelector('#doneView p'); if (dp) dp.textContent = 'Your changes are on the Trello card' + (res.changed && res.changed.length ? ' (' + res.changed.join(', ') + ')' : '') + ' and the assigners have been told.';
        var da = $('another'); if (da) da.hidden = true;
        var sa = $('seeAll'); if (sa) { sa.textContent = 'Back to my briefs'; sa.setAttribute('href', 'briefs.html'); }
      }
      $('jobNo').textContent = res.jobNo;
      $('warns').textContent = (res.warnings || []).join(' ');
      $('formView').hidden = true; $('doneView').hidden = false; bfTop();
    }
    function failH(err) {
      $('send').disabled = false; $('status').textContent = ''; sendingOverlay(false);
      showErrors([(err && err.message) || 'Something went wrong. Try again.']);
    }
    // Opened as a plain file (the shared mock-up) there is no server, so show the done screen with a sample number.
    if (!run) { setTimeout(function () { okH({ ok: true, jobNo: 'JNT0001', warnings: ['Preview only: nothing was sent.'] }); }, 700); return; }
    if (CFG.edit) run('updateBrief', { job: CFG.edit.job, payload: payload() }).then(okH, failH);
    else run('submitBrief', { payload: payload() }).then(okH, failH);
  });

  Array.prototype.forEach.call(document.querySelectorAll('.fmt-head'), function (hd) {
    hd.addEventListener('click', function () {
      var open = hd.getAttribute('aria-expanded') !== 'true';
      hd.setAttribute('aria-expanded', open ? 'true' : 'false');
      hd.nextElementSibling.hidden = !open;
    });
  });



// Client part 5 of 5. Wizard: awareness, section nav, checks, highlighting, autofill, progress, preview.
// These parts are pasted into one function by Index.html, in this order, so they share variables.
  /* ================= sections ================= */
  var allMode = /#all/.test(location.hash) || !!window.__qAll;
  if (allMode) ROOT.classList.add('allsteps');
  var cur = 1, maxReached = 1;
  function igaming() { return state.brands.some(function (l) { return CFG.brandInfo[l] && CFG.brandInfo[l].segment === 'iGaming'; }); }
  function syncAwareState(box) {
    Array.prototype.forEach.call(box.querySelectorAll('.aw'), function (c) {
      var k = c.getAttribute('data-a');
      c.setAttribute('aria-pressed', (k === '__none' ? state.awarenessNone : k === '__all' ? (state.awareness.length === (CFG.options.awareness || []).length) : state.awareness.indexOf(k) !== -1) ? 'true' : 'false');
    });
  }
  function renderAwareness() {
    var box = $('awareness'); if (!box) return;
    var ig = igaming(), anyBad = false;
    box.innerHTML = '';
    var sp = document.createElement('div'); sp.className = 'awspine'; box.appendChild(sp);
        (CFG.options.awareness || []).forEach(function (a) {
      var bad = ig && (a.warn || []).indexOf('iGaming') !== -1; if (bad) anyBad = true;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'aw' + (bad ? ' bad' : '');
      var bx = document.createElement('span'); bx.className = 'awbox'; bx.textContent = '\u2713'; b.appendChild(bx); var bt = document.createElement('span'); bt.className = 'awtx'; b.appendChild(bt); b.setAttribute('aria-pressed', state.awareness.indexOf(a.name) !== -1 ? 'true' : 'false'); b.setAttribute('data-a', a.name);
      var t = document.createElement('b'); t.textContent = a.name; bt.appendChild(t);
      var d = document.createElement('span'); d.textContent = a.desc; bt.appendChild(d);
      if (a.job) { var j = document.createElement('strong'); j.textContent = a.job; bt.appendChild(j); }
      if (a.visual) { var v = document.createElement('em'); v.textContent = 'Suggested creative approach: ' + a.visual; bt.appendChild(v); }
      if (bad) { var w = document.createElement('i'); w.textContent = 'May not work for iGaming'; bt.appendChild(w); }
      if (a.tip) { b.classList.add('has-tip'); var tp = document.createElement('span'); tp.className = 'tip'; tp.tabIndex = 0; tp.setAttribute('role', 'note'); tp.setAttribute('aria-label', a.tip); tp.innerHTML = '<span class="tip-i" aria-hidden="true">i</span><span class="tipbox" role="tooltip"></span>'; tp.querySelector('.tipbox').textContent = a.tip; tp.addEventListener('click', function (e) { e.stopPropagation(); }); b.appendChild(tp); }
      b.onclick = function () {
        state.awarenessNone = false;
        var ix = state.awareness.indexOf(a.name);
        if (ix === -1) state.awareness.push(a.name); else state.awareness.splice(ix, 1);
        // keep the order of the list, not the order of the clicks
        state.awareness = (CFG.options.awareness || []).map(function (q) { return q.name; }).filter(function (n) { return state.awareness.indexOf(n) !== -1; });
        syncAwareState(box); syncTarget();
        refreshPersonaPickers();
      };
      sp.appendChild(b);
    });
        var ex = document.createElement('div'); ex.className = 'awextras'; box.appendChild(ex);
    var allNames = (CFG.options.awareness || []).map(function (q) { return q.name; });
    var ab = document.createElement('button'); ab.type = 'button'; ab.className = 'aw aw-all'; ab.setAttribute('data-a', '__all'); ab.title = 'Test every awareness level in different versions.';
    var abx = document.createElement('span'); abx.className = 'awbox'; abx.textContent = '\u2713'; ab.appendChild(abx); var abt = document.createElement('span'); abt.className = 'awtx'; ab.appendChild(abt);
    var at_ = document.createElement('b'); at_.textContent = 'All of the above'; abt.appendChild(at_);
    var ad_ = document.createElement('span'); ad_.textContent = 'Test every awareness level in different versions.'; abt.appendChild(ad_);
    ab.onclick = function () {
      state.awarenessNone = false;
      state.awareness = state.awareness.length === allNames.length ? [] : allNames.slice();
      syncAwareState(box); syncTarget(); refreshPersonaPickers();
    };
    ex.appendChild(ab);
    $('awareWarn').hidden = !anyBad; if (window.syncTarget) syncTarget();
  }
  window.renderAwareness = renderAwareness;
  renderAwareness(); if (window.applyAudience) applyAudience();
  // Land an element at the top of the screen, just under the hub header, step bar and "where you are" strip.
  function bfAnchor(el) {
    if (!el) return;
    var fb = document.querySelector('.formbar'), hb = $('hereBar');
    var off = (fb ? (parseFloat(getComputedStyle(fb).top) || 0) + fb.offsetHeight : 100) + (cur === 3 ? 56 : 0) + 16;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - off), behavior: 'smooth' });
  }
  // After a version is added or copied: bring its top into view.
  function bfAnchorNewVersion(host) { setTimeout(function () { var w = host.querySelectorAll('.vwrap'); bfAnchor(w[w.length - 1]); }, 80); }
  // Land on the top of the new step: its title sits just under the hub header and the sticky step bar.
  function bfStepTop(hd) {
    var fb = document.querySelector('.formbar'), el = hd || $('form');
    var off = fb ? (parseFloat(getComputedStyle(fb).top) || 0) + fb.offsetHeight + 24 : 100;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - off), behavior: 'smooth' });
  }
  function goTo(n, dir, quiet) {
    cur = n; if (n > maxReached) maxReached = n;
    Array.prototype.forEach.call(document.querySelectorAll('.pane'), function (p) {
      var on = +p.getAttribute('data-step') === n;
      p.classList.remove('cur', 'fwd', 'back');
      if (on) { p.classList.add('cur'); p.classList.add(dir === 'back' ? 'back' : 'fwd'); }
    });
    $('errors').hidden = true;
    $('back').hidden = n === 1; $('next').hidden = n === 6; $('send').hidden = n !== 6;
    if (n === 6) renderPreview($('reviewBody'));
    syncExistingNote(); updateProgress();
    if (!allMode && !quiet) { var hd = $('pt' + n); bfStepTop(hd); if (hd) hd.focus({ preventScroll: true }); }
  }
  function syncExistingNote() {
    var on = state.creativeIs === 'Existing', ref = $('existingRef'), v = ($('existingLinks').value || '').trim();
    $('existingNote').hidden = !on; if (!on) return;
    ref.innerHTML = '';
    if (!v) { ref.textContent = 'Not added yet'; return; }
    if (/^https?:\/\/\S+$/i.test(v)) { var a = document.createElement('a'); a.href = v; a.target = '_blank'; a.rel = 'noopener'; a.textContent = v; ref.appendChild(a); } else ref.textContent = v;
  }
  $('editExisting').onclick = function () { clearFieldErrors(); goTo(1, 'back'); };
  $('existingLinks').addEventListener('input', syncExistingNote);
  function newCharCount() {
    var n = 0;
    usedSections().forEach(function (u) { if (u.kind === 'resource') return; for (var i = 0; i < u.x.v; i++) (u.x.vch[i] || []).forEach(function (ch) { if (ch.kind === 'new') n++; }); });
    return n;
  }
  function usedSections() {
    var out = [];
    if (state.formats.indexOf('Motion') !== -1) CFG.options.motionSections.forEach(function (s) { var x = state.motion[s.id]; if (x && x.media.length && x.v > 0) out.push({ s: s, x: x, kind: 'motion' }); });
    if (state.formats.indexOf('Static') !== -1) CFG.options.staticSections.forEach(function (s) { var x = state.sections[s.id]; if (x && x.media.length && x.v > 0) out.push({ s: s, x: x, kind: 'static' }); });
    if (state.formats.indexOf('Product') !== -1) CFG.options.productSections.forEach(function (s) { var x = state.product[s.id]; if (x && x.media.length && x.v > 0) out.push({ s: s, x: x, kind: 'product' }); });
    if (state.formats.indexOf('Content/Copy') !== -1) CFG.options.copySections.forEach(function (s) { var x = state.copy[s.id]; if (x && x.v > 0) out.push({ s: s, x: x, kind: 'copy' }); });
    if (state.formats.indexOf('Resources') !== -1) CFG.options.resourceSections.forEach(function (s) { var x = state.resources[s.id]; if (x && x.media.length && x.p > 0) out.push({ s: s, x: x, kind: 'resource' }); });
    return out;
  }
  function parentF(id) { var e = $(id); while (e && !(e.classList && e.classList.contains('f'))) e = e.parentNode; return e; }
  function check(n) {
    var L = [], add = function (el, msg) { L.push({ el: typeof el === 'string' ? parentF(el) : el, msg: msg }); };
    var empty = function (id) { return !$(id).value.trim(); };
    if (n === 1) {
      if (!state.team) add('teams', 'Choose your department.');
      if (!state.brands.length) add('brandF', 'Choose at least one brand.');
      if (state.brands.length && !state.regions.length) add('regions', 'Choose at least one geo.');
      if (empty('title')) add('title', 'Add a project title.');
      if (!state.creativeIs) add('creativeIs', 'Say whether this is new or existing creative.');
      else if (state.creativeIs === 'Existing' && empty('existingLinks')) add('existingLinks', 'Add the URL or job number of the existing creative.');
      if (state.compliance !== 'Yes') add('compliance', 'Confirm you have checked your brief meets compliance. Answer Yes to continue.');
    } else if (n === 2) {
      if (!isPM()) {
        if (!state.audKind) add('audKindF', 'Say whether this is for people inside or outside Quantum.');
        else if (state.audKind === 'External' && !state.audSeg) add('audSegF', 'Say whether this is for the end consumer, for partners or corporate.');
      }
      if (isPM() && !state.personaNeed) add('personaNeed', 'Say whether you need a persona.');
      else if (isPM() && state.personaNeed === 'Yes' && !state.personas.length && !state.newPersonas.length) add('personaNeed', 'Pick a persona from the library, add a new persona to test, or answer No.');
      // No supersedes everything: new personas typed earlier are kept in case you switch back, but are ignored.
      (personaNewActive() ? state.newPersonas : []).forEach(function (n, k) {
        var nm = 'New Persona ' + (k + 1) + ': ';
        var blank = function (key) { return !String(n[key] || '').trim(); };
        if (blank('title')) add(n.els.title, nm + 'give it a title.');
        if (!n.brand) add(n.els.brand, nm + 'choose the brand it is for.');
        if (!n.region) add(n.els.region, nm + 'choose the geo it is for.');
        if (blank('motivator')) add(n.els.motivator, nm + 'say what motivates them.');
        if (blank('painPoints')) add(n.els.painPoints, nm + 'say what they are struggling with.');
        if (blank('outcome')) add(n.els.outcome, nm + 'say what outcome they want.');
        if (blank('failedAlt')) add(n.els.failedAlt, nm + 'say what they have already tried.');
        if (blank('lifeStage')) add(n.els.lifeStage, nm + 'say their life stage.');
        if (!n.done && !NP_FIELDS.some(function (f) { return blank(f[0]); })) add(n.card, nm + 'press Complete persona.');
      });
      if (isPM() && !state.awareKnow) add('awareKnow', 'Say whether you know the awareness level.');
      else if (isPM() && state.awareKnow === 'Yes' && !state.awareness.length) add('awarenessF', 'Choose at least one awareness level.');
      if (isPM() && state.awareKnow === 'No' && empty('targetAudience')) add('targetAudience', 'Say who the target audience is and your hypothesis about who they are.');
    } else if (n === 3) {
      if (!state.formats.length) { add('formats', 'Choose at least one media format.'); return L; }
      var hasWork = state.formats.some(function (f) { return f === 'Static' || f === 'Motion' || f === 'Product' || f === 'Resources' || f === 'Content/Copy'; });
      var used = usedSections();
      if (hasWork && !used.length && !usesReq()) add('formats', 'Open a section and add at least one version (or page) and a media type.');
      var ap = activePersonas();
      // a section with a version but no media type would be dropped, so flag it
      var allSecs = [];
      if (state.formats.indexOf('Motion') !== -1) CFG.options.motionSections.forEach(function (s) { allSecs.push({ x: state.motion[s.id], nm: 'Motion ' + s.name }); });
      if (state.formats.indexOf('Static') !== -1) CFG.options.staticSections.forEach(function (s) { allSecs.push({ x: state.sections[s.id], nm: 'Static ' + s.name }); });
      if (state.formats.indexOf('Product') !== -1) CFG.options.productSections.forEach(function (s) { allSecs.push({ x: state.product[s.id], nm: 'Product ' + s.name }); });
      allSecs.forEach(function (q) { if (q.x && q.x.v > 0 && !q.x.media.length) add((q.x.ui && q.x.ui.med && q.x.ui.med[0]) || 'formats', q.nm + ': choose at least one media type for every version.'); });
      used.forEach(function (u) {
        var x = u.x, nm = (kindName(u.kind) + ' ') + u.s.name, ui = x.ui || {};
        if (u.kind === 'resource') { if (!/^https?:\/\/\S+$/i.test(x.link || '')) add(x.linkEl || 'formats', nm + ': add the link to the resource (starting http:// or https://).'); return; }
        var at = function (arr, i, j) { var a = arr && arr[i]; return (j === undefined ? a : a && a[j]) || 'formats'; };
        for (var i = 0; i < x.v; i++) {
          if (u.kind === 'motion' && !u.s.noType && !(x.vty[i] || []).length) { add(at(ui.vty, i), 'Choose a video type for version ' + (i + 1) + '.'); continue; }
          if (u.s.types && !(x.vty[i] || []).length) { add(at(ui.vty, i), 'Choose a product type for version ' + (i + 1) + '.'); continue; }
          if (!u.s.noIntent && !(x.vit[i] || []).length) { add(at(ui.vit, i), 'Choose a creative intent for version ' + (i + 1) + '.'); continue; }
          var Tt = u.kind === 'motion' ? typeDef(x, i) : {};
          var Pt = u.s.types ? prodType(u.s, x, i) : null;
          if (Pt && Pt.dims) { if (!(parseInt(x.vlogos[i], 10) >= 1)) add(at(ui.dim, i), 'Add how many logos for ' + (u.s.itemName || 'version').toLowerCase() + ' ' + (i + 1) + '.'); else if (!dimList(x, i).length) add(at(ui.dim, i), 'Add at least one size for ' + (u.s.itemName || 'version').toLowerCase() + ' ' + (i + 1) + '.'); }
          else if (u.kind !== 'copy' && (x.vmed[i] || []).some(function (k) { var m = u.s.media.filter(function (q) { return mk(q) === k; })[0]; return m && m.qty && qtyOf(x, i, k) < 1; })) add(at(ui.med, i), 'Add how many slides for version ' + (i + 1) + '.');
          else if (u.kind !== 'copy' && !u.s.media.some(function (m) { return !m.supporting && (x.vmed[i] || []).indexOf(mk(m)) !== -1; })) add(at(ui.med, i), 'Choose at least one media type for version ' + (i + 1) + '.');
          if (!Tt.batch && !(x.vt[i] || '').trim()) add(at(ui.v, i), 'Describe version ' + (i + 1) + '.');
          if (u.s.training && (x.vts[i] || []).some(function (t) { return !(t || '').trim(); })) add(at(ui.vts, i), 'Write a script for every section of the training module in version ' + (i + 1) + '.');
          if (!u.s.noTone && !(x.vn[i] || '').trim()) add(at(ui.tone, i), (u.kind === 'copy' ? 'Add a tone.' : 'Add the headline ' + (u.kind === 'motion' ? 'on screen text hook' : 'copy/hook') + '.'));
          if (Tt.batch && x.vbr[i]) CFG.options.batchVars.forEach(function (v) { if (v.other && (x.vbr[i][v.key] || []).indexOf(CFG.options.batchOther) !== -1 && !(x.vbr[i][v.key + 'Other'] || '').trim()) add(at(ui.vbr, i), 'Say what Other is for ' + v.label + '.'); });
          (x.ct[i] || []).forEach(function (q, j) { if (!(q || '').trim()) add(at(ui.ct, i, j), j === 0 && u.kind === 'motion' ? 'Add an on screen text hook.' : 'Describe this ' + (u.kind === 'motion' ? 'on screen text hook' : 'copy/hook') + ' variation.'); });
          (x.mt[i] || []).forEach(function (q, j) { if (!(q || '').trim()) add(at(ui.mt, i, j), 'Describe this visual/image variation.'); });
          if (u.kind === 'motion' && !u.s.noType && !Tt.noStyle && !(x.vs[i] || []).length) add(at(ui.vs, i), 'Choose at least one video element.');
          if (u.kind === 'motion') (x.vs[i] || []).forEach(function (sn) {
            var so = (CFG.options.videoStyles || []).filter(function (q) { return q.name === sn; })[0];
            if (so && so.details && !((x.vsd[i] || {})[sn] || '').trim()) add(((ui.vsd && ui.vsd[i]) || {})[sn] || 'formats', 'Add the details for ' + sn + '.');
          });
          if (state.brands.length > 1 && !x.vb[i]) add(at(ui.vb, i), 'Choose the brand for version ' + (i + 1) + '.');
          if (x.vb[i] && CFG.brandInfo[x.vb[i]] && CFG.brandInfo[x.vb[i]].markets.filter(function (r) { return !state.regions.length || state.regions.indexOf(r) !== -1; }).length > 1 && !x.vm[i]) add(at(ui.vm, i), 'Choose the market for version ' + (i + 1) + '.');
          if (!u.s.training && state.awareness.length > 1 && !(x.va[i] || []).length) add(at(ui.aw, i), 'Choose the awareness level for this version.');
          if (!u.s.noPersona && personasFor(x, i).length > 1 && !(x.vp[i] || []).length) add(at(ui.vp, i), 'Choose the persona for this version.');
          var chs = x.vch[i] || [];
          if (chs.some(function (ch) { return ch.kind === 'new' && !(ch.desc || '').trim(); })) add(at(ui.vc, i), 'Describe every new character for this version, or remove it.');
          chs.forEach(function (ch, ck) { if (ch.kind === 'new' && (ch.desc || '').trim() && !ch.done) add(at(ui.vc, i), 'Press Complete Character on Character ' + (ck + 1) + ' before you continue.'); });
          if (!(x.vcol && x.vcol[i]) && !L.some(function (q) { return q.el === at(ui.done, i); }) && ui.done && ui.done[i]) add(ui.done[i], 'Press Complete for ' + (u.s.itemName || 'Version') + ' ' + (i + 1) + ' - ' + kindName(u.kind) + ' ' + u.s.name + ', before you continue.');
          if (chs.some(function (ch) { return ch.kind === 'lib' && !ch.id; })) add(at(ui.vc, i), 'Choose a character from the library for each library character, or remove it.');
        }
      });
    } else if (n === 4) {
      if (!$('deadline').value) add('deadline', 'Choose your preferred go live date.');
      else if (tooTight() && state.tightUrgent !== 'Yes') add('tightWrap', state.tightUrgent === 'No' ? 'Choose a later go live date, or tell us it is urgent.' : 'That date is too tight. Choose a later one, or tell us it is urgent.');
      if (!state.priority) add('priorityF', 'Choose a commercial priority.');
      else if (state.priority === 'High' && empty('priorityReason')) add('priorityReason', 'Say why this is High priority. Ideally describe the opportunity.');
    } else if (n === 5) {
    }
    return L;
  }
  function firstBad(upTo) { for (var n = 1; n <= upTo; n++) { var l = check(n); if (l.length) return { n: n, list: l }; } return null; }
  function clearFieldErrors() {
    Array.prototype.forEach.call(document.querySelectorAll('.ferr'), function (e) { e.parentNode.removeChild(e); });
    Array.prototype.forEach.call(document.querySelectorAll('.invalid'), function (e) { e.classList.remove('invalid'); });
    Array.prototype.forEach.call(document.querySelectorAll('.ver-flag'), function (e) { e.classList.remove('ver-flag'); });
  }
  function clearOne(f) { f.classList.remove('invalid'); var vw0 = f.closest && f.closest('.vwrap'); if (vw0) vw0.classList.remove('ver-flag'); Array.prototype.forEach.call(f.querySelectorAll('.ferr'), function (e) { e.parentNode.removeChild(e); }); }
  function showFieldErrors(list) {
    clearFieldErrors();
    var first = null, seen = [];
    list.forEach(function (it) {
      var el = it.el; if (!el) return;
      if (seen.indexOf(el) === -1) { el.classList.add('invalid'); seen.push(el); }
      var d = document.createElement('div'); d.className = 'ferr'; d.setAttribute('role', 'alert'); d.textContent = it.msg;
      var anchor = el.querySelector(':scope > h3') || el.querySelector(':scope > .chips') || el.querySelector(':scope > .awares') || el.querySelector(':scope > textarea') || el.querySelector(':scope > input.field');
      if (anchor && anchor.parentNode === el) el.insertBefore(d, anchor.nextSibling); else el.appendChild(d);
      // open the section and the format group the field sits in, so the highlight is seen
      var vw = el.closest && el.closest('.vwrap'); if (vw && vw.__open) vw.__open();
      var vcx = el.closest && el.closest('.vctx'); if (vcx && vcx.__open) vcx.__open();
      var ac = el.closest && el.closest('.acc'); if (ac) { var ah = ac.querySelector('.acc-head'); if (ah && ah.getAttribute('aria-expanded') !== 'true') ah.click(); }
      var fm = el.closest && el.closest('.fmt'); if (fm) { var fh = fm.querySelector('.fmt-head'); if (fh && fh.getAttribute('aria-expanded') !== 'true') fh.click(); }
      if (!first) first = el;
    });
    // A version that still needs Complete pressed is outlined, so it is easy to see which one it is.
    Array.prototype.forEach.call(document.querySelectorAll('.vdone.invalid'), function (d) { var w = d.closest('.vwrap'); if (w) w.classList.add('ver-flag'); });
    if (first && !allMode) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); var f = first.querySelector('input, textarea, button'); if (f) f.focus({ preventScroll: true }); }
  }
  $('form').addEventListener('click', function (e) { var d = e.target.closest && e.target.closest('.vdone'); if (d) { var w = d.closest('.vwrap'); if (w) w.classList.remove('ver-flag'); clearOne(d); } });
  $('form').addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('.invalid'); if (f) clearOne(f); });
  $('form').addEventListener('click', function (e) { var f = e.target.closest && e.target.closest('.invalid'); if (f) clearOne(f); });
  function nextStep() {
    var l = check(cur);
    if (l.length) { showFieldErrors(l); return; }
    clearFieldErrors(); goTo(Math.min(6, cur + 1), 'fwd');
  }
  $('next').onclick = nextStep;
  // The progress segments are links to the sections. Going back is free. Going forward stops at the first section with a missing field.
  function jumpTo(n) {
    if (n === cur) return;
    if (n < cur) { clearFieldErrors(); goTo(n, 'back'); return; }
    for (var m = cur; m < n; m++) {
      var l = check(m);
      if (l.length) { if (m !== cur) goTo(m, 'fwd'); showFieldErrors(l); return; }
    }
    clearFieldErrors(); goTo(n, 'fwd');
  }
  Array.prototype.forEach.call($('prog').children, function (seg, ix) {
    seg.addEventListener('click', function () { jumpTo(ix + 1); });
    seg.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jumpTo(ix + 1); } });
  });
  $('back').onclick = function () { clearFieldErrors(); goTo(Math.max(1, cur - 1), 'back'); };

  // ---- autofill for testing: "test" in text fields, today in date fields, New creative ----
  function autofill() {
    function setv(id, v) { var e = $(id); if (!e) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }
    function click(sel) { var e = document.querySelector(sel); if (e && !e.disabled) e.click(); }
    if (!state.team && $('team')) { $('team').value = 'Performance Marketing'; $('team').dispatchEvent(new Event('change')); }
    if (!state.brands.length) click('#brands [data-l^="SLW"]') ;
    if (!state.brands.length) click('#brands .bcard');
    if (!state.regions.length) { var r = $('regions').children[0]; if (r) r.click(); }
    setv('title', 'test');
    if (state.creativeIs !== 'New') click('#creativeIs .chip:nth-child(1)');
    if (state.compliance !== 'Yes') click('#compliance .chip:nth-child(1)');
    // persona: always from the library, with the first persona that fits
    if (isPM() && state.personaNeed !== 'Yes') click('#personaNeed .chip:nth-child(1)');
    if (isPM() && !state.personas.length) click('#personaList .pcard .mt-head');
    if (!isPM() && !state.audKind) click('#audKind .mt-head');
    if (isPM() && state.awareKnow !== 'Yes' && !(state.awareKnow === 'No')) click('#awareKnow .chip:first-child');
    if (isPM() && state.awareKnow === 'Yes' && !state.awareness.length) click('#awareness .awspine .aw:not(.bad):last-of-type');
    if (state.formats.indexOf('Static') === -1) click('#formats .chip:nth-child(2)');
    var sx = state.sections.marketing;
    if (sx && state.formats.indexOf('Static') !== -1) {
      var acc = $('sections').children[0], head = acc && acc.querySelector('.acc-head');
      if (head && head.getAttribute('aria-expanded') !== 'true') head.click();
      if (!sx.v) { var plus = acc.querySelector('.addver'); if (plus) plus.click(); }
      Array.prototype.forEach.call(acc.querySelectorAll('.vmedia'), function (vm) { if (!vm.querySelector('.mt.on')) { var mt = vm.querySelector('.mtypes .mt .mt-head'); if (mt) mt.click(); } });
      Array.prototype.forEach.call(acc.querySelectorAll('.mt3'), function (g) { if (!g.querySelector('.mt.on')) { var h0 = g.querySelector('.mt-head'); if (h0) h0.click(); } });
      for (var pass = 0; pass < 2; pass++) Array.prototype.forEach.call(acc.querySelectorAll('.vpick'), function (vp) {
        var lbl = vp.querySelector('.label'); if (!lbl || !/^(Brand|Market) for this version/i.test(lbl.textContent)) return;
        if (!vp.querySelector('.chip[aria-pressed="true"]')) { var c0 = vp.querySelector('.chip'); if (c0) c0.click(); }
      });
      Array.prototype.forEach.call(acc.querySelectorAll('.dbox textarea'), function (t) { t.value = 'test'; t.dispatchEvent(new Event('input', { bubbles: true })); });
      Array.prototype.forEach.call(acc.querySelectorAll('.tone input'), function (s) { s.value = 'test'; s.dispatchEvent(new Event('input', { bubbles: true })); });
      // Test data completes each version too, so the brief can go straight through.
      for (var gd = 0, cb; gd < 12 && (cb = acc.querySelector('.vwrap:not(.is-col) .vdone .btn')); gd++) cb.click();
    }
    setv('deadline', addDays(CFG.today, 45));
    if (tooTight() && state.tightUrgent !== 'Yes') click('#tightUrgent .chip:nth-child(1)');
    if (!state.priority) click('#priority .chip:nth-child(3)');
    setv('brief', 'test'); setv('links', 'test');
    clearFieldErrors();
  }
  $('autofill').onclick = autofill;


  // ---- progress: a section counts as done when it would pass its own check ----
  var progTimer = 0;
  function updateProgress() {
    var done = 0, segs = $('prog').children, names = ['Job', 'Audience', 'Production', 'Deadline', 'Additional', 'Review'];
    for (var n = 1; n <= 6; n++) {
      var ok = false; try { ok = n === 6 || n === cur || n >= maxReached ? false : check(n).length === 0; } catch (e) { ok = false; }
      if (ok) done++;
      segs[n - 1].className = 's' + (ok ? ' d' : '') + (n === cur ? ' c' : '');
      segs[n - 1].querySelector('.n').textContent = ok ? '\u2713' : String(n);
      if (n === cur) segs[n - 1].setAttribute('aria-current', 'step'); else segs[n - 1].removeAttribute('aria-current');
    }
    $('prog').setAttribute('aria-valuenow', done);
    // The middle of the bottom bar: the running time once there is one, otherwise where they are.
    if (cur >= 3 && state.totalMins) {
      $('navTime').innerHTML = ''; var b = document.createElement('b'); b.textContent = fmtMins(state.totalMins); $('navTime').appendChild(b);
      $('navTime').appendChild(document.createTextNode(cur === 3 ? ' so far' : ' estimated'));
      $('navSub').textContent = 'Project Size: ' + intensityOf(state.totalMins) + ' \u00b7'; $('navPreview').hidden = false;
    } else {
      $('navPreview').hidden = true;
      $('navTime').textContent = 'Step ' + cur + ' of 6'; $('navSub').textContent = names[cur - 1];
    }
  }
  function queueProgress() { clearTimeout(progTimer); progTimer = setTimeout(updateProgress, 60); }
  document.addEventListener('input', queueProgress); document.addEventListener('click', queueProgress); document.addEventListener('change', queueProgress);

  // What the versions actually use. With several brands, geos, personas or awareness levels chosen, the preview and review list only these.
  function usedSets() {
    var o = { any: false, all: false, brands: [], regions: [], personas: [], aware: [] };
    function add(a, v) { if (v && a.indexOf(v) === -1) a.push(v); }
    usedSections().forEach(function (u) {
      if (u.kind === 'resource') { o.all = true; return; }
      var x = u.x;
      for (var i = 0; i < x.v; i++) {
        o.any = true;
        var bl = x.vb[i] || (state.brands.length === 1 ? state.brands[0] : '');
        add(o.brands, bl);
        var rg = x.vm[i];
        if (!rg) { var mkt = bl && CFG.brandInfo[bl] ? CFG.brandInfo[bl].markets.filter(function (r) { return !state.regions.length || state.regions.indexOf(r) !== -1; }) : state.regions; if (mkt.length === 1) rg = mkt[0]; else mkt.forEach(function (r) { add(o.regions, r); }); }
        add(o.regions, rg);
        var ps = (x.vp[i] || []).length ? x.vp[i] : (u.s.noPersona ? [] : personasFor(x, i).length === 1 ? personasFor(x, i) : []);
        ps.forEach(function (id) { add(o.personas, id); });
        var av = (x.va && x.va[i] || []).length ? x.va[i] : (!u.s.training && state.awareness.length === 1 ? state.awareness : []);
        av.forEach(function (a) { add(o.aware, a); });
      }
    });
    return o;
  }
  function usedBrands(U) { return U.any && !U.all ? state.brands.filter(function (b) { return U.brands.indexOf(b) !== -1; }) : state.brands; }
  function usedRegions(U) { return U.any && !U.all ? state.regions.filter(function (r) { return U.regions.indexOf(r) !== -1; }) : state.regions; }
  // ---- Weave text: the Weave-ready block for Performance Marketing Motion briefs (see Weave output spec) ----
  var WV_DIV = new Array(57).join('\u2500'), WV_HY = new Array(53).join('-');
  function wvBrandName(l) { var b = CFG.brandInfo[l]; return b ? b.name : String(l || '').replace(/^\S+\s+\u2014\s+/, ''); }
  function wvBrandCode(l) { var b = CFG.brandInfo[l]; return b ? b.code : String(l || '').split(' ')[0]; }
  function wvBatchVal(v, bt) {
    var arr = bt[v.key] || [v.def];
    if (arr.indexOf('Mix') !== -1) return 'Mix';
    return arr.map(function (o) { return o === CFG.options.batchOther ? ((bt[v.key + 'Other'] || '').trim() || 'Other') : o; }).join(', ');
  }
  // Pure formatter: takes plain data, returns the text. Tested against the spec cases in tests/weave.js.
  function weaveBuild(m) {
    var blocks = [], batches = [];
    m.versions.forEach(function (v) {
      if (v.batch) {
        var bt = v.batch, n = batches.length + 1;
        var L = ['Batch ' + n + (v.details ? ' - ' + v.details : ''), '***VARIABLES***', WV_HY, 'Vertical: ' + v.vertical, 'Region: ' + v.region];
        bt.vars.forEach(function (r) { L.push(r[0] + ': ' + r[1]); });
        L.push('Number of Clips: ' + bt.clips);
        if (bt.actions) L.push('Actions: ' + bt.actions);
        batches.push(L.join('\n')); return;
      }
      var L2 = [WV_DIV, 'VERSION ' + (blocks.length + 1), WV_DIV];
      L2.push('BRAND: ' + v.brandName + '  |  REGION: ' + v.region + '  |  FLOW: Universal AI Motion Builder');
      L2.push('VIDEO TYPE: ' + v.type);
      var pers = v.personas.map(function (p) {
        if (p.isNew) return p.title;
        var ins = p.traits.map(function (t) { return t.replace(/\s*\([^)]*%[^)]*\)/g, '').replace(/[.\s]+$/, '') + '.'; }).join(' ');
        return p.name + (ins ? '. Key insights: ' + ins : '');
      }).filter(Boolean);
      if (pers.length) L2.push('PERSONA: ' + pers.join('; '));
      if (v.aware.length) L2.push('AWARENESS LEVEL: ' + v.aware.join(', '));
      if (!v.noStyle && v.elements.length) L2.push('VIDEO ELEMENTS: ' + v.elements.map(function (e) { return e.name + (e.detail ? ' (' + e.detail + ')' : ''); }).join(', '));
      var c = v.noChar ? [] : v.chars;
      L2.push('CHARACTERS: ' + (!c.length ? '0 (N/A)' : c.length === 1 ? '1 (' + c[0] + ')' : c.length + ' (' + c.map(function (t, k) { return 'Character ' + (k + 1) + ' = ' + t; }).join('; ') + ')'));
      L2.push('DETAILS: ' + v.details);
      blocks.push(L2.join('\n'));
    });
    var out = [];
    if (blocks.length) out.push('PROJECT: ' + m.project + '\n\n' + blocks.join('\n\n'));
    if (batches.length) out.push(batches.join('\n\n'));
    return out.join('\n\n');
  }
  window.weaveBuild = weaveBuild;
  function weaveText() {
    if (!isPM() || state.formats.indexOf('Motion') === -1) return '';
    var UW = usedSets(), ub = usedBrands(UW), ur = usedRegions(UW);
    var m = { project: [ub.length ? wvBrandCode(ub[0]) : '', ($('title').value || '').trim(), ur.join(', ')].filter(Boolean).join(' | '), versions: [] };
    usedSections().forEach(function (u) {
      if (u.kind !== 'motion' || u.s.noType) return;
      var x = u.x;
      for (var i = 0; i < x.v; i++) {
        var T = typeDef(x, i), bl = x.vb[i] || state.brands[0] || '', rg = x.vm[i] || state.regions[0] || '';
        if (T.batch) {
          var bt = x.vbr[i] || {};
          m.versions.push({ batch: { clips: bt.clips || CFG.options.batchClips.def, actions: (bt.actions || '').trim(),
            vars: CFG.options.batchVars.map(function (v) { return [v.key === 'age' ? 'Age Range(s)' : v.label, wvBatchVal(v, bt)]; }) },
            vertical: (CFG.brandInfo[bl] || {}).segment || 'Other', region: rg, details: (x.vt[i] || '').trim() });
          continue;
        }
        m.versions.push({
          brandName: wvBrandName(bl), region: rg, type: (x.vty[i] || [])[0] || '', noStyle: !!T.noStyle, noChar: !!T.noChar,
          personas: (x.vp[i] || []).map(function (id) { var n = newPersonaObj(id); if (n) return { isNew: true, title: (n.title || '').trim() }; var p = personaById(id); return p ? { name: p.name, traits: p.traits || [] } : { isNew: true, title: '' }; }),
          aware: x.va[i] || [],
          elements: (x.vs[i] || []).map(function (nm) { return { name: nm, detail: ((x.vsd[i] || {})[nm] || '').trim() }; }),
          chars: (x.vch[i] || []).map(function (ch) { if (ch.kind === 'new') return (ch.desc || '').trim(); var c = ch.id ? characterById(ch.id) : null; return c ? c.name : ''; }).filter(Boolean),
          details: (x.vt[i] || '').trim()
        });
      }
    });
    return m.versions.length ? weaveBuild(m) : '';
  }
  window.weaveText = weaveText;
  // ---- preview: the brief as built so far ----
  function renderPreview(into) {
    var body = into || $('pvBody'); body.innerHTML = '';
    function sec(n, title, rows) {
      var s = document.createElement('section'); s.className = 'pv-sec';
      var hd = document.createElement('div'); hd.className = 'pv-h';
      var t = document.createElement('h3'); t.textContent = title; hd.appendChild(t);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-ghost btn-sm'; b.textContent = 'Go to section';
      b.onclick = function () { if (!into) closePreview(); clearFieldErrors(); goTo(n, n < cur ? 'back' : 'fwd'); };
      hd.appendChild(b); s.appendChild(hd);
      var dl = document.createElement('dl'); dl.className = 'pv-kv';
      rows.forEach(function (r) {
        var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r[0];
        var v = (r[1] || '').toString().trim(); dd.textContent = v || r[2] || 'Not answered yet'; if (!v) dd.className = 'pv-empty';
        // Versions get a bold heading and bold field names, so the lines are easy to scan.
        if (v && v.indexOf('\n\n') !== -1) {
          dd.textContent = ''; dd.className = 'pv-struct'; var afterGap = false;
          v.split('\n').forEach(function (ln, k) {
            if (!ln.trim()) { afterGap = true; return; }
            var d = document.createElement('div');
            if (afterGap && ln.charAt(0) !== ' ') { d.className = 'pv-vh'; d.textContent = ln; }
            else if (/^ {2}(Duplicate of|Attached to) (Motion|Static) Version/.test(ln)) { var hv = dd.lastChild; var tg2 = document.createElement('span'); tg2.className = 'pill pill-neutral pv-duptag'; tg2.textContent = ln.trim(); if (hv && hv.className === 'pv-vh') { hv.appendChild(tg2); afterGap = false; return; } else { d.className = 'pv-dupl'; d.appendChild(tg2); } }
            else { var m = /^ {2}([A-Z][^:]{1,60}): ([\s\S]*)$/.exec(ln); d.className = k === 0 ? 'pv-sum' : 'pv-l'; if (m && k) { var bb = document.createElement('b'); bb.textContent = m[1]; d.appendChild(bb); d.appendChild(document.createTextNode(' ' + m[2])); } else d.textContent = ln.replace(/^ +/, ''); }
            afterGap = false; dd.appendChild(d);
          });
        }
        if (r[3] && r[3].length) { var tw = document.createElement('div'); tw.className = 'pv-thumbs'; r[3].forEach(function (t) { var f = document.createElement('figure'); var im = document.createElement('img'); im.src = t.src; im.alt = ''; var c = document.createElement('figcaption'); c.textContent = t.cap; f.appendChild(im); f.appendChild(c); tw.appendChild(f); }); dd.appendChild(tw); }
        dl.appendChild(dt); dl.appendChild(dd);
      });
      s.appendChild(dl); body.appendChild(s); return s;
    }
    // Total production time first, with the breakdown one click away.
    if (state.totalMins) {
      var eb = document.createElement('section'); eb.className = 'pv-est';
      var eh = document.createElement('div'); eh.className = 'pv-est-h';
      var el = document.createElement('div'); el.innerHTML = '<span class="label">Estimated production time</span>';
      var en = document.createElement('div'); en.className = 'pv-est-n'; var ev = document.createElement('span'); ev.className = 'pdate'; ev.textContent = fmtMins(state.totalMins); en.appendChild(ev);
      var lv = intensityOf(state.totalMins), ep = document.createElement('span'); ep.className = 'pill ' + (lv === 'Small' ? 'pill-good' : lv === 'Medium' ? 'pill-neutral' : 'pill-bad'); ep.textContent = 'Project Size: ' + lv; en.appendChild(ep);
      el.appendChild(en); eh.appendChild(el);
      var ea = document.createElement('div'); ea.innerHTML = '<span class="label">Total assets</span>'; var eav = document.createElement('div'); eav.className = 'pdate'; eav.textContent = state.totalAssets || 0; ea.appendChild(eav); eh.appendChild(ea);
      var ef = document.createElement('div'); ef.innerHTML = '<span class="label">Earliest delivery</span>'; var efv = document.createElement('div'); efv.className = 'pdate'; efv.textContent = fmtDay(earliestFinish(state.totalMins)); ef.appendChild(efv); eh.appendChild(ef);
      eb.appendChild(eh);
      var tg = document.createElement('button'); tg.type = 'button'; tg.className = 'team-toggle'; tg.setAttribute('aria-expanded', 'false');
      tg.setAttribute('aria-expanded', 'true'); tg.innerHTML = '<span>Hide the asset breakdown</span><span class="chev" aria-hidden="true">\u25BE</span>'; eb.appendChild(tg);
      var bl = document.createElement('div'); bl.className = 'pv-bd'; bl.hidden = false;
      function bdRow(cls, a1, n1, t1) { var ro = document.createElement('div'); ro.className = 'pv-bd-r ' + cls; var a = document.createElement('span'); a.textContent = a1; var n = document.createElement('span'); n.className = 'pv-bd-n'; if (cls === 'pv-bd-h') n.textContent = n1; else if (n1 !== null && n1 !== undefined && n1 !== '') { var pl = document.createElement('b'); pl.className = 'pill pill-neutral'; pl.textContent = n1; n.appendChild(pl); } var b = document.createElement('b'); b.className = 'pv-bd-t2'; b.textContent = t1; ro.appendChild(a); ro.appendChild(n); ro.appendChild(b); bl.appendChild(ro); }
      bdRow('pv-bd-h', 'Item', 'Assets', 'Time');
      (state.breakdown || []).forEach(function (r) { bdRow('', r[0], r[2] == null ? '' : plural(r[2], 'asset'), fmtMins(r[1])); });
      bdRow('pv-bd-t', 'Total', plural(state.totalAssets || 0, 'asset'), fmtMins(state.totalMins));
      eb.appendChild(bl);
      tg.onclick = function () { var o = bl.hidden; bl.hidden = !o; tg.setAttribute('aria-expanded', o ? 'true' : 'false'); tg.firstChild.textContent = o ? 'Hide the asset breakdown' : 'See the asset breakdown'; };
      body.appendChild(eb);
    }
    var val = function (id) { return $(id).value.trim(); };
    var divs = [], UU = usedSets(), UB = usedBrands(UU), UR = usedRegions(UU);
    UB.forEach(function (l) { var by = CFG.brandInfo[l].divisionBy; UR.forEach(function (r) { if (by[r] && divs.indexOf(by[r]) === -1) divs.push(by[r]); }); });
    var any = state.brands.length || state.regions.length || val('title');
    sec(1, 'About the job', [
      ['Title', any ? composeTitle(UB, UR) : ''], ['Department', state.team], ['Brands', UB.join(', ')],
      ['Geo', UR.join(', ') + (divs.length ? ' (' + divs.join(', ') + ')' : '')],
      ['Creative', state.creativeIs ? state.creativeIs + (state.creativeIs === 'Existing' && val('existingLinks') ? ': ' + val('existingLinks') : '') : ''],
      ['Compliance checked', state.compliance === 'Yes' ? 'Confirmed' : state.compliance === 'No' ? 'Not yet' : '']
    ]);
    var who = [];
    if (!isPM()) { who.push(['Audience', audLabel()]); } else {
    (personaNewActive() ? state.newPersonas.filter(function (n) { return !UU.any || UU.all || UU.personas.indexOf(n.uid) !== -1; }) : []).forEach(function (n, k) {
      who.push(['New Persona to Test ' + (k + 1), n.title + ' (' + [n.brand.split(' \u2014 ')[0], n.region].filter(Boolean).join(', ') + ')'], ['Motivator', n.motivator], ['Pain points', n.painPoints], ['Desired outcome', n.outcome], ['Failed alternatives', n.failedAlt], ['Life stage', n.lifeStage]);
    });
    var usedLib = state.personas.filter(function (id) { return !UU.any || UU.all || UU.personas.indexOf(id) !== -1; });
    if (state.personaNeed === 'Yes' && state.personas.length) who.push(['Library personas', !usedLib.length ? 'Not used in any version' : usedLib.map(function (id) { var p = personaById(id); return p ? p.name : ''; }).join(', ')]);
    if (state.personaNeed !== 'Yes') who.push(['Persona', 'No persona']);
    who.push(['Awareness level', state.awarenessNone ? 'Not known' : (UU.any && !UU.all ? state.awareness.filter(function (a) { return UU.aware.indexOf(a) !== -1; }) : state.awareness).join(', ') || 'Not used in any version']);
    if (state.awarenessNone) who.push(['Target audience', val('targetAudience')]);
    }
    sec(2, 'Who is your audience?', who);
    var prod = [];
    var chl = [];
    usedSections().forEach(function (u) {
      if (u.kind === 'resource') return;
      for (var i = 0; i < u.x.v; i++) {
        var nm = (kindName(u.kind) + ' ') + u.s.name + ' V' + (i + 1);
        (u.x.vch[i] || []).forEach(function (ch) {
          if (ch.kind === 'new') chl.push(nm + ': New character' + ((ch.desc || '').trim() ? ' (' + ch.desc.trim() + ')' : '') + (ch.image ? ' with image' : ''));
          else if (ch.id) { var cp = characterById(ch.id); if (cp) chl.push(nm + ': ' + cp.name); }
        });
      }
    });
    prod.push(['Character', chl.length ? chl.join('\n') : 'No character']);
    prod.push(['Media format', state.formats.join(', ')]);
    var used = usedSections();
    used.forEach(function (u) {
      var x = u.x, label = (u.kind === 'resource' ? 'Resources' : kindName(u.kind)) + ' · ' + u.s.name;
      var names = u.s.media.filter(function (m) { return x.media.indexOf(mk(m)) !== -1; }).map(ml).join(', ');
      if (u.kind === 'resource') { prod.push([label, x.p + ' pages · ' + names + (x.link ? '\nLink: ' + x.link : '')]); return; }
      var thumbs = [], lines = [x.v + ' version' + (x.v > 1 ? 's' : '') + (names ? ' · ' + names : '')];
      for (var i = 0; i < x.v; i++) {
        var Tp = u.kind === 'motion' && !u.s.noType ? typeDef(x, i) : {};
        var pn = (x.vp[i] || []).map(function (id) { var p = personaById(id); return p ? p.name : ''; }).filter(Boolean).join(', ');
        var tag = u.kind === 'motion' && !u.s.noType && (x.vty[i] || []).length ? ' · ' + x.vty[i][0] : '';
        lines.push('');
        lines.push((Tp.batch ? 'B-Roll Batch ' : (u.s.itemName || 'Version') + ' ') + (i + 1) + tag + (state.brands.length > 1 && x.vb[i] ? ' · ' + x.vb[i].split(' \u2014 ')[0] : '') + (x.vm[i] && state.regions.length > 1 ? ' · ' + x.vm[i] : ''));
        if (x.vsrc && x.vsrc[i] && dupOf(x.vsrc[i])) lines.push(dupOf(x.vsrc[i]).lp ? '  Attached to ' + dupOf(x.vsrc[i]).from + ' Version ' + dupOf(x.vsrc[i]).no() : '  Duplicate of Motion Version ' + dupOf(x.vsrc[i]).no());
        if ((x.vit[i] || []).length) lines.push('  Creative intent: ' + x.vit[i][0]);
        if ((x.vt[i] || '').trim()) lines.push('  Details: ' + x.vt[i].trim());
        else if (!Tp.batch) lines.push('  Details: (not written yet)');
        if ((x.vu[i] || '').trim()) lines.push('  Reference: ' + x.vu[i].trim());
        if (u.s.training) { lines.push('  Sections required for module: ' + (x.vtn[i] || 1)); (x.vts[i] || []).forEach(function (t, k) { lines.push('  Section ' + (k + 1) + ' script: ' + ((t || '').trim() || '(not written yet)')); }); }
        if ((x.vi[i] || []).length) { lines.push('  Reference images: ' + x.vi[i].map(function (im) { return im.name; }).join(', ')); x.vi[i].forEach(function (im) { thumbs.push({ src: im.preview, cap: 'V' + (i + 1) }); }); }
        if (!u.s.training && (x.va[i] || []).length) lines.push('  Awareness: ' + x.va[i].join(', '));
        if (pn && (x.vp[i] || []).length) lines.push('  Persona: ' + pn);
        if (u.kind === 'motion' && !u.s.noType && !Tp.noStyle && (x.vs[i] || []).length) lines.push('  Video elements: ' + x.vs[i].map(function (n) { var d = (x.vsd[i] || {})[n]; return n + (d ? ' (' + d + ')' : ''); }).join(', '));
        if (Tp.batch && x.vbr[i]) {
          CFG.options.batchVars.forEach(function (v) { lines.push('  ' + v.label + ': ' + batchText(v, x.vbr[i])); });
          lines.push('  Number of clips: ' + x.vbr[i].clips);
          if ((x.vbr[i].actions || '').trim()) lines.push('  Actions: ' + x.vbr[i].actions.trim());
        }
        if (u.s.types && !u.s.fixedType && (x.vty[i] || []).length) lines.push('  Product type: ' + x.vty[i][0]);
        if (u.s.types && (prodType(u.s, x, i) || {}).dims) { lines.push('  Logos: ' + (parseInt(x.vlogos[i], 10) || 0)); lines.push('  Sizes: ' + (dimList(x, i).join(', ') || '(not written yet)')); }
        else if (u.kind !== 'copy') lines.push('  Media types: ' + (u.s.media.filter(function (m) { return (x.vmed[i] || []).indexOf(mk(m)) !== -1; }).map(function (m) { return ml(m) + (m.supporting && x.vsov[i] ? ' (with text overlay)' : '') + (m.qty ? ' (' + qtyOf(x, i, mk(m)) + ' ' + m.qty.many + ')' : ''); }).join(', ') || '(none chosen yet)'));
        if (x.vn[i]) lines.push('  Headline ' + (u.kind === 'motion' ? 'on screen text hook' : 'copy/hook') + ': ' + x.vn[i]);
        (x.ct[i] || []).forEach(function (t, j) { lines.push('  ' + (u.kind === 'copy' ? 'Copy' : u.kind === 'motion' ? 'On screen text hook' : 'Copy/hook') + (j === 0 ? ' (base)' : ' variation ' + j) + ': ' + ((t || '').trim() || '(not written yet)')); });
        (x.mt[i] || []).forEach(function (t, j) { lines.push('  Visual/image' + (j === 0 ? ' (base)' : ' variation ' + j) + ': ' + ((t || '').trim() || '(not written yet)')); });
        if (x.vcw[i] && (x.ct[i] || []).length) lines.push('  Copywriter requested');
      }
      prod.push([label, lines.join('\n'), '', thumbs]);
    });
    if (state.formats.length && !used.length) prod.push(['Sections', 'Nothing added yet']);
    var prodSec = sec(3, 'Production', prod);
    var wtxt = weaveText();
    if (wtxt) {
      var wb = document.createElement('div'); wb.className = 'wv-box';
      var wt = document.createElement('button'); wt.type = 'button'; wt.className = 'team-toggle wv-toggle'; wt.setAttribute('aria-expanded', 'false');
      wt.innerHTML = '<span>Motion - Weave Output</span><span class="chev" aria-hidden="true">\u25BE</span>'; wb.appendChild(wt);
      var wp = document.createElement('div'); wp.className = 'wv-panel'; wp.hidden = true;
      var wh = document.createElement('p'); wh.className = 'hint wv-hint'; wh.textContent = 'Copy this straight into Weave.'; wp.appendChild(wh);
      var pre = document.createElement('pre'); pre.className = 'wv-pre'; pre.textContent = wtxt; wp.appendChild(pre);
      var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'btn btn-ghost btn-sm wv-copy'; cb.textContent = 'Copy Weave Output'; wp.appendChild(cb);
      cb.onclick = function () {
        var done = function () { cb.textContent = 'Copied'; cb.classList.add('is-on'); setTimeout(function () { cb.textContent = 'Copy Weave Output'; cb.classList.remove('is-on'); }, 2200); };
        function selectAll() { var r = document.createRange(); r.selectNodeContents(pre); var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(r); try { document.execCommand('copy'); done(); } catch (e) {} sl.removeAllRanges(); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(wtxt).then(done, selectAll); else selectAll();
      };
      wb.appendChild(wp);
      wt.onclick = function () { var o = wp.hidden; wp.hidden = !o; wt.setAttribute('aria-expanded', o ? 'true' : 'false'); };
      prodSec.appendChild(wb);
    }
    var mins = state.totalMins || 0, dline = $('deadline').value;
    sec(4, 'Deadline', [
      ['Team capacity', CFG.capacity ? CFG.capacity.percent + '%' : ''], ['Earliest delivery', mins ? fmtDay(earliestFinish(mins)) : ''],
      ['Commercial priority', state.priority ? state.priority + (state.priority === 'High' && val('priorityReason') ? ': ' + val('priorityReason') : '') : ''],
      ['Go live date', dline ? fmtDay(dline) + (tooTight() ? ' (too tight: urgent ' + (state.tightUrgent || 'not answered') + ')' : '') : '']
    ]);
    sec(5, 'Additional', [['Brief information', val('brief'), 'None added'], ['Files, links or job numbers', val('links'), 'None added'], ['Reference images', (state.extraImages || []).length ? state.extraImages.length + ' attached' : '', 'None added']]);
  }
  function openPreview() { renderPreview(); $('pvBack').hidden = false; $('pvClose').focus(); }
  function closePreview() { $('pvBack').hidden = true; $('moreBtn').focus(); }
  $('previewBtn').onclick = openPreview;
  $('navPreview').onclick = openPreview;
  // Where am I: a slim strip under the step bar on the Production step. It names the format, section, version and question
  // at the top of the screen as you scroll, and has a pill for each format that jumps straight to it.
  (function () {
    var bar = document.createElement('div'); bar.id = 'hereBar'; bar.className = 'herebar glass'; bar.setAttribute('aria-hidden', 'true'); bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'Where you are in Production');
    bar.innerHTML = '<span class="hb-here"><i aria-hidden="true"></i><span class="hb-path"></span></span><span class="hb-pills"></span><button type="button" class="hb-top">Back to top</button>';
    ROOT.appendChild(bar);
    var path = bar.querySelector('.hb-path'), pills = bar.querySelector('.hb-pills');
    // Back to the media format choices at the top of Production, where formats are added or removed.
    bar.querySelector('.hb-top').onclick = function () { var f = $('formats'), fb0 = document.querySelector('.formbar'); if (!f) return; var lab = f.parentNode; window.scrollTo({ top: lab.getBoundingClientRect().top + window.scrollY - ((fb0 ? fb0.getBoundingClientRect().bottom : 80) + 24), behavior: 'smooth' }); };
    var FM = [['Motion', 'motionWrap', 'motion'], ['Static', 'staticWrap', 'sections'], ['Product', 'productWrap', 'product'], ['Content/Copy', 'copyWrap', 'copy'], ['Resources', 'resourceWrap', 'resources']];
    function count(key) { var o = state[key] || {}, n = 0; Object.keys(o).forEach(function (id) { var x = o[id]; n += (x && (key === 'resources' ? x.p : x.v)) || 0; }); return n; }
    function vis(e) { return e && e.offsetParent !== null; }
    function labelText(e) {
      var t = '';
      for (var k = 0; k < e.childNodes.length; k++) if (e.childNodes[k].nodeType === 3) t += e.childNodes[k].textContent;
      t = (t || e.textContent || '').replace(/\s+/g, ' ').trim();
      t = t.replace(/^(Version|Page|Merchant list) \d+ - /i, '').replace(/ for (this|version) ?\d*$/i, '').replace(/ variation .*$/i, ' variation');
      return t;
    }
    var pillSig = '', raf = 0;
    function update() {
      raf = 0;
      var fb = document.querySelector('.formbar');
      function tuck() { bar.classList.remove('in'); bar.setAttribute('aria-hidden', 'true'); }
      if (cur !== 3 || !fb || !state.formats.length) { tuck(); return; }
      var fr = fb.getBoundingClientRect(), top = Math.max(fr.bottom, 0) + 8, anchor = top + 64;
      var curF = null;
      FM.forEach(function (f) { var wrap = $(f[1]); if (state.formats.indexOf(f[0]) === -1 || !vis(wrap)) return; if (wrap.getBoundingClientRect().top <= Math.max(anchor, window.innerHeight * 0.4)) curF = f; });
      if (!curF || fr.top > (parseFloat(getComputedStyle(fb).top) || 0) + 20) { tuck(); return; }
      var wrap = $(curF[1]), parts = [curF[0] === 'Content/Copy' ? 'Copy' : curF[0]], secName = '', verName = '', q = '';
      var accs = [].slice.call(wrap.querySelectorAll('.acc')).filter(vis), acc = null;
      accs.forEach(function (a) { if (a.getBoundingClientRect().top <= anchor) acc = a; });
      if (acc) {
        var h2 = acc.querySelector('h2'); secName = h2 ? h2.textContent.trim() : '';
        var vers = [].slice.call(acc.querySelectorAll('.vtxt h3')).filter(vis), ver = null;
        vers.forEach(function (h) { if (h.getBoundingClientRect().top <= anchor) ver = h; });
        if (ver) {
          verName = ver.textContent.trim();
          var qs = [].slice.call(acc.querySelectorAll('h4.minititle, .vpick > .label, .vpick .label:first-child, label.label, .vchar .label, .mt-group')).filter(vis), qe = null;
          qs.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top <= anchor && r.top >= ver.getBoundingClientRect().top - 1) qe = e; });
          if (qe) q = labelText(qe);
        }
      }
      if (secName) parts.push(secName);
      if (verName) parts.push(verName);
      if (q) parts.push(q);
      path.innerHTML = ''; parts.forEach(function (t, k) { var s = document.createElement(k === 0 || k === 2 ? 'b' : 'span'); s.textContent = t; path.appendChild(s); if (k < parts.length - 1) { var d = document.createElement('span'); d.className = 'hb-dot'; d.textContent = '\u00b7'; d.setAttribute('aria-hidden', 'true'); path.appendChild(d); } });
      var sig = FM.filter(function (f) { return state.formats.indexOf(f[0]) !== -1; }).map(function (f) { return f[0] + count(f[2]) + (f === curF ? '*' : ''); }).join('|');
      if (sig !== pillSig) {
        pillSig = sig; pills.innerHTML = '';
        FM.forEach(function (f) {
          if (state.formats.indexOf(f[0]) === -1) return;
          var b = document.createElement('button'); b.type = 'button'; b.className = 'hb-pill' + (f === curF ? ' on' : ''); b.setAttribute('aria-pressed', f === curF ? 'true' : 'false');
          var n = count(f[2]); b.innerHTML = '<span></span>' + (n > 1 ? '<small></small>' : ''); b.firstChild.textContent = f[0] === 'Content/Copy' ? 'Copy' : f[0]; if (n > 1) b.lastChild.textContent = '\u00d7' + n;
          b.onclick = function () { var w2 = $(f[1]); if (!w2) return; var fb2 = document.querySelector('.formbar'); window.scrollTo({ top: w2.getBoundingClientRect().top + window.scrollY - ((fb2 ? fb2.getBoundingClientRect().bottom : 80) + 60), behavior: 'smooth' }); };
          pills.appendChild(b);
        });
      }
      var fl = fr.left, fw = fr.width; bar.style.top = (fr.bottom - 26) + 'px'; bar.style.left = (fl + 22) + 'px'; bar.style.width = (fw - 44) + 'px';
      bar.classList.add('in'); bar.removeAttribute('aria-hidden');
    }
    function queue() { if (!raf) raf = requestAnimationFrame(update); }
    window.addEventListener('scroll', queue, { passive: true }); window.addEventListener('resize', queue);
    document.addEventListener('click', function () { setTimeout(queue, 60); });
    setInterval(queue, 600);
    window.hereUpdate = update;
  })();
  $('pvClose').onclick = closePreview;
  // See Example: an example version in an overlay. The content is added later.
  var exFrom = null;
  window.openExample = function (name, n, type) {
    exFrom = document.activeElement;
    var O = CFG.options, txt = (type && O.videoExamples && O.videoExamples[type]) || O.detailsExample || 'Placeholder';
    $('exT').textContent = type ? 'Example ' + type + ' version' : 'Example ' + name.toLowerCase();
    var b = $('exBody'); b.innerHTML = '';
    var TAGC = { VO: 'pill-neutral', Dialogue: 'pill-bad', Action: 'pill-ghost' };
    var pre = document.createElement('div'); pre.className = 'ex-text';
    txt.split('\n').forEach(function (ln, k) {
      var row = document.createElement('div'); row.className = 'ex-line';
      if (!ln) { row.innerHTML = '&nbsp;'; row.className += ' ex-gap'; pre.appendChild(row); return; }
      var m = /^(CONCEPT:|Concept:|Beat \d+:|Under the VO:)(.*)$/.exec(ln);
      if (m) { var h = document.createElement('b'); h.textContent = m[1]; row.appendChild(h); ln = m[2]; }
      ln.split(/(\((?:VO|Dialogue|Action)\))/).forEach(function (p) {
        if (!p) return; var t = /^\((VO|Dialogue|Action)\)$/.exec(p);
        if (t) { var s = document.createElement('span'); s.className = 'pill ex-tag ' + TAGC[t[1]]; s.textContent = p; row.appendChild(s); } else row.appendChild(document.createTextNode(p));
      });
      pre.appendChild(row);
    });
    b.appendChild(pre);
    if (type && (O.formatRules || []).length) {
      var fr = document.createElement('div'); fr.className = 'ex-rules';
      var h2 = document.createElement('h3'); h2.textContent = 'Format rules'; fr.appendChild(h2);
      var ul = document.createElement('ul'); O.formatRules.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); }); fr.appendChild(ul);
      var lg = document.createElement('div'); lg.className = 'ex-legend';
      (O.formatTags || []).forEach(function (t) { var w = document.createElement('span'); w.className = 'ex-lg'; var s = document.createElement('span'); s.className = 'pill ex-tag ' + TAGC[t.tag]; s.textContent = '(' + t.tag + ')'; w.appendChild(s); w.appendChild(document.createTextNode(' ' + t.note)); lg.appendChild(w); });
      fr.appendChild(lg); b.appendChild(fr);
    }
    $('exBack').hidden = false; $('exClose').focus();
  };
  function closeExample() { $('exBack').hidden = true; if (exFrom && exFrom.focus) exFrom.focus(); }
  $('exClose').onclick = closeExample;
  $('exBack').addEventListener('click', function (e) { if (e.target === $('exBack')) closeExample(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('exBack').hidden) closeExample(); });
  $('pvBack').addEventListener('click', function (e) { if (e.target === $('pvBack')) closePreview(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('pvBack').hidden) closePreview(); });
  // Title Case for every action button, so the buttons read the same wherever they are built. Choice chips and cards are answers, not actions, so they keep their own wording.
  var TC_ACTION = 'button.btn, button.team-toggle, .menu button';
  var TC_SKIP = '.chip, .mt-head, .bcard, .acc-head, .fmt-head, .box, .pill, .pl, .pick, .seg, .tip, [aria-pressed]';
  function tcButton(b) {
    if (!b || b.nodeType !== 1 || b.tagName !== 'BUTTON' || !b.matches(TC_ACTION) || b.matches(TC_SKIP)) return;
    var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      if (n.parentNode.closest && n.parentNode.closest('em, small, .pills')) continue;
      var t = n.nodeValue; if (!t || !/[A-Za-z]/.test(t)) continue;
      var core = t.trim(), c = titleCase(core);
      if (c !== core) n.nodeValue = t.replace(core, c);
    }
  }
  // Everything else that is a label rather than a sentence is Title Case too: headings, field labels, option and card titles, tags and table rows.
  // Sentences (ending . ? or !), hints and descriptions keep sentence case.
  var TC_LABEL = 'h1, h2, h3, h4, button[aria-pressed], button > b, .aw b, .hb-top, .label, .lbl, .pick, .pl, th, tr.grp td, tr.total td:first-child, td > b, .mt-head b, .mt-group, .minititle, .display, .tm, .chip, .tip-t, .box-t';
  var TC_KEEP = '.hint, .s, em, small, .ferr, .err, input, textarea, select, pre, code, .tip-i';
  function tcLabel(el) {
    if (!el || el.nodeType !== 1 || !el.matches || !el.matches(TC_LABEL)) return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false), n;
    while ((n = w.nextNode())) {
      var pe = n.parentNode; if (!pe || (pe.closest && pe.closest(TC_KEEP))) continue;
      var t = n.nodeValue; if (!t || !/[A-Za-z]/.test(t)) continue;
      var core = t.trim(); if (!core || /[.?!]$/.test(core) || core.split(/\s+/).length > 9) continue;
      var c = titleCase(core); if (c !== core) n.nodeValue = t.replace(core, c);
    }
  }
  function tcScan(root) {
    if (root && root.nodeType === 3) tcLabel(root.parentNode && root.parentNode.closest ? root.parentNode.closest(TC_LABEL) : null);
    else if (root && root.nodeType === 1) { tcLabel(root); var upL = root.closest && root.closest(TC_LABEL); if (upL && upL !== root) tcLabel(upL); Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll(TC_LABEL) : [], tcLabel); }
    tcScanButtons(root);
  }
  function tcScanButtons(root) {
    if (!root) return;
    if (root.nodeType === 3) { tcButton(root.parentNode && root.parentNode.closest ? root.parentNode.closest('button') : null); return; }
    if (root.nodeType !== 1) return;
    if (root.tagName === 'BUTTON') tcButton(root);
    var up = root.closest && root.closest('button'); if (up && up !== root) tcButton(up);
    Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll('button') : [], tcButton);
  }
  tcScan(ROOT);
  new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      if (m.type === 'characterData') tcScan(m.target);
      else Array.prototype.forEach.call(m.addedNodes, tcScan);
    });
  }).observe(ROOT, { childList: true, subtree: true, characterData: true });
  goTo(1, 'fwd', true);

  $('another').onclick = function () { window.location.reload(); };
  layout();

  // Keep what has been typed. Answers are saved in this browser as people go and put back if the page reloads. There are no drafts to manage.
  // They are cleared once a brief is sent, and "Start a new brief" clears them by hand. Storage can be blocked, so every call is guarded.
  var QB_KEY = 'qbrief.v1.' + String(CFG.email || '').toLowerCase(), QB_TTL = 24 * 3600 * 1000, qbTimer = 0, qbRestoring = false, qbOn = false;
  function qbStore() { try { return window.localStorage; } catch (e) { return null; } }
  function qbClear() { qbOn = false; clearTimeout(qbTimer); var s = qbStore(); try { if (s) s.removeItem(QB_KEY); } catch (e) {} }
  window.qbClear = qbClear;
  function qbFields() {
    var out = {};
    Array.prototype.forEach.call(document.querySelectorAll('#formView input[id], #formView textarea[id]'), function (el) {
      if (el.type === 'file' || el.type === 'button' || el.type === 'submit') return;
      out[el.id] = el.type === 'checkbox' || el.type === 'radio' ? !!el.checked : el.value;
    });
    return out;
  }
  function qbSnapshot(slim) {
    var skip = { ui: 1, els: 1, card: 1, linkEl: 1 };
    var st = JSON.stringify(state, function (k, v) { return skip[k] || (slim && k === 'data') ? undefined : v; });
    return JSON.stringify({ t: Date.now(), email: CFG.email, cur: cur, maxReached: maxReached, state: st, fields: qbFields() });
  }
  function qbSave() {
    if (!qbOn || qbRestoring) return;
    var s = qbStore(); if (!s) return;
    if (!qbDirty()) { try { s.removeItem(QB_KEY); } catch (e) {} return; }
    try { s.setItem(QB_KEY, qbSnapshot(false)); }
    catch (e) { try { s.setItem(QB_KEY, qbSnapshot(true)); } catch (e2) {} }
  }
  function qbQueue() { if (!qbOn) return; clearTimeout(qbTimer); qbTimer = setTimeout(qbSave, 400); }
  function qbDirty() {
    var f = qbFields();
    return !!(state.brands.length || state.formats.length || state.creativeIs || Object.keys(f).some(function (k) { return f[k] && k !== 'deadline'; }));
  }
  function qbWithPreview(o) {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(qbWithPreview); return; }
    if (o.type && o.data && !o.preview) o.preview = 'data:' + o.type + ';base64,' + o.data;
    Object.keys(o).forEach(function (k) { qbWithPreview(o[k]); });
  }
  function qbRestore(fromEdit) {
    var s = qbStore(), raw; if (!fromEdit && !s) return false;
    if (fromEdit) raw = fromEdit; else { try { raw = s.getItem(QB_KEY); } catch (e) { return false; } }
    if (!raw) return false;
    var rec; try { rec = JSON.parse(raw); } catch (e) { if (!fromEdit) qbClear(); return false; }
    if (fromEdit) { rec.cur = 1; rec.maxReached = 6; }
    else if (!rec || rec.email !== CFG.email || Date.now() - rec.t > QB_TTL) { qbClear(); return false; }
    var sv; try { sv = JSON.parse(rec.state); } catch (e) { if (!fromEdit) qbClear(); return false; }
    qbRestoring = true;
    try {
      var stores = ['sections', 'motion', 'product', 'copy', 'resources'];
      Object.keys(sv).forEach(function (k) {
        if (stores.indexOf(k) === -1) { state[k] = sv[k]; return; }
        Object.keys(sv[k] || {}).forEach(function (id) { if (state[k][id]) Object.assign(state[k][id], sv[k][id]); });
      });
      stores.forEach(function (k) { qbWithPreview(state[k]); });
      Object.keys(rec.fields || {}).forEach(function (id) {
        var el = $(id); if (!el) return;
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = !!rec.fields[id]; else el.value = rec.fields[id];
      });
      showTeam();
      chipSync.forEach(function (f) { f(); });
      var ch = $('complianceHint'); if (ch) ch.hidden = state.compliance !== 'No';
      renderNewPersonas(); refreshLibraries(); renderAwareness(); refreshPersonaPickers(); applyAudience();
      sectionSync.forEach(function (f) { f(); });
      layout(); renderReceipt(); try { syncPriority(); syncExistingNote(); renderPredict(); } catch (e) {}
      maxReached = Math.max(1, rec.maxReached || 1);
      goTo(Math.max(1, Math.min(6, rec.cur || 1)), 'fwd', true); updateProgress();
    } catch (e) { qbRestoring = false; if (fromEdit) return false; qbClear(); window.location.reload(); return false; }
    qbRestoring = false;
    return true;
  }
  (function () {
    if (!CFG.email || CFG.blocked) return;
    var note = document.createElement('p'); note.className = 'draftnote'; note.id = 'restoredNote'; note.hidden = true; note.setAttribute('role', 'status');
    note.innerHTML = '<b>Live draft.</b> <span></span>'; note.querySelector('span').textContent = 'We kept your answers from earlier. Use Reset brief in the menu at the top of the form to start again.';
    var nm = $('idNoMsg'); if (nm && nm.parentNode) nm.parentNode.insertBefore(note, nm.nextSibling);
    // The more menu: Preview, Reset brief and (while this is a prototype) test tools. It is self-contained so it moves with the form.
    var mb = $('moreBtn'), mm = $('moreMenu');
    function menuOpen(o) {
      mm.hidden = !o; mb.setAttribute('aria-expanded', o ? 'true' : 'false');
      $('menuList').hidden = false; $('resetAsk').hidden = true;
      if (o) { var f = mm.querySelector('.it:not([hidden])'); if (f) f.focus(); }
    }
    mb.onclick = function (e) { e.stopPropagation(); menuOpen(mm.hidden); };
    document.addEventListener('click', function (e) { if (!mm.hidden && !mm.contains(e.target) && e.target !== mb) menuOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mm.hidden) { menuOpen(false); mb.focus(); } });
    mm.addEventListener('click', function (e) { var t = e.target.closest ? e.target.closest('.it') : null; if (t && t.id !== 'resetBrief') menuOpen(false); });
    // Reset asks once, inline, because a pop-up can be blocked inside the page.
    $('resetBrief').onclick = function () { $('menuList').hidden = true; $('resetAsk').hidden = false; $('resetNo').focus(); };
    $('resetNo').onclick = function () { menuOpen(false); mb.focus(); };
    $('resetYes').onclick = function () { qbClear(); window.location.reload(); };
    // Runs after the form has been built and the team chips shown.
    setTimeout(function () {
      var restored = false;
      var SRC = CFG.edit || CFG.again;
      try { restored = SRC ? qbRestore(SRC.snapshot) : qbRestore(); } catch (e) { restored = false; }
      if (CFG.again) {
        // A new job based on an old one: keep the answers, but ask for a fresh go live date.
        state.tightUrgent = '';
        var dl0 = $('deadline'); if (dl0) { dl0.value = ''; dl0.dispatchEvent(new Event('input', { bubbles: true })); }
        note.innerHTML = '<b>Briefing again from ' + CFG.again.job + '.</b> <span></span>';
        note.querySelector('span').textContent = restored
          ? 'Change what you need and choose a new go live date. Sending creates a new job and leaves the original as it was. Reference images are not copied, so add them again if needed.'
          : 'We could not copy this brief. Go back to My briefs and try again.';
      }
      if (CFG.edit) {
        note.innerHTML = '<b>Editing ' + CFG.edit.job + '.</b> <span></span>';
        note.querySelector('span').textContent = restored
          ? 'Change what you need, then press Send. It updates the same Trello card. Reference images you added before are still on the card.'
          : 'We could not reopen this brief. Go back to My briefs and try again.';
      }
      note.hidden = !restored && !SRC;
      qbOn = !SRC;
      if (CFG.edit) { var sb = $('send'); if (sb) sb.textContent = 'Save changes'; }
      ['input', 'change', 'click'].forEach(function (ev) { document.addEventListener(ev, qbQueue, true); });
      window.addEventListener('pagehide', qbSave);
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') qbSave(); });
    }, 0);
  })();


};
