(function(){
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const grp = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  const money = v => {
    if(!v) return "";
    const r = Math.round(v*100)/100;
    const [a,b] = String(r).split(".");
    return grp(a) + (b && Number(b) ? "," + b : "") + " zł";
  };
  const fire = ["Pistolety","Rewolwery","Karabiny","Strzelby","PCC / PM"];

  window.buildProductBody = function(it, opts){
    opts = opts || {};
    const links = !!opts.links;
    const disc = it.op && it.p ? Math.round((it.op - it.p)/it.op*100) : 0;
    const gal = (it.g && it.g.length ? it.g : [it.i]).filter(Boolean);
    const cal = it.c && it.c !== "Inne" ? it.c : "";
    const type = it.t === "Amunicja" ? "Amunicja" : it.t;
    const avail = it.av === 1
      ? '<span class="tag stock">W magazynie</span>'
      : it.av === 0 ? '<span class="tag stock out">Na zamówienie</span>' : '<span class="tag">Zapytaj o dostępność</span>';
    const priceHTML = it.p
      ? `<b>${money(it.p)}</b>${it.op ? `<s>${money(it.op)}</s>` : ""}${disc>0 ? `<span class="psave">−${disc}%</span>` : ""}`
      : `<span class="ask">Cena w salonie</span>`;
    const desc = (it.d && it.d.length > 40)
      ? it.d.split(/\n{2,}/).map(p => `<p>${esc(p.trim())}</p>`).join("")
      : `<p>Model z oferty salonu Absolutus w Kielcach. Szczegóły, konfigurację i dostępność potwierdzimy telefonicznie lub w salonie.</p>`;
    const specs = (it.s && it.s.length ? it.s : []).filter(r => r[0] && r[1]);
    if(!specs.length){
      if(cal) specs.push(["Kaliber", cal]);
      specs.push(["Rodzaj", type]);
      if(it.b) specs.push(["Producent", it.b]);
    }
    const mailSubject = encodeURIComponent("Zapytanie: " + it.n);
    const thumbHTML = gal.map((u,i) =>
      `<button class="pthumb${i===0?" on":""}" data-img="${esc(u)}" aria-label="Zdjęcie ${i+1}"><img src="${esc(u)}" alt="${esc(it.n)} — zdjęcie ${i+1}" loading="lazy" onerror="this.style.visibility='hidden'"></button>`
    ).join("");

    return `
<header class="phead">
  <div class="pwrap">
    <div>
      <div class="pbrandname">ABSOLUTUS</div>
      <div class="pbrandsub">Salon strzelecko-myśliwski · Kielce</div>
    </div>
    <a class="phone" href="tel:+48413617021">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5c0 8.3 6.7 15 15 15v-3.2l-4.2-1.4-1.9 2a12 12 0 0 1-6.3-6.3l2-1.9L7.2 5H4Z"/></svg>
      41 361 70 21
    </a>
  </div>
</header>

<div class="pwrap">
  <nav class="crumbs">${links ? '<a href="index.html">Strona główna</a><span>/</span><a href="index.html#asortyment">Asortyment</a><span>/</span>' : 'Strona główna<span>/</span>Asortyment<span>/</span>'}${esc(type)}</nav>

  <div class="pgrid">
    <div class="pmedia">
      <div class="pmain">
        ${disc>0 ? `<span class="pbadge">−${disc}%</span>` : ""}
        <img id="pmainImg" src="${esc(gal[0]||"")}" alt="${esc(it.n)}" referrerpolicy="no-referrer">
      </div>
      ${gal.length>1 ? `<div class="pthumbs">${thumbHTML}</div>` : ""}
    </div>

    <div class="pinfo">
      <div class="pbrand">${esc(it.b)}</div>
      <h1>${esc(it.n)}</h1>
      <div class="ptags">
        ${cal ? `<span class="tag">${esc(cal)}</span>` : ""}
        <span class="tag">${esc(type)}</span>
        ${avail}
      </div>
      <div class="pprice">${priceHTML}</div>
      <div class="pactions">
        <a class="btn btn-accent" href="tel:+48413617021">Zarezerwuj — zadzwoń</a>
        <a class="btn btn-ghost" href="mailto:info@absolutus.pl?subject=${mailSubject}">Zapytaj mailem</a>
      </div>
      <div class="pnote">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/></svg>
        <span>Rezerwacja jest bezpłatna i nie zobowiązuje do zakupu. Broń wydajemy w salonie w Kielcach po okazaniu pozwolenia i dowodu osobistego.</span>
      </div>
      <div class="pmetas">
        <div><div class="k">Kaliber</div><div class="v">${esc(cal || "—")}</div></div>
        <div><div class="k">Rodzaj</div><div class="v">${esc(type)}</div></div>
        <div><div class="k">Producent</div><div class="v">${esc(it.b)}</div></div>
        <div><div class="k">Dostępność</div><div class="v">${it.av===1?"W magazynie":it.av===0?"Na zamówienie":"Do potwierdzenia"}</div></div>
      </div>
    </div>
  </div>

  <div class="pcols">
    <section class="pblock">
      <h2>Opis</h2>
      <div class="pdesc">${desc}</div>
    </section>
    <section class="pblock">
      <h2>Dane techniczne</h2>
      <table class="pspecs"><tbody>
        ${specs.map(([k,v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join("")}
      </tbody></table>
    </section>
  </div>
</div>

<footer class="pfoot">
  <div class="pwrap">
    <div>
      <b>P.H.U. Absolutus Sp.j.</b>
      ul. Sandomierska 322, 25-330 Kielce · pn–pt 9:00–17:00, sb 10:00–14:00 · tel. +48 41 361 70 21
    </div>
    <div class="pactions2">
      ${opts.closeBtn === false ? "" : '<button class="pclose" type="button" data-close-win>Zamknij kartę</button>'}
      <a class="btn btn-dark btn-sm" href="tel:+48413617021">Zarezerwuj — zadzwoń</a>
    </div>
  </div>
</footer>`;
  };

  window.bindProductPage = function(root){
    const scope = root || document;
    const main = scope.querySelector("#pmainImg");
    scope.querySelectorAll(".pthumb").forEach(t => {
      t.addEventListener("click", () => {
        scope.querySelectorAll(".pthumb").forEach(x => x.classList.remove("on"));
        t.classList.add("on");
        if(main) main.src = t.dataset.img;
      });
    });
    const close = scope.querySelector("[data-close-win]");
    if(close) close.addEventListener("click", () => { try{ window.close(); }catch(e){} });
  };

  window.openProductWindow = function(it){
    const w = window.open("", "_blank", "width=1180,height=860,menubar=no,toolbar=no,location=no,status=no");
    if(!w) return false;
    const head = document.head.innerHTML;
    const doc = `<!doctype html><html lang="pl"><head>${head}<style>${(window.PRODUCT_CSS||"")}</style></head><body class="pbody">${window.buildProductBody(it, {links:false, closeBtn:true})}</body></html>`;
    w.document.open();
    w.document.write(doc);
    w.document.close();
    try{ w.document.title = it.n + " — Absolutus"; }catch(e){}
    try{ w.focus(); }catch(e){}
    setTimeout(() => { try{ window.bindProductPage(w.document); }catch(e){} }, 120);
    return true;
  };
})();
