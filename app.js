(function(){
  "use strict";
  const FIREARMS = ["Pistolety","Rewolwery","Karabiny","Strzelby","PCC / PM"];
  const nf = new Intl.NumberFormat("pl-PL", {maximumFractionDigits:0});
  const grp = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  const money = v => {
    if(!v) return "0 zł";
    const r = Math.round(v*100)/100;
    const [a,b] = String(r).split(".");
    return grp(a) + (b && Number(b) ? "," + b.replace(/0$/,"") : "") + " zł";
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

  const TYPE_TABS = [
    {key:"all", label:"Wszystko"},
    {key:"bron", label:"Broń"},
    {key:"Pistolety", label:"Pistolety"},
    {key:"Rewolwery", label:"Rewolwery"},
    {key:"Karabiny", label:"Karabiny"},
    {key:"Strzelby", label:"Strzelby"},
    {key:"PCC / PM", label:"PCC / PM"},
    {key:"Amunicja", label:"Amunicja"},
    {key:"Miotacze gazu", label:"Miotacze gazu"}
  ];

  const state = {type:"all", cals:new Set(), brands:new Set(), q:"", min:null, max:null, stock:false, promo:false, sort:"rec", shown:24};

  const inType = (it, t) => t === "all" ? true : t === "bron" ? FIREARMS.includes(it.t) : it.t === t;
  const countType = t => DATA.filter(it => inType(it, t)).length;
  const byId = id => DATA.find(x => String(x.id) === String(id));

  /* ---------- tabs ---------- */
  const tabsEl = document.getElementById("tabs");
  tabsEl.innerHTML = TYPE_TABS.map(t =>
    `<button class="tab${t.key===state.type?" active":""}" data-type="${esc(t.key)}">${esc(t.label)}<span class="n">${nf.format(countType(t.key))}</span></button>`
  ).join("");
  tabsEl.addEventListener("click", e => {
    const b = e.target.closest(".tab"); if(!b) return;
    state.type = b.dataset.type; state.promo = false; state.shown = 24;
    tabsEl.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === b));
    render();
  });

  /* ---------- category cards ---------- */
  const pickImg = (t, ids) => {
    for(const id of ids){ const it = byId(id); if(it && it.i) return it.i; }
    const it = DATA.find(x => x.t === t && x.i);
    return it ? it.i : "";
  };
  const cats = [
    {label:"Broń krótka", sub:"pistolety i rewolwery", key:"Pistolety", count:countType("Pistolety")+countType("Rewolwery"), img:pickImg("Pistolety",["1205","1222","1020"])},
    {label:"Karabiny", sub:"centralny i boczny zapłon", key:"Karabiny", count:countType("Karabiny"), img:pickImg("Karabiny",["3512","2249","1148"])},
    {label:"Strzelby", sub:"pompki, boki, samopowtarzalne", key:"Strzelby", count:countType("Strzelby"), img:pickImg("Strzelby",["3393","1225","2430"])},
    {label:"Amunicja", sub:"sportowa, myśliwska, treningowa", key:"Amunicja", count:countType("Amunicja"), img:pickImg("Amunicja",["167","381","700"])}
  ];
  document.getElementById("cats").innerHTML = cats.map(c => `
    <button class="cat" data-cat="${esc(c.key)}">
      <div class="cat-media"><img src="${c.img}" alt="${esc(c.label)}" loading="lazy"></div>
      <div class="cat-body">
        <div><b>${esc(c.label)}</b><br><span>${c.count} produktów</span></div>
        <span class="cat-arrow"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></span>
      </div>
    </button>`).join("");
  document.getElementById("cats").addEventListener("click", e => {
    const b = e.target.closest(".cat"); if(!b) return;
    setType(b.dataset.cat);
    document.getElementById("asortyment").scrollIntoView({behavior:"smooth"});
  });

  function setType(t){
    state.type = t; state.promo = false; state.shown = 24;
    tabsEl.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x.dataset.type === t));
    render();
  }

  /* ---------- brand marquee ---------- */
  const CURATED = ["Glock","Ruger","Česká zbrojovka","SIG Sauer","Beretta","Canik","Daniel Defense","Mossberg","Walther","Heckler & Koch","Fabryka Broni Radom","Benelli","Tikka","Sellier & Bellot","RIO"];
  document.getElementById("brandTrack").innerHTML = CURATED.map(b => `<span>${esc(b)}</span>`).join("");

  /* ---------- filters ---------- */
  const calMap = new Map(), brandMap = new Map();
  DATA.forEach(it => {
    if(it.c && it.c !== "Inne") calMap.set(it.c, (calMap.get(it.c)||0)+1);
    if(it.b) brandMap.set(it.b, (brandMap.get(it.b)||0)+1);
  });
  const cals = [...calMap.entries()].sort((a,b)=>b[1]-a[1]);
  const brands = [...brandMap.entries()].sort((a,b)=>b[1]-a[1]);
  let showAllCals = false;

  function filtersHTML(){
    const calChips = (showAllCals ? cals : cals.slice(0,12)).map(([c,n]) =>
      `<button class="chip${state.cals.has(c)?" on":""}" data-cal="${esc(c)}">${esc(c)}<span class="c">${n}</span></button>`).join("");
    const brandRows = brands.map(([b,n]) =>
      `<label class="brandrow" data-br="${esc(b)}"><input type="checkbox" data-brand="${esc(b)}"${state.brands.has(b)?" checked":""}><span class="br-n">${esc(b)}</span><span class="br-c">${n}</span></label>`).join("");
    return `
      <div class="fgroup">
        <div class="fgroup-head"><b>Kaliber</b>${state.cals.size?`<button data-clear="cals">Wyczyść</button>`:""}</div>
        <div class="chips">${calChips}</div>
        ${cals.length>12?`<button class="more-btn" data-more-cals>${showAllCals?"Zwiń listę":"Pokaż wszystkie ("+cals.length+")"}</button>`:""}
      </div>
      <div class="fgroup">
        <div class="fgroup-head"><b>Marka</b>${state.brands.size?`<button data-clear="brands">Wyczyść</button>`:""}</div>
        <input class="brandsearch" data-brandsearch placeholder="Szukaj marki…">
        <div class="brandlist">${brandRows}</div>
      </div>
      <div class="fgroup">
        <div class="fgroup-head"><b>Cena</b>${(state.min||state.max)?`<button data-clear="price">Wyczyść</button>`:""}</div>
        <div class="price-inputs">
          <input type="number" min="0" placeholder="od" value="${state.min??""}" data-min>
          <span>—</span>
          <input type="number" min="0" placeholder="do" value="${state.max??""}" data-max>
        </div>
      </div>
      <div class="fgroup">
        <div class="fgroup-head"><b>Dostępność</b></div>
        <label class="switch"><span>Tylko w magazynie</span><input type="checkbox" data-stock${state.stock?" checked":""}></label>
      </div>`;
  }

  const fDesktop = document.getElementById("filters");
  const fMobile = document.getElementById("filtersMobile");

  function paintFilters(){
    fDesktop.innerHTML = filtersHTML();
    fMobile.innerHTML = filtersHTML();
    updateFilterBadge();
  }

  document.addEventListener("change", e => {
    const t = e.target;
    if(t.matches("[data-brand]")){
      const b = t.dataset.brand;
      t.checked ? state.brands.add(b) : state.brands.delete(b);
      state.shown = 24; paintFilters(); render();
    }
    if(t.matches("[data-stock]")){
      state.stock = t.checked; state.shown = 24; paintFilters(); render();
    }
  });

  let priceTimer;
  document.addEventListener("input", e => {
    const t = e.target;
    if(t.matches("[data-brandsearch]")){
      const q = t.value.trim().toLowerCase();
      const list = t.parentElement.querySelector(".brandlist");
      [...list.children].forEach(row => {
        row.style.display = row.dataset.br.toLowerCase().includes(q) ? "" : "none";
      });
    }
    if(t.matches("[data-min],[data-max]")){
      clearTimeout(priceTimer);
      priceTimer = setTimeout(() => {
        const a = fDesktop.querySelector("[data-min]"), b = fDesktop.querySelector("[data-max]");
        const m = fMobile.querySelector("[data-min]"), n = fMobile.querySelector("[data-max]");
        const minv = (a.value !== "" ? a.value : m.value) || null;
        const maxv = (b.value !== "" ? b.value : n.value) || null;
        state.min = minv === null ? null : Number(minv);
        state.max = maxv === null ? null : Number(maxv);
        state.shown = 24; render(); updateFilterBadge();
      }, 320);
    }
  });

  document.addEventListener("click", e => {
    const chip = e.target.closest("[data-cal]");
    if(chip){
      const c = chip.dataset.cal;
      state.cals.has(c) ? state.cals.delete(c) : state.cals.add(c);
      state.shown = 24; paintFilters(); render(); return;
    }
    if(e.target.closest("[data-more-cals]")){ showAllCals = !showAllCals; paintFilters(); return; }
    const clr = e.target.closest("[data-clear]");
    if(clr){
      const k = clr.dataset.clear;
      if(k === "cals") state.cals.clear();
      if(k === "brands") state.brands.clear();
      if(k === "price"){ state.min = null; state.max = null; }
      state.shown = 24; paintFilters(); render(); return;
    }
    if(e.target.closest("#openFilters")){
      document.getElementById("drawer").classList.add("open");
      document.body.style.overflow = "hidden";
    }
    if(e.target.closest("[data-close-drawer]")){
      document.getElementById("drawer").classList.remove("open");
      document.body.style.overflow = "";
    }
  });

  function updateFilterBadge(){
    const n = state.cals.size + state.brands.size + (state.stock?1:0) + ((state.min!=null||state.max!=null)?1:0) + (state.promo?1:0);
    const el = document.getElementById("fcount");
    el.textContent = n; el.style.display = n ? "grid" : "none";
  }

  /* ---------- grid ---------- */
  const gridEl = document.getElementById("grid");
  const moreEl = document.getElementById("loadmore");

  function filtered(){
    let arr = DATA.filter(it => {
      if(!inType(it, state.type)) return false;
      if(state.cals.size && !state.cals.has(it.c)) return false;
      if(state.brands.size && !state.brands.has(it.b)) return false;
      if(state.promo && !it.pr) return false;
      if(state.stock && it.av !== 1) return false;
      if(state.min != null || state.max != null){
        if(!it.p) return false;
        if(state.min != null && it.p < state.min) return false;
        if(state.max != null && it.p > state.max) return false;
      }
      if(state.q){
        const hay = (it.n + " " + it.b + " " + it.c + " " + it.t).toLowerCase();
        if(!state.q.split(/\s+/).every(w => hay.includes(w))) return false;
      }
      return true;
    });
    const order = {Pistolety:0, Rewolwery:1, Karabiny:2, Strzelby:3, "PCC / PM":4, Amunicja:5, "Miotacze gazu":6};
    switch(state.sort){
      case "price-asc": arr.sort((a,b)=>(a.p||1e9)-(b.p||1e9)); break;
      case "price-desc": arr.sort((a,b)=>(b.p||0)-(a.p||0)); break;
      case "disc": arr.sort((a,b)=>(b.op?((b.op-b.p)/b.op):0)-(a.op?((a.op-a.p)/a.op):0) || b.p-a.p); break;
      case "name": arr.sort((a,b)=>a.n.localeCompare(b.n,"pl")); break;
      default: arr.sort((a,b)=>(b.pr-a.pr) || ((b.av===1)-(a.av===1)) || (order[a.t]-order[b.t]||0) || a.n.localeCompare(b.n,"pl"));
    }
    return arr;
  }

  function card(it){
    const disc = it.op && it.p ? Math.round((it.op-it.p)/it.op*100) : 0;
    const inStock = it.av === 1;
    return `<article class="card" data-id="${it.id}">
      <div class="card-media" data-open="${it.id}">
        ${it.pr && disc>0 ? `<span class="badge">−${disc}%</span>` : ""}
        <img src="${it.i}" alt="${esc(it.n)}" loading="lazy" referrerpolicy="no-referrer">
      </div>
      <div class="card-body">
        <div class="card-brand">${esc(it.b)}</div>
        <div class="card-name" data-open="${it.id}">${esc(it.n)}</div>
        <div class="card-meta">
          <span class="tag">${esc(it.c)}</span>
          ${it.av!==null ? `<span class="stock${inStock?"":" out"}"><i></i>${inStock?"W magazynie":"Na zamówienie"}</span>` : `<span class="stock out"><i></i>Zapytaj o dostępność</span>`}
        </div>
        <div class="card-foot">
          <div class="price${it.p?"":" ask"}">${it.p ? money(it.p)+(it.op?`<s>${money(it.op)}</s>`:"") : "Cena w salonie"}</div>
          <button class="reserve" data-open="${it.id}">Zarezerwuj</button>
        </div>
      </div>
    </article>`;
  }

  function render(){
    const arr = filtered();
    document.getElementById("totalCount").textContent = nf.format(arr.length);
    const slice = arr.slice(0, state.shown);
    gridEl.innerHTML = slice.length ? slice.map(card).join("") :
      `<div class="empty" style="grid-column:1/-1">
        <b>Brak produktów dla tych filtrów</b>
        <p>Spróbuj poluzować kryteria albo zajrzyj do całego asortymentu.</p>
        <button class="btn btn-dark" id="resetAll">Wyczyść filtry</button>
      </div>`;
    const rest = arr.length - slice.length;
    moreEl.innerHTML = rest > 0
      ? `<button class="btn btn-outline" id="moreBtn">Pokaż więcej</button><div class="lm-info">Pokazano ${slice.length} z ${nf.format(arr.length)}</div>`
      : (arr.length ? `<div class="lm-info">Pokazano wszystkie ${nf.format(arr.length)} produktów</div>` : "");
    const rb = document.getElementById("resetAll");
    if(rb) rb.onclick = resetAll;
    const mb = document.getElementById("moreBtn");
    if(mb) mb.onclick = () => { state.shown += 24; render(); };
    paintActive();
  }

  function paintActive(){
    const box = document.getElementById("activeFilters");
    const items = [];
    if(state.promo) items.push(["promo","Tylko promocje"]);
    state.cals.forEach(c => items.push(["cal:"+c,"Kaliber: "+c]));
    state.brands.forEach(b => items.push(["br:"+b,"Marka: "+b]));
    if(state.min!=null || state.max!=null) items.push(["price", "Cena: " + (state.min!=null?money(state.min):"od 0") + " – " + (state.max!=null?money(state.max):"bez limitu")]);
    if(state.stock) items.push(["stock","Tylko w magazynie"]);
    box.innerHTML = items.length
      ? items.map(([k,l]) => `<span class="af">${esc(l)}<button data-af="${esc(k)}">×</button></span>`).join("") + `<button class="af-clear" id="afClear">Wyczyść wszystko</button>`
      : "";
    document.querySelectorAll("[data-af]").forEach(b => b.onclick = () => {
      const k = b.dataset.af;
      if(k === "promo") state.promo = false;
      else if(k === "stock") state.stock = false;
      else if(k === "price"){ state.min = null; state.max = null; }
      else if(k.startsWith("cal:")) state.cals.delete(k.slice(4));
      else if(k.startsWith("br:")) state.brands.delete(k.slice(3));
      state.shown = 24; paintFilters(); render();
    });
    const ac = document.getElementById("afClear");
    if(ac) ac.onclick = resetAll;
  }

  function resetAll(){
    state.type = "all"; state.cals.clear(); state.brands.clear(); state.q = "";
    state.min = null; state.max = null; state.stock = false; state.promo = false; state.shown = 24;
    document.getElementById("q").value = "";
    document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x.dataset.type === "all"));
    paintFilters(); render();
  }

  /* ---------- search & sort ---------- */
  const qEl = document.getElementById("q");
  let qTimer;
  qEl.addEventListener("input", () => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { state.q = qEl.value.trim().toLowerCase(); state.shown = 24; render(); }, 200);
  });
  document.getElementById("sort").addEventListener("change", e => {
    state.sort = e.target.value; state.shown = 24; render();
  });
  const mn = document.getElementById("mobilenav");
  document.getElementById("menuBtn").onclick = () => mn.classList.toggle("open");
  mn.querySelectorAll("a").forEach(a => a.addEventListener("click", () => mn.classList.remove("open")));
  document.getElementById("searchJump").onclick = () => {
    document.getElementById("asortyment").scrollIntoView({behavior:"smooth"});
    setTimeout(() => qEl.focus(), 420);
  };
  document.getElementById("allPromos").onclick = e => {
    e.preventDefault();
    state.promo = true; state.type = "all"; state.shown = 24;
    document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x.dataset.type === "all"));
    paintFilters(); render();
    document.getElementById("asortyment").scrollIntoView({behavior:"smooth"});
  };

  /* ---------- nav type links ---------- */
  document.querySelectorAll("[data-nav-type]").forEach(a => {
    a.addEventListener("click", () => {
      setType(a.dataset.navType);
      if(a.dataset.navType === "all") resetAll();
    });
  });

  /* ---------- promo cards ---------- */
  const promoItems = DATA.filter(x => x.pr && x.op && x.i)
    .map(x => ({...x, d:(x.op - x.p)/x.op}))
    .sort((a,b)=> b.d - a.d)
    .slice(0,4);
  document.getElementById("promoTrack").innerHTML = promoItems.map(it => `
    <article class="pcard" data-open="${it.id}">
      <div class="pcard-media">
        <span class="badge">−${Math.round(it.d*100)}%</span>
        <img src="${it.i}" alt="${esc(it.n)}" loading="lazy" referrerpolicy="no-referrer">
      </div>
      <div class="pcard-body">
        <div class="card-brand">${esc(it.b)}</div>
        <div class="pname">${esc(it.n)}</div>
        <div class="pcard-price"><b>${money(it.p)}</b><s>${money(it.op)}</s></div>
      </div>
    </article>`).join("");

  /* ---------- modal ---------- */
  const overlay = document.getElementById("overlay");
  const mImg = document.getElementById("mImg"), mBrand = document.getElementById("mBrand"), mTitle = document.getElementById("mTitle"),
        mTags = document.getElementById("mTags"), mPrice = document.getElementById("mPrice"), mOld = document.getElementById("mOld"),
        mSave = document.getElementById("mSave"), mDesc = document.getElementById("mDesc"), mMail = document.getElementById("mMail");

  function openModal(it){
    const disc = it.op && it.p ? Math.round((it.op-it.p)/it.op*100) : 0;
    mImg.src = it.i.replace("_500_500","_1000_1000");
    mImg.alt = it.n;
    mBrand.textContent = it.b;
    mTitle.textContent = it.n;
    mTags.innerHTML = `<span class="tag">${esc(it.c)}</span><span class="tag">${esc(it.t)}</span>` +
      (it.av===1 ? `<span class="tag" style="color:var(--ok);border-color:#CDE0D1;background:#F1F7F2">W magazynie</span>` : "");
    mPrice.textContent = it.p ? money(it.p) : "Cena w salonie";
    mOld.textContent = it.op && it.p ? money(it.op) : "";
    mOld.style.display = it.op && it.p ? "" : "none";
    mSave.textContent = disc > 0 ? `oszczędzasz ${money(it.op-it.p)}` : "";
    mSave.style.display = disc > 0 ? "" : "none";
    if(it.t === "Amunicja"){
      mDesc.textContent = "Amunicja z bieżącej oferty salonu. Sprzedaż i wydanie wyłącznie na miejscu w Kielcach, po okazaniu pozwolenia na broń.";
    } else if(it.t === "Miotacze gazu"){
      mDesc.textContent = "Miotacz gazu dostępny od ręki — bez pozwolenia na broń. Wydajemy na miejscu w salonie w Kielcach, po okazaniu dowodu osobistego.";
    } else {
      mDesc.textContent = "Model z oferty salonu Absolutus w Kielcach. Rezerwacja jest bezpłatna — potwierdzimy dostępność, przygotujemy broń i komplet dokumentów do odbioru.";
    }
    mMail.href = "mailto:info@absolutus.pl?subject=" + encodeURIComponent("Zapytanie: " + it.n);
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeModal(){
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }
  document.addEventListener("click", e => {
    const op = e.target.closest("[data-open]");
    if(op){
      const it = byId(op.dataset.open);
      if(!it) return;
      if(window.openProductWindow && window.openProductWindow(it)) return;
      openModal(it);
    }
  });
  document.getElementById("mClose").onclick = closeModal;
  overlay.addEventListener("click", e => { if(e.target === overlay) closeModal(); });
  document.addEventListener("keydown", e => {
    if(e.key === "Escape"){ closeModal(); document.getElementById("drawer").classList.remove("open"); document.body.style.overflow = ""; }
  });

  /* ---------- header ---------- */
  const header = document.getElementById("header");
  addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 8), {passive:true});

  paintFilters();
  render();
})();
