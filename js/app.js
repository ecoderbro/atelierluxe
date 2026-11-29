// Atelier Luxe - shared script. Contact details and texts come from CFG (js/config.js).
const C = window.CFG,
    $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const enc = encodeURIComponent,
    page = document.body.dataset.page,
    WA = "https://wa.me/" + C.whatsapp;
const qs = k => new URLSearchParams(location.search).get(k) || "";
const src = u => /^(https?:|\/)/i.test(u) ? u : "/" + u; // sheet value -> image path
const abs = u => /^https?:/i.test(u) ? u : location.origin + src(u);
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); // "Leather Jackets" -> leather-jackets
const local = /^(localhost|127\.|192\.168\.)/.test(location.hostname);
const pUrl = id => local ? "/product.html?id=" + enc(id) : "/product/" + enc(id);
const cats = l => [...new Set(l.map(p => p.category).filter(Boolean))];
// ---- Prices (US dollars) and cart. The price per piece depends on the TOTAL pieces of that product (all colours and sizes). ----
const money = n => C.currency + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    nf = n => Number(n).toLocaleString("en-US");
const tiersOf = p => p.tiers || [],
    minQ = p => tiersOf(p).length ? tiersOf(p)[0].qty : 1,
    hasPrice = p => tiersOf(p).length > 0;

function unitFor(p, q) { const t = tiersOf(p); if (!t.length || q < t[0].qty) return 0; let u = 0;
    t.forEach(x => { if (q >= x.qty) u = x.price; }); return u; }
const getCart = () => { try { return JSON.parse(localStorage.getItem("al_cart")) || []; } catch (e) { return []; } };
const badge = () => $$(".cartn").forEach(e => { const n = getCart().reduce((a, x) => a + x.qty, 0);
    e.textContent = n;
    e.hidden = !n; });
const setCart = c => { try { localStorage.setItem("al_cart", JSON.stringify(c)); } catch (e) {}
    badge();
    paintCart(); };
const opts = it => [it.color, it.size ? "Size " + it.size : ""].filter(Boolean).join(", ");

function lines(d) {
    const cart = getCart(),
        tot = {};
    cart.forEach(x => tot[x.id] = (tot[x.id] || 0) + x.qty);
    return cart.map((x, k) => {
        const it = { id: x.id, color: x.color || "", size: x.size || "", qty: x.qty };
        const p = d.products.find(y => y.id === it.id),
            col = p && p.colors.find(c => c.name === it.color),
            q = tot[it.id],
            u = p ? unitFor(p, q) : 0;
        let why = "";
        if (!p || !hasPrice(p) || (p.colors.length && !col) || (p.sizes.length && !p.sizes.includes(it.size))) why = "No longer available. Please remove it.";
        else if (!u) why = `Minimum order for this product is ${nf(minQ(p))} pieces (you have ${nf(q)}).`;
        return { it, k, p, ok: !why, why, unit: u, img: (col && col.images[0]) || (p && p.images[0]) || "", total: why ? 0 : u * it.qty };
    });
}
// Quantity control: - [number] + . wireQty calls cb(key, newNumber)
const qtyCtl = (k, v) => `<div class="qty" data-k="${esc(k)}"><button type="button" data-d="-1" aria-label="Decrease">-</button><input inputmode="numeric" aria-label="Quantity" value="${v}"><button type="button" data-d="1" aria-label="Increase">+</button></div>`;

function wireQty(root, cb, min) {
    $$(".qty", root).forEach(q => {
        const k = q.dataset.k,
            inp = $("input", q);
        const set = n => { n = Math.max(min, Math.min(100000, parseInt(n, 10) || 0));
            inp.value = n;
            cb(k, n); };
        $$("button", q).forEach(b => b.onclick = () => set((parseInt(inp.value, 10) || 0) + (+b.dataset.d)));
        inp.onchange = () => set(inp.value);
        inp.onfocus = () => inp.select();
    });
}
const img = (u, alt, w, h, eager) => `<img src="${esc(src(u))}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.remove()">`;
// If a category square has no picture of its own, use the first product picture of that category instead.
function tfb(i) { const f = i.dataset.fb; if (f) { i.removeAttribute("data-fb");
        i.src = f; } else i.remove(); }

// Catalog: the saved copy shows instantly, fresh data replaces it.
function loadCatalog(cb0) {
    const cb = d => { window.CAT = d;
        fillMenu(d.products);
        cb0(d);
        paintCart(); };
    let c = null;
    try { c = JSON.parse(localStorage.getItem("al_catalog")); } catch (e) {}
    if (c && c.products) cb(c);
    fetch(C.scriptUrl + "?action=catalog").then(r => r.json()).then(d => {
        if (!d.ok) throw 0;
        try { localStorage.setItem("al_catalog", JSON.stringify(d)); } catch (e) {}
        cb(d);
    }).catch(() => { if (!c) cb({ products: [], materials: [] }); });
}

// Header, footer, WhatsApp button
const home = page === "home";
$("#hdr").outerHTML = `<header><div class="bar"><a class="logo" href="/">ATELIER LUXE</a><button class="bg" id="bg" aria-label="Open menu">Menu</button><nav id="nav"><button class="x" id="cl" aria-label="Close menu">&times;</button>${home ? '<span class="cur" aria-current="page">Home</span>' : '<a href="/">Home</a>'}<div class="hs" id="hs"><button class="cb" id="cb" aria-expanded="false" aria-haspopup="true">Leather Wear <span class="chev"></span></button><div class="sub" id="catmenu"></div></div><a href="/materials.html">Materials</a><a href="/contact.html">Contact</a></nav><button class="cartl" id="cartb" aria-label="Open cart">Cart <b class="cartn" hidden>0</b></button></div></header>`;
$("#ftr").innerHTML = `<p><b>ATELIER LUXE</b></p><p>WhatsApp: <a href="${WA}">${esc(C.whatsappDisplay)}</a> · <a href="mailto:${esc(C.email)}">${esc(C.email)}</a></p>`;
document.body.insertAdjacentHTML("beforeend", `<a class="fab" href="${WA}" aria-label="Chat on WhatsApp" target="_blank" rel="noopener">WA</a>`);
// ---- Cart panel: slides in from the right. There is no checkout: the order is sent to us on WhatsApp (or email). ----
document.body.insertAdjacentHTML("beforeend", `<div class="dov" id="cov"></div><aside class="drawer" id="cartp" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Your cart"><div class="dhd"><h2>Your cart</h2><button class="dx" id="cclose" aria-label="Close">&times;</button></div><div class="db" id="cbody"></div><div class="df" id="cfoot"></div></aside>`);

function openCart() { $("#cartp").classList.add("open");
    $("#cov").classList.add("on");
    $("#cartp").setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    paintCart();
    $("#cclose").focus(); }

function closeCart() { $("#cartp").classList.remove("open");
    $("#cov").classList.remove("on");
    $("#cartp").setAttribute("aria-hidden", "true");
    document.body.style.overflow = ""; }
$("#cartb").onclick = openCart;
$("#cclose").onclick = closeCart;
$("#cov").onclick = closeCart;
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#cartp").classList.contains("open")) closeCart(); });

function orderMsg(L, sub) {
    const links = [...new Set(L.map(l => l.p.id))].map(id => location.origin + "/product/" + enc(id));
    return "Hello Atelier Luxe, I would like to place this order:\n" + L.map((l, i) => `${i + 1}. ${l.p.name} (code ${l.p.id})${opts(l.it) ? " - " + opts(l.it) : ""} x${nf(l.it.qty)} @ ${money(l.unit)} = ${money(l.total)}`).join("\n") + `\n\nTotal: ${money(sub)}\n\nProduct links:\n` + links.join("\n");
}

function paintCart() {
    const el = $("#cartp");
    if (!el || !el.classList.contains("open")) return;
    const d = window.CAT,
        body = $("#cbody"),
        foot = $("#cfoot");
    if (!d) { body.innerHTML = '<p class="empty">Loading...</p>';
        foot.innerHTML = ""; return; }
    const L = lines(d);
    if (!L.length) { body.innerHTML = '<p class="empty">Your cart is empty.</p><p style="text-align:center"><a class="btn line" href="/category.html">Browse leather wear</a></p>';
        foot.innerHTML = ""; return; }
    const sub = L.reduce((a, l) => a + l.total, 0),
        bad = L.some(l => !l.ok),
        msg = orderMsg(L.filter(l => l.ok), sub),
        off = bad ? 'aria-disabled="true" style="opacity:.5;pointer-events:none"' : "";
    body.innerHTML = L.map(l => `<div class="line-i"><div class="ph">${l.img ? img(l.img, l.p ? l.p.name : "", 150, 150) : ""}</div><div><h3>${l.p ? `<a href="${pUrl(l.p.id)}">${esc(l.p.name)}</a>` : "Item no longer listed"}</h3>${opts(l.it) ? `<p class="small" style="margin:0">${esc(opts(l.it))}</p>` : ""}${l.ok ? `<span class="pr"><b>${money(l.unit)}</b> per piece</span>` : `<p class="bad-l">${esc(l.why)}</p>`}${l.p ? qtyCtl(l.k, l.it.qty) : ""}<button class="rm" data-r="${l.k}">Remove</button></div></div>`).join("");
  foot.innerHTML = `<div class="tot"><span>Total</span><span>${money(sub)}</span></div><p class="small">${esc(C.shippingNote)} ${esc(C.paymentNote)}</p><div class="btns2"><a class="btn" ${off} href="/checkout.html">Place order</a><a class="btn line" ${off} href="${WA}?text=${enc(msg)}" target="_blank" rel="noopener">Send order on WhatsApp instead</a></div>`;
  wireQty(body, (k, n) => { const c = getCart(); c[+k].qty = n; setCart(c); }, 1);
  $$("[data-r]", body).forEach(b => b.onclick = () => { const c = getCart(); c.splice(+b.dataset.r, 1); setCart(c); });
}
badge();

function fillMenu(l) { $("#catmenu").innerHTML = '<a href="/category.html">All Leather Wear</a>' + cats(l).map(c => `<a href="/category.html?c=${enc(c)}">${esc(c)}</a>`).join(""); }
$("#bg").onclick = () => $("#nav").classList.add("open"); $("#cl").onclick = () => $("#nav").classList.remove("open");
document.addEventListener("click", e => {
  if (e.target.closest("#cb")) { const o = $("#hs").classList.toggle("open"); $("#cb").setAttribute("aria-expanded", o); return; }
  if (!e.target.closest("#hs")) { $("#hs").classList.remove("open"); $("#cb").setAttribute("aria-expanded", "false"); }
});

// Scroll reveal, swipe, zoom
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); } }), { rootMargin: "40px" }) : null;
const reveal = () => $$(".rv:not(.show)").forEach(e => io ? io.observe(e) : e.classList.add("show"));
function swipe(el, l, r) { let x = 0; el.addEventListener("touchstart", e => x = e.touches[0].clientX, { passive: true }); el.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - x; if (d < -40) l(); else if (d > 40) r(); }); }
function zoom(list, i) {
  const o = document.createElement("div"); o.className = "lb"; const m = list.length > 1;
  o.innerHTML = `<button class="cx" aria-label="Close">&times;</button><img alt="">${m ? '<button class="nav prev" aria-label="Previous">&lsaquo;</button><button class="nav next" aria-label="Next">&rsaquo;</button>' : ""}`;
  const show = () => $("img", o).src = src(list[i]), go = d => { i = (i + d + list.length) % list.length; show(); };
  show(); o.onclick = e => { if (e.target === o || e.target.className === "cx") o.remove(); };
  if (m) { $(".prev", o).onclick = () => go(-1); $(".next", o).onclick = () => go(1); swipe(o, () => go(1), () => go(-1)); }
  document.body.appendChild(o);
}
const card = (p, eager) => `<a class="card rv" href="${pUrl(p.id)}"><div class="ph">${p.images[0] ? img(p.images[0], p.name, 400, 500, eager) : ""}</div><div class="cb2"><h3>${esc(p.name)}</h3><p class="cat">${esc(p.category)}</p></div></a>`;

// ---------------- HOME ----------------
if (page === "home") {
  $("#tag").textContent = C.tagline; $("#heroWa").href = WA; $("#heroWa").target = "_blank";
  $("#ctitle").textContent = C.collectionsTitle; $("#cnote").textContent = C.collectionsNote;
  // Hero slider: slides to the next picture every 4 seconds (swipe, dots, and pause on hover)
  window.addEventListener("load", () => {
    const tr = $("#slides"), sl = $$(".slide", tr); if (sl.length < 2) return;
    let i = 0, t; const dots = $("#dots");
    dots.innerHTML = sl.map((_, k) => `<button aria-label="Show picture ${k + 1}"></button>`).join("");
    const go = n => { i = (n + sl.length) % sl.length; tr.style.transform = `translateX(-${i * 100}%)`; $$("button", dots).forEach((b, k) => b.classList.toggle("on", k === i)); };
    const play = () => { clearInterval(t); t = setInterval(() => go(i + 1), 4000); };
    $$("button", dots).forEach((b, k) => b.onclick = () => { go(k); play(); });
    swipe($(".vp"), () => { go(i + 1); play(); }, () => { go(i - 1); play(); });
    $("#hero").addEventListener("mouseenter", () => clearInterval(t)); $("#hero").addEventListener("mouseleave", play);
    go(0); play();
  });
  // Features and "why choose us"
  $("#feats").innerHTML = C.features.map((f, k) => `<div class="feat rv"><div class="fimg"><img src="/images/features/feature-${k + 1}.jpg" alt="${esc(f.title)}" width="400" height="400" loading="lazy" onerror="this.parentNode.remove()"></div><h3 class="ftitle">${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join("");
  $("#wtitle").textContent = C.whyTitle; $("#wgrid").innerHTML = C.why.map(w => `<div><h3 class="wt">${esc(w.title)}</h3><p>${esc(w.text)}</p></div>`).join(""); reveal();
  let counted = false;
  loadCatalog(d => {
    const cs = cats(d.products);
    $("#tiles").innerHTML = cs.length ? cs.map(c => { const f = d.products.find(p => p.category === c && p.images[0]); return `<a class="tile rv" href="/category.html?c=${enc(c)}"><img src="/images/categories/${slug(c)}.jpg" ${f ? `data-fb="${esc(src(f.images[0]))}"` : ""} alt="${esc(c)}" width="600" height="600" loading="lazy" decoding="async" onerror="tfb(this)"><span>${esc(c)}</span></a>`; }).join("") : '<p class="empty">Collections will appear here soon.</p>';
    reveal();
    $("#trust").innerHTML = C.trust.map(t => `<span>${esc(t)}</span>`).join("") + [[d.products.length, "products"], [cs.length, "categories"], [d.materials.length, "materials"]].map(([n, l]) => `<span><b class="cnt" data-n="${n}">${n}</b> ${l}</span>`).join("");
    const run = () => $$(".cnt").forEach(e => { let v = 0, n = +e.dataset.n; const k = setInterval(() => { v += Math.max(1, Math.ceil(n / 30)); if (v >= n) { v = n; clearInterval(k); } e.textContent = v; }, 30); });
    if (io && !counted) { counted = true; new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { run(); ob.disconnect(); } }).observe($("#trust")); }
  });
}

// ---------------- CATEGORY PAGE (with left sidebar, drawer on phones) ----------------
if (page === "category") {
  const c = qs("c"); $("#ct").textContent = c || "All Leather Wear"; document.title = (c || "Leather Wear") + " | Atelier Luxe";
  const side = $("#side"), ov = $("#ov"), openS = () => { side.classList.add("open"); ov.classList.add("on"); }, closeS = () => { side.classList.remove("open"); ov.classList.remove("on"); };
  $("#sbtn").onclick = openS; ov.onclick = closeS;
  loadCatalog(d => {
    const cs = cats(d.products);
    side.innerHTML = `<button class="sx" id="sx" aria-label="Close sidebar">&times;</button><h2>Product categories</h2><a class="top ${c ? "" : "on"}" href="/category.html">Leather Wear</a><div class="sk">${cs.map(x => `<a class="${x === c ? "on" : ""}" href="/category.html?c=${enc(x)}">${esc(x)} <small>(${d.products.filter(p => p.category === x).length})</small></a>`).join("")}</div>`;
    $("#sx").onclick = closeS;
    const l = d.products.filter(p => !c || p.category === c);
    $("#grid").innerHTML = l.map((p, i) => card(p, i < 3)).join(""); $("#empty").hidden = l.length > 0; reveal();
  });
}

// ---------------- PRODUCT PAGE ----------------
if (page === "product") {
  const id = decodeURIComponent((location.pathname.match(/\/product\/([^/]+)/) || [])[1] || qs("id"));
  loadCatalog(d => {
    const p = d.products.find(x => x.id === id), pv = $("#pv");
    if (!p) { pv.innerHTML = '<h1 class="title">Product not found</h1><p>We could not find this product. <a href="/">Back to home</a></p>'; return; }
    document.title = p.name + " | Atelier Luxe";
    ["drawer", "dov"].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
    const link = location.origin + "/product/" + enc(p.id), t = tiersOf(p), long = p.description.length > 280, canBuy = hasPrice(p);
    const waMsg = `Hello Atelier Luxe, I am interested in this product:\nName: ${p.name}\nCode: ${p.id}\nPage: ${link}` + (p.images[0] ? `\nPicture: ${abs(p.images[0])}` : "");
    const waLink = WA + "?text=" + enc(waMsg), mail = `mailto:${C.email}?subject=${enc("Enquiry: " + p.name + " (" + p.id + ")")}&body=${enc(waMsg)}`;
    let ci = 0; const Q = {};   // Q[colour][size] = pieces
    const loadQ = () => { Object.keys(Q).forEach(k => delete Q[k]); getCart().filter(x => x.id === p.id).forEach(x => { (Q[x.color || ""] = Q[x.color || ""] || {})[x.size || ""] = x.qty; }); }; loadQ();
    const col = () => p.colors[ci], cn = () => p.colors.length ? col().name : "", szl = p.sizes.length ? p.sizes : [""];
    const ims = () => (p.colors.length && col().images.length ? col().images : p.images);
    const totalQ = () => Object.values(Q).reduce((a, o) => a + Object.values(o).reduce((b, n) => b + n, 0), 0);
    const tierBox = t.length ? `<div class="tiers">${t.map((x, i) => `<div class="tr"><b>${money(x.price)}</b><span>${i + 1 < t.length ? nf(x.qty) + "-" + nf(t[i + 1].qty - 1) : "&ge; " + nf(x.qty)} pieces</span></div>`).join("")}</div>${t[0].qty > 1 ? `<p class="small">Minimum order: ${nf(t[0].qty)} pieces of this product.</p>` : ""}` : '<p class="note">Contact us on WhatsApp for the price.</p>';
    const btns = `${canBuy ? '<button class="btn js-atc">Add to cart</button>' : ""}<a class="btn ${canBuy ? "line" : "wa"}" href="${waLink}" target="_blank" rel="noopener">Chat on WhatsApp</a>`;
    pv.innerHTML = `<div class="pgrid"><div id="gal"></div><div><a class="tag" href="/category.html?c=${enc(p.category)}">${esc(p.category)}</a><h1 class="pname">${esc(p.name)}</h1>${tierBox}<div id="swb"></div><div id="szb"></div>
<h2 class="sec" style="text-align:left">Description</h2><div class="desc ${long ? "clamp" : ""}" id="ds">${esc(p.description)}</div>${long ? '<button class="more" id="mr">Read more</button>' : ""}
${p.descriptionImage ? `<div class="size"><h2 class="sec" style="text-align:left">Size chart / details</h2><img id="si" src="${esc(src(p.descriptionImage))}" alt="Size chart for ${esc(p.name)}" loading="lazy" onerror="this.parentNode.remove()"></div>` : ""}
<div class="prot"><h3>Shipping and order protection</h3><div class="pi"><b>Shipping</b><span>${esc(C.shippingNote)}</span></div><div class="pi"><b>Payment</b><span>${esc(C.paymentNote)}</span></div><div class="pi"><b>Guaranteed delivery</b><span>${esc(C.guaranteeNote)}</span></div><div class="pi"><b>Refund policy</b><span>${esc(C.refundNote)}</span></div>
<div class="btns2">${btns}<a class="btn line" href="${mail}">Email us</a></div></div></div></div>
${(() => { const same = d.products.filter(x => x.category === p.category && x.id !== p.id); return same.length ? `<h2 class="sec" style="margin-top:36px">More from ${esc(p.category)}</h2><div class="grid" style="margin-top:14px">${same.map(x => card(x)).join("")}</div>` : ""; })()}`;
    $("#stickyBar").hidden = false; $("#stickyBar").innerHTML = btns;
    document.body.insertAdjacentHTML("beforeend", `<div class="dov" id="dov"></div><aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Select variations and quantity"><div class="dhd"><h2>Select variations and quantity</h2><button class="dx" id="dx" aria-label="Close">&times;</button></div><div class="db" id="db"></div><div class="df" id="df"></div></aside>`);
    if ($("#mr")) $("#mr").onclick = () => { $("#ds").classList.toggle("clamp"); $("#mr").textContent = $("#ds").classList.contains("clamp") ? "Read more" : "Show less"; };
    if ($("#si")) $("#si").onclick = () => zoom([p.descriptionImage], 0);

    // Gallery (changes with the chosen colour)
    const drawGal = () => {
      const im = ims(), m = im.length > 1; let i = 0;
      $("#gal").innerHTML = `<div class="main">${im.length ? img(im[0], p.name, 800, 800, true) : ""}${m ? '<button class="nav prev" aria-label="Previous">&lsaquo;</button><button class="nav next" aria-label="Next">&rsaquo;</button>' : ""}</div>${m ? `<div class="thumbs">${im.map((u, k) => `<button data-i="${k}" aria-label="Picture ${k + 1}"><img src="${esc(src(u))}" alt="" width="64" height="64" loading="lazy" onerror="this.parentNode.remove()"></button>`).join("")}</div>` : ""}`;
      const set = n => { i = (n + im.length) % im.length; $("#gal .main img").src = src(im[i]); $$("#gal .thumbs button").forEach(b => b.classList.toggle("on", +b.dataset.i === i)); };
      if (im.length) { $("#gal .main img").onclick = () => zoom(im, i); if (m) { $("#gal .prev").onclick = () => set(i - 1); $("#gal .next").onclick = () => set(i + 1); $$("#gal .thumbs button").forEach(b => b.onclick = () => set(+b.dataset.i)); swipe($("#gal .main"), () => set(i + 1), () => set(i - 1)); $("#gal .thumbs button").classList.add("on"); } }
    };
    const swHtml = () => p.colors.length ? `<p class="cl">Color: <b>${esc(col().name)}</b></p><div class="sw">${p.colors.map((c, i) => `<button data-i="${i}" class="${i === ci ? "on" : ""}" style="background:#ccc;background:${esc(c.code || c.name)}" aria-label="${esc(c.name)}"></button>`).join("")}</div>` : "";
    const pickColor = i => { ci = i; drawSw(); drawGal(); if ($("#drawer").classList.contains("open")) paintDb(); };
    const drawSw = () => { $("#swb").innerHTML = swHtml(); $$("#swb .sw button").forEach(b => b.onclick = () => pickColor(+b.dataset.i)); };
    const drawSz = () => { $("#szb").innerHTML = p.sizes.length ? `<p class="cl">Size:</p><div class="szs">${p.sizes.map(s => `<button class="szc" type="button">${esc(s)}</button>`).join("")}</div>` : ""; $$("#szb .szc").forEach(b => b.onclick = openD); };

    // Variations drawer: slides in from the right. Pieces per size for the chosen colour; price per piece follows the total pieces.
    const dr = $("#drawer"), ov = $("#dov");
    function openD() { if (!canBuy) return; loadQ(); dr.classList.add("open"); ov.classList.add("on"); dr.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; paintDb(); $("#dx").focus(); }
    function closeD() { dr.classList.remove("open"); ov.classList.remove("on"); dr.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }
    $("#dx").onclick = closeD; ov.onclick = closeD; document.addEventListener("keydown", e => { if (e.key === "Escape" && dr.classList.contains("open")) closeD(); });
    const setQ = (s, n) => { const c = cn(); (Q[c] = Q[c] || {})[s] = n; paintSum(); };
    function paintDb() {
      const cur = Q[cn()] || {};
      $("#db").innerHTML = `<div id="dtier"></div>${swHtml().replace('class="sw"', 'class="sw" id="dsw"')}<h3 class="dh3">${p.sizes.length ? "Size" : "Quantity"}</h3><div id="rows">${szl.map(s => `<div class="rowq"><span class="rl">${esc(s || "Pieces")}</span><span class="up"></span>${qtyCtl(s, cur[s] || 0)}</div>`).join("")}</div>`;
      $$("#dsw button").forEach(b => b.onclick = () => pickColor(+b.dataset.i));
      wireQty($("#rows"), setQ, 0); paintSum();
    }
    function paintSum() {
      const tt = totalQ(), min = minQ(p), u = unitFor(p, tt), shown = unitFor(p, Math.max(tt, min)), nx = t.find(x => x.qty > tt);
      $$(".up", $("#db")).forEach(e => e.textContent = money(shown) + " each");
      let hint = ""; if (tt < min) hint = `Minimum order: ${nf(min)} pieces.`; else if (nx) hint = `Order ${nf(nx.qty)} or more pieces to pay ${money(nx.price)} per piece.`;
      $("#dtier").innerHTML = `<div class="tiers sm">${t.map((x, i) => `<div class="tr ${tt >= min && tt >= x.qty && !(t[i + 1] && tt >= t[i + 1].qty) ? "cur" : ""}"><b>${money(x.price)}</b><span>${i + 1 < t.length ? nf(x.qty) + "-" + nf(t[i + 1].qty - 1) : "&ge; " + nf(x.qty)}</span></div>`).join("")}</div>${hint ? `<p class="hint">${esc(hint)}</p>` : ""}`;
      $("#df").innerHTML = `<div class="sr"><span>${nf(tt)} pieces</span><span>${u ? money(u) + " per piece" : ""}</span></div><div class="tot"><span>Subtotal</span><span>${u && tt ? money(u * tt) : "-"}</span></div><span class="err" id="derr" role="alert"></span><div class="btns2"><button class="btn" id="dadd">Add to cart</button></div>`;
      $("#dadd").onclick = () => { if (save()) { closeD(); openCart(); } };
    }
    function save() {
      const tt = totalQ(), err = m => { $("#derr").textContent = m; return false; };
      if (!tt) return err("Please enter a quantity.");
      if (tt < minQ(p)) return err(`Minimum order for this product is ${nf(minQ(p))} pieces.`);
      const c = getCart().filter(x => x.id !== p.id);
      Object.keys(Q).forEach(co => Object.keys(Q[co]).forEach(s => { const n = Q[co][s]; if (n > 0) c.push({ id: p.id, color: co, size: s, qty: n }); }));
      setCart(c); return true;
    }
    $$(".js-atc").forEach(b => b.onclick = openD);
    drawGal(); drawSw(); drawSz();
    $$('script[type="application/ld+json"]').forEach(e => e.remove());
    const ld = document.createElement("script"); ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: p.name, sku: p.id, category: p.category, description: p.description, image: p.images.map(abs), url: link });
    document.head.appendChild(ld); reveal();
  });
}

// ---------------- MATERIALS ----------------
if (page === "materials") {
  loadCatalog(d => { $("#mgrid").innerHTML = d.materials.map(m => `<div class="mcard rv"><div class="ph">${m.images[0] ? img(m.images[0], m.name, 400, 500) : ""}</div><div class="cb2"><h3>${esc(m.name)}</h3><p>${esc(m.short)}</p><a class="btn line" href="/material.html?id=${enc(m.id)}">Learn more</a></div></div>`).join("") || '<p class="empty">Materials will appear here soon.</p>'; reveal(); });
}
if (page === "material") {
  loadCatalog(d => { const m = d.materials.find(x => x.id === qs("id")), v = $("#mv");
    if (!m) { v.innerHTML = '<h1 class="title">Material not found</h1><p><a href="/materials.html">Back to materials</a></p>'; return; }
    document.title = m.name + " | Atelier Luxe";
    v.innerHTML = `<a class="tag" href="/materials.html">Back to materials</a><h1 class="title">${esc(m.name)}</h1><div class="grid m">${m.images.map((u, k) => `<div class="ph" data-k="${k}">${img(u, m.name, 400, 500)}</div>`).join("")}</div><p class="desc" style="margin-top:16px">${esc(m.description)}</p>`;
    $$(".ph", v).forEach(e => e.onclick = () => zoom(m.images, +e.dataset.k)); });
}

// ---------------- CHECKOUT ----------------
if (page === "checkout") {
  let L = [];
  const dg = v => v.replace(/\D/g, "").length;
  const rules = {
    name: v => /^[\p{L}][\p{L} .'\-]{1,59}$/u.test(v) ? "" : "Please enter your full name (letters only).",
    phone: v => /^[0-9+()\s-]+$/.test(v) && dg(v) >= 7 && dg(v) <= 15 ? "" : "Please enter a valid phone number with country code, for example +92 300 1234567.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please enter a valid email address.",
    company: v => v.length <= 80 ? "" : "Company name is too long.",
    address: v => v.length >= 10 ? "" : "Please enter your full address (at least 10 characters).",
    city: v => v.length >= 2 ? "" : "Please enter your city.",
    country: v => v.length >= 2 ? "" : "Please enter your country.",
    postal: v => !v || /^[A-Za-z0-9 -]{3,10}$/.test(v) ? "" : "Please enter a valid postal code."
  };
  const show = (f, msg) => { const w = f.closest(".fld"); w.classList.toggle("bad", !!msg); $(".err", w).textContent = msg; f.setAttribute("aria-invalid", msg ? "true" : "false"); };
  Object.keys(rules).forEach(k => $("#" + k).addEventListener("input", () => show($("#" + k), "")));
  loadCatalog(d => {
    L = lines(d);
    if (!L.length) { $("#f").outerHTML = '<p class="empty">Your cart is empty.</p><p><a class="btn" href="/category.html">Browse leather wear</a></p>'; $("#sum").remove(); return; }
    const sub = L.reduce((a, l) => a + l.total, 0), bad = L.some(l => !l.ok);
    $("#sum").innerHTML = `<h2>Order summary</h2>${L.map(l => `<div class="sr"><span>${esc(l.p ? l.p.name : "Unavailable item")}${opts(l.it) ? " (" + esc(opts(l.it)) + ")" : ""} x${nf(l.it.qty)}${l.ok ? " @ " + money(l.unit) : ""}</span><span>${l.ok ? money(l.total) : "-"}</span></div>`).join("")}<div class="tot"><span>Total</span><span>${money(sub)}</span></div><p class="small">${esc(C.shippingNote)} ${esc(C.paymentNote)}</p>${bad ? '<p class="bad-l">Some items are unavailable or below the minimum quantity. Please review your cart.</p>' : ""}`;
    if (bad) $("#place").disabled = true;
  });
  const fail = msg => { const e = $("#ferr"); e.textContent = msg; e.hidden = false; e.scrollIntoView({ behavior: "smooth", block: "center" }); };
  $("#f").addEventListener("submit", ev => {
    ev.preventDefault(); $("#ferr").hidden = true; let first = null;
    Object.keys(rules).forEach(k => { const f = $("#" + k), m = rules[k](f.value.trim()); show(f, m); if (m && !first) first = f; });
    if (first) { first.closest(".fld").scrollIntoView({ behavior: "smooth", block: "center" }); first.focus({ preventScroll: true }); return; }
    if (!L.length || L.some(l => !l.ok)) return fail("Some items in your cart are unavailable. Please review your cart.");
    const btn = $("#place"); btn.disabled = true; btn.classList.add("busy"); btn.textContent = "Placing order";
    const g = k => $("#" + k).value.trim();
    fetch(C.scriptUrl, { method: "POST", body: JSON.stringify({ customer: { name: g("name"), phone: g("phone"), email: g("email"), company: g("company"), address: g("address"), city: g("city"), country: g("country"), postal: g("postal") }, items: L.map(l => l.it) }) })
      .then(r => r.json()).then(r => { if (!r.ok) throw new Error(r.error); setCart([]); location.href = "/order-success.html?id=" + enc(r.orderId); })
      .catch(e => { btn.disabled = false; btn.classList.remove("busy"); btn.textContent = "Place order"; fail(e && e.message ? e.message : "Could not place the order. Please check your connection and try again."); });
  });
}
if (page === "success") {
  loadCatalog(() => {});
  $("#ok").innerHTML = `<h1 class="title">Thank you, your order is received</h1><p>Your order number is <b>${esc(qs("id"))}</b>.</p><p>${esc(C.paymentNote)}</p><p>Questions? Message us on <a href="${WA}">WhatsApp ${esc(C.whatsappDisplay)}</a> or email <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>.</p><p><a class="btn" href="/category.html">Continue browsing</a></p>`;
}

// ---------------- CONTACT ----------------
if (page === "contact") {
  loadCatalog(() => {});
  $("#cbox").innerHTML = `<a class="btn wa" href="${WA}" target="_blank" rel="noopener">Chat on WhatsApp</a><a class="btn line" href="mailto:${esc(C.email)}">Email us</a><p>WhatsApp: ${esc(C.whatsappDisplay)}<br>Email: ${esc(C.email)}${C.address ? "<br>Address: " + esc(C.address) : ""}</p>`;
}