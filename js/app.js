// Atelier Luxe app.js, version 20261209a (search this text in the file to check you have the newest one)
// Atelier Luxe - shared script. Contact details and texts come from CFG (js/config.js).
const C = window.CFG, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const enc = encodeURIComponent, page = document.body.dataset.page, WA = "https://wa.me/" + C.whatsapp;
const qs = k => new URLSearchParams(location.search).get(k) || "";
const src = u => /^(https?:|\/)/i.test(u) ? u : "/" + u;                    // sheet value -> image path
const abs = u => /^https?:/i.test(u) ? u : location.origin + src(u);
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); // "Leather Jackets" -> leather-jackets
const local = /^(localhost|127\.|192\.168\.)/.test(location.hostname);
const pUrl = id => local ? "/product.html?id=" + enc(id) : "/product/" + enc(id);
const cats = l => [...new Set(l.map(p => p.category).filter(Boolean))];
// ---- Prices (US dollars) and cart. The price per piece depends on the TOTAL pieces of that product (all colours and sizes). ----
const money = n => C.currency + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), nf = n => Number(n).toLocaleString("en-US");
const tiersOf = p => p.tiers || [], minQ = p => tiersOf(p).length ? tiersOf(p)[0].qty : 1, hasPrice = p => tiersOf(p).length > 0;
function unitFor(p, q) { const t = tiersOf(p); if (!t.length || q < t[0].qty) return 0; let u = 0; t.forEach(x => { if (q >= x.qty) u = x.price; }); return u; }
const getCart = () => { try { return JSON.parse(localStorage.getItem("al_cart")) || []; } catch (e) { return []; } };
const badge = () => { const n = getCart().reduce((a, x) => a + x.qty, 0); $$(".cartn").forEach(e => { e.textContent = n; e.hidden = !n; }); const b = $("#cartb"); if (b) b.hidden = !n; }; // the Cart button only shows when the cart has items
const setCart = c => { try { localStorage.setItem("al_cart", JSON.stringify(c)); } catch (e) {} badge(); paintCart(); };
const opts = it => [it.color, it.size ? "Size " + it.size : ""].filter(Boolean).join(", ");
function lines(d) {
  const cart = getCart(), tot = {}; cart.forEach(x => tot[x.id] = (tot[x.id] || 0) + x.qty);
  return cart.map((x, k) => { const it = { id: x.id, color: x.color || "", size: x.size || "", qty: x.qty };
    const p = d.products.find(y => y.id === it.id), col = p && p.colors.find(c => c.name === it.color), q = tot[it.id], u = p ? unitFor(p, q) : 0; let why = "";
    if (!p || !hasPrice(p) || (p.colors.length && !col) || (p.sizes.length && !p.sizes.includes(it.size))) why = "No longer available. Please remove it.";
    else if (!u) why = `Minimum order for this product is ${nf(minQ(p))} pieces (you have ${nf(q)}).`;
    return { it, k, p, ok: !why, why, unit: u, img: (col && col.images[0]) || (p && p.images[0]) || "", total: why ? 0 : u * it.qty }; });
}
// Quantity control: - [number] + . wireQty calls cb(key, newNumber)
const qtyCtl = (k, v) => `<div class="qty" data-k="${esc(k)}"><button type="button" data-d="-1" aria-label="Decrease">-</button><input inputmode="numeric" aria-label="Quantity" value="${v}"><button type="button" data-d="1" aria-label="Increase">+</button></div>`;
function wireQty(root, cb, min) { $$(".qty", root).forEach(q => { const k = q.dataset.k, inp = $("input", q);
  const set = n => { n = Math.max(min, Math.min(100000, parseInt(n, 10) || 0)); inp.value = n; cb(k, n); };
  $$("button", q).forEach(b => b.onclick = () => set((parseInt(inp.value, 10) || 0) + (+b.dataset.d)));
  inp.onchange = () => set(inp.value); inp.onfocus = () => inp.select(); }); }
const img = (u, alt, w, h, eager) => `<img src="${esc(src(u))}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.remove()">`;
// If a category square has no picture of its own, use the first product picture of that category instead.
function tfb(i) { const f = i.dataset.fb; if (f) { i.removeAttribute("data-fb"); i.src = f; } else i.remove(); }

// Catalog: the saved copy shows instantly, fresh data replaces it.
function loadCatalog(cb0) {
  const cb = d => { window.CAT = d; fillMenu(d.products); common(d); cb0(d); paintCart(); };
  let c = null, raw = ""; try { raw = localStorage.getItem("al_catalog") || ""; c = JSON.parse(raw); } catch (e) {}
  const had = !!(c && c.products);
  if (had) cb(c);
  fetch(C.scriptUrl + "?action=catalog").then(r => r.json()).then(d => {
    if (!d.ok) throw 0; const fresh = JSON.stringify(d); try { localStorage.setItem("al_catalog", fresh); } catch (e) {}
    if (!had || fresh !== raw) cb(d);   // FIX: draw the page again only when the sheet really changed (before, every visit drew it twice and it blinked)
  }).catch(() => { if (!had) cb({ products: [], materials: [] }); });
}

// Header, footer, WhatsApp button
const home = page === "home";
// Canonical address for pages whose address carries a query (category, material), so Google counts one version only
if (page === "category" || page === "material") {
  const q = new URLSearchParams(); (page === "category" ? ["c", "sec"] : ["id"]).forEach(k => { if (qs(k)) q.set(k, qs(k)); });
  if (page === "category" && parseInt(qs("page"), 10) > 1) q.set("page", parseInt(qs("page"), 10));
  let cl = $('link[rel="canonical"]'); if (!cl) { cl = document.createElement("link"); cl.rel = "canonical"; document.head.appendChild(cl); }
  cl.href = "https://www.atelierluxe.live/" + page + ".html" + (q.toString() ? "?" + q : "");
}
$("#hdr").outerHTML = `<header><div class="bar"><a class="logo" href="/">ATELIER LUXE</a><div class="hr"><nav id="nav"><button class="x" id="cl" aria-label="Close menu">&times;</button>${home ? '<span class="cur" aria-current="page">Home</span>' : '<a href="/">Home</a>'}<div class="hs" id="hs"><button class="cb" id="cb" aria-expanded="false" aria-haspopup="true">Leather Wear <span class="chev"></span></button><div class="sub" id="catmenu" data-nosnippet></div></div><a href="/unit.html">Our Unit</a><a href="/materials.html">Materials</a><a href="/contact.html">Contact</a></nav><a class="qbtn" href="/quote.html"><span class="ql">Request Quote</span><span class="qs">Quote</span></a><button class="cartl" id="cartb" aria-label="Open cart" hidden>Cart <b class="cartn">0</b></button><button class="bg" id="bg" aria-label="Open menu">Menu</button></div></div></header>`;
const S = window.SITE || {}, addr = S.address || C.address || "", mapUrl = S.mapUrl || (addr ? "https://www.google.com/maps/search/?api=1&query=" + enc(addr) : "");
$("#ftr").innerHTML = `<div class="fi"><div><a class="flogo" href="/">ATELIER LUXE</a><p class="slogan">${esc(S.slogan || "Leather goods for B2B buyers.")}</p><p class="fa">${esc(S.about || "")}</p></div>
<div><h3>Quick links</h3><a href="/">Home</a><a href="/category.html">Leather Wear</a><a href="/unit.html">Our Unit</a><a href="/materials.html">Materials</a><a href="/quote.html">Request Quote</a><a href="/contact.html">Contact</a></div>
<div><h3>B2B and policies</h3><a href="/policies.html#b2b">B2B orders</a><a href="/policies.html#shipping">Shipping and delivery</a><a href="/policies.html#payment">Payment</a><a href="/policies.html#refunds">Refunds and returns</a><a href="/policies.html#privacy">Privacy</a></div>
<div><h3>Contact</h3><a href="${WA}" target="_blank" rel="noopener">WhatsApp: ${esc(C.whatsappDisplay)}</a><a href="mailto:${esc(C.email)}">${esc(C.email)}</a>${addr ? `<p class="floc">Location: ${esc(addr)}</p><a href="${esc(mapUrl)}" target="_blank" rel="noopener">View on Google Maps</a>` : ""}${S.hours ? `<p class="floc">${esc(S.hours)}</p>` : ""}${(S.social || []).map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`).join("")}</div></div>
<div class="fbar"><span>&copy; ${new Date().getFullYear()} ATELIER LUXE. All rights reserved.</span><span>${esc(S.bar || "")}</span></div>`;
document.body.insertAdjacentHTML("beforeend", `<a class="fab" href="${WA}" aria-label="Chat on WhatsApp" target="_blank" rel="noopener">WA</a>`);
// ---- Cart panel: slides in from the right. There is no checkout: the order is sent to us on WhatsApp (or email). ----
document.body.insertAdjacentHTML("beforeend", `<div class="dov" id="cov"></div><aside class="drawer" id="cartp" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Your cart"><div class="dhd"><h2>Your cart</h2><button class="dx" id="cclose" aria-label="Close">&times;</button></div><div class="db" id="cbody"></div><div class="df" id="cfoot"></div></aside>`);
function openCart() { $("#cartp").classList.add("open"); $("#cov").classList.add("on"); $("#cartp").setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; paintCart(); $("#cclose").focus(); }
function closeCart() { $("#cartp").classList.remove("open"); $("#cov").classList.remove("on"); $("#cartp").setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }
$("#cartb").onclick = openCart; $("#cclose").onclick = closeCart; $("#cov").onclick = closeCart;
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#cartp").classList.contains("open")) closeCart(); });
function orderMsg(L, sub) {
  const links = [...new Set(L.map(l => l.p.id))].map(id => location.origin + "/product/" + enc(id));
  return "Hello Atelier Luxe, I would like to place this order:\n" + L.map((l, i) => `${i + 1}. ${l.p.name} (code ${l.p.id})${opts(l.it) ? " - " + opts(l.it) : ""} x${nf(l.it.qty)} @ ${money(l.unit)} = ${money(l.total)}`).join("\n") + `\n\nTotal: ${money(sub)}\n\nProduct links:\n` + links.join("\n");
}
function paintCart() {
  const el = $("#cartp"); if (!el || !el.classList.contains("open")) return;
  const d = window.CAT, body = $("#cbody"), foot = $("#cfoot");
  if (!d) { body.innerHTML = '<p class="empty">Loading...</p>'; foot.innerHTML = ""; return; }
  const L = lines(d);
  if (!L.length) { body.innerHTML = '<p class="empty">Your cart is empty.</p><p style="text-align:center"><a class="btn line" href="/category.html">Browse leather wear</a></p>'; foot.innerHTML = ""; return; }
  const sub = L.reduce((a, l) => a + l.total, 0), bad = L.some(l => !l.ok), msg = orderMsg(L.filter(l => l.ok), sub), off = bad ? 'aria-disabled="true" style="opacity:.5;pointer-events:none"' : "";
  body.innerHTML = L.map(l => `<div class="line-i"><div class="ph">${l.img ? img(l.img, l.p ? l.p.name : "", 150, 150) : ""}</div><div><h3>${l.p ? `<a href="${pUrl(l.p.id)}">${esc(l.p.name)}</a>` : "Item no longer listed"}</h3>${opts(l.it) ? `<p class="small" style="margin:0">${esc(opts(l.it))}</p>` : ""}${l.ok ? `<span class="pr"><b>${money(l.unit)}</b> per piece</span>` : `<p class="bad-l">${esc(l.why)}</p>`}${l.p ? qtyCtl(l.k, l.it.qty) : ""}<button class="rm" data-r="${l.k}">Remove</button></div></div>`).join("");
  foot.innerHTML = `<div class="tot"><span>Total</span><span>${money(sub)}</span></div><p class="small">${esc(C.shippingNote)} ${esc(C.paymentNote)}</p><div class="btns2"><a class="btn" ${off} href="/checkout.html">Place order</a><a class="btn line" ${off} href="${WA}?text=${enc(msg)}" target="_blank" rel="noopener">Send order on WhatsApp instead</a></div>`;
  wireQty(body, (k, n) => { const c = getCart(); c[+k].qty = n; setCart(c); }, 1);
  $$("[data-r]", body).forEach(b => b.onclick = () => { const c = getCart(); c.splice(+b.dataset.r, 1); setCart(c); });
}
badge();

// Menu sections (Men, Women, Sandals ...) come from the "Section" column of the Products tab.
const secMatch = (p, sec) => !sec || (sec === "_none" ? !p.section : p.section === sec);
const catLink = (c, sec) => "/category.html?c=" + enc(c) + (sec ? "&sec=" + enc(sec) : "");
function columns(l) {
  const order = ((window.HOME && window.HOME.menuSectionOrder) || []).map(x => String(x).toLowerCase());
  const secs = [...new Set(l.map(p => p.section).filter(Boolean))].sort((a, b) => { const ia = order.indexOf(a.toLowerCase()), ib = order.indexOf(b.toLowerCase()); return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib); });
  const cols = secs.map(x => ({ title: x, sec: x, link: "/category.html?sec=" + enc(x), list: l.filter(p => p.section === x) })), rest = l.filter(p => !p.section);
  if (cols.length && rest.length) cols.push({ title: "More", sec: "_none", link: "/category.html?sec=_none", list: rest });
  if (!cols.length) cols.push({ title: "Leather Wear", sec: "", link: "/category.html", list: l });
  return cols;
}
function fillMenu(l) {
  $("#catmenu").innerHTML = `<div class="mega">${columns(l).map(col => { const cs = cats(col.list); return `<div class="mcol"><a class="mh" href="${col.link}"><span>${esc(col.title)}</span><small data-t="${col.list.length} products · ${cs.length} categories"></small></a>${cs.map(x => `<a class="mi" href="${catLink(x, col.sec)}"><span>${esc(x)}</span><small data-t="${col.list.filter(p => p.category === x).length}"></small></a>`).join("")}</div>`; }).join("")}</div><a class="mall" href="/category.html">View all leather wear</a>`;
}
$("#ftr").insertAdjacentHTML("beforebegin", '<div id="common"><div id="cmain"></div><div id="csoc"></div></div>');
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
// Sub categories, YouTube video (loads only when tapped, so the page stays fast)
const U = window.UNIT || {};
const ytId = u => { const m = String(u || "").match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/); return m ? m[1] : ""; };
const vidHtml = (id, t) => `<div class="vid" data-id="${id}"><button type="button" class="play" aria-label="Play video: ${esc(t)}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" onerror="this.remove()"><span class="ptri"></span></button></div>`;
document.addEventListener("click", e => { const b = e.target.closest(".play"); if (!b) return; const v = b.parentNode; v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.id}?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`; });
// Hover zoom (computers): pictures inside a ".zm" box zoom in and follow the mouse. Phones keep tap-to-zoom.
if (matchMedia("(hover:hover)").matches) {
  document.addEventListener("mousemove", e => { const c = e.target.closest(".zm"); if (!c) return; const im = $("img", c); if (!im) return; const r = c.getBoundingClientRect();
    im.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + "% " + ((e.clientY - r.top) / r.height * 100) + "%"; im.style.transform = "scale(" + (c.dataset.z || 2) + ")"; });
  document.addEventListener("mouseout", e => { const c = e.target.closest(".zm"); if (c && !c.contains(e.relatedTarget)) { const im = $("img", c); if (im) im.style.transform = ""; } });
}
const card = (p, eager) => `<a class="card rv" href="${pUrl(p.id)}"><div class="ph">${p.images[0] ? img(p.images[0], p.name, 400, 500, eager) : ""}</div><div class="cb2"><h3>${esc(p.name)}</h3><p class="cat">${esc(p.category)}</p></div></a>`;

// ---------------- HOME: sliders and extra sections ----------------
const railHtml = (title, list) => `<section class="rail"><div class="wrap"><h2 class="sec">${esc(title)}</h2><div class="rw"><button class="arr l" aria-label="Scroll left">&lsaquo;</button><div class="strip">${list.map(p => card(p)).join("")}</div><button class="arr r" aria-label="Scroll right">&rsaquo;</button></div></div></section>`;
document.addEventListener("click", e => { const b = e.target.closest(".arr"); if (!b) return; const st = $(".strip", b.parentNode); st.scrollBy({ left: (b.classList.contains("l") ? -1 : 1) * st.clientWidth * .8, behavior: "smooth" }); });
// ---------------- BOTTOM SECTIONS SHOWN ON EVERY PAGE ----------------
// Order: custom orders (not on Checkout) / materials (home and Our Unit page) / testimonials + final call (home only) / FAQ / social slider, then the footer.
const ICONS = { instagram: ["ig", "IG"], facebook: ["fb", "f"], linkedin: ["li", "in"], pinterest: ["pi", "P"], youtube: ["yt", "YT"], tiktok: ["tt", "TT"], x: ["xx", "X"], twitter: ["xx", "X"], whatsapp: ["wa", "WA"], "google maps": ["gm", "GM"] };
function socialHtml() {
  const S2 = window.SOCIAL || {}, items = (S2.links || []).filter(x => x.url && String(x.url).trim());
  if (S2.showWhatsApp !== false) items.push({ name: "WhatsApp", handle: C.whatsappDisplay, url: WA });
  if (!items.length) return "";
  const cardS = x => { const ic = ICONS[String(x.name).toLowerCase()] || ["", String(x.name).charAt(0).toUpperCase()];
    return `<a class="sc" href="${esc(x.url)}" target="_blank" rel="noopener"><span class="si ${ic[0]}">${x.icon ? `<img src="${esc(src(x.icon))}" alt="" width="46" height="46" loading="lazy" onerror="this.remove()">` : esc(ic[1])}</span><span class="st"><b>${esc(x.name)}</b><small>${esc(x.handle || "")}</small></span></a>`; };
  const g = items.map(cardS).join("").repeat(Math.max(2, Math.ceil(2 * Math.max(window.innerWidth || 0, 1920) / (items.length * 266))));   // enough cards for a seamless loop
  return `<section class="social"><div class="wrap"><div class="sh2"><div><p class="eyebrow2">${esc(S2.eyebrow || "FOLLOW OUR WORK")}</p><h2>${esc(S2.title || "Connect with " + C.brand)}</h2></div><p class="ssub">${esc(S2.text || "")}</p></div></div><div class="marq"><div class="mtrack"><div class="mgrp">${g}</div><div class="mgrp" aria-hidden="true">${g.replace(/<a /g, '<a tabindex="-1" ')}</div></div></div></section>`;
}
function bankHtml() {
  const B = window.BANK || {}, rows = (B.details || []).filter(x => x.value && x.value.trim()); if (!rows.length) return "";
  return `<div class="bank" id="bank"><h2>Bank details</h2>${rows.map(x => `<div class="sr"><span>${esc(x.label)}</span><span>${esc(x.value)}</span></div>`).join("")}${B.note ? `<p class="small">${esc(B.note)}</p>` : ""}</div>`;
}
// Bank rows come from js/bank-config.js only. Write {{bank}} in a FAQ answer or policy text and it is replaced by those rows.
const fillBank = t => String(t == null ? "" : t).replace(/\{\{bank\}\}/g, () => { const r = ((window.BANK || {}).details || []).filter(x => x.value && String(x.value).trim()).map(x => x.label + ": " + String(x.value).trim()); return r.length ? r.join("\n") : "Please contact us for our bank details."; });
// Social slider: moves slowly by itself. Drag it with the mouse (click, hold and move) or swipe it with a finger, left or right.
function initMarquee(box) {
  const m = $(".marq", box); if (!m) return;
  const g = $(".mgrp", m), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let pos = 0, prev = 0, paused = false, down = false, sx = 0, sl = 0, moved = 0, timer = 0;
  const gw = () => g.offsetWidth;
  const wrap = () => { const w = gw(); if (!w) return; if (m.scrollLeft >= 1.5 * w) m.scrollLeft -= w; else if (m.scrollLeft < 0.5 * w) m.scrollLeft += w; };   // endless loop in both directions
  m.addEventListener("scroll", wrap, { passive: true });
  m.addEventListener("mouseenter", () => { paused = true; }); m.addEventListener("mouseleave", () => { paused = false; });
  m.addEventListener("touchstart", () => { paused = true; clearTimeout(timer); }, { passive: true });
  m.addEventListener("touchend", () => { clearTimeout(timer); timer = setTimeout(() => { paused = false; }, 1800); }, { passive: true });
  m.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button !== 0) return; down = true; moved = 0; sx = e.clientX; sl = m.scrollLeft; m.classList.add("drag"); });
  window.addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); m.scrollLeft = sl - dx; });
  const up = () => { if (!down) return; down = false; m.classList.remove("drag"); };
  window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
  m.addEventListener("click", e => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } moved = 0; }, true);   // a drag must not open a link
  m.addEventListener("dragstart", e => e.preventDefault());
  const loop = t => {
    const dt = prev ? Math.min(0.05, (t - prev) / 1000) : 0; prev = t;
    if (gw() && !paused && !down && !calm) { if (Math.abs(m.scrollLeft - pos) > 1.5) pos = m.scrollLeft; pos += 45 * dt; if (pos >= 1.5 * gw()) pos -= gw(); m.scrollLeft = pos; }
    else pos = m.scrollLeft;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(() => { m.scrollLeft = gw(); pos = m.scrollLeft; requestAnimationFrame(loop); });
}
function common(d) {
  const main = $("#cmain"); if (!main) return;
  const Hm = window.HOME || {}, p = {};
  const cps = Array.isArray(Hm.customPictures) ? Hm.customPictures : [1, 2, 3, 4].map(i => "images/custom/custom-" + i + ".jpg");   // picture list from home-config.js
  if (page !== "checkout" && Hm.customTitle) p.custom = `<section class="custom"><div class="wrap"><div class="cgrid"><div class="utxt"><h2>${esc(Hm.customTitle)}</h2><p>${esc(Hm.customText || "")}</p><a class="btn" href="/quote.html">${esc(Hm.customButton || "Request a quote")}</a></div><div class="cpics">${cps.slice(0, 8).map(u => `<div class="cp"><img src="${esc(src(u))}" alt="" width="400" height="300" loading="lazy" onerror="this.parentNode.remove()"></div>`).join("")}</div></div></div></section>`;
  const ml = d ? (d.materials || []).slice(0, 4) : [];
  if ((page === "home" || page === "unit") && Hm.materialsTitle && ml.length) p.mat = `<section class="matp"><div class="wrap"><h2 class="sec">${esc(Hm.materialsTitle)}</h2><div class="grid">${ml.map(m => `<a class="card rv" href="/material.html?id=${enc(m.id)}"><div class="ph">${m.images[0] ? img(m.images[0], m.name, 400, 500) : ""}</div><div class="cb2"><h3>${esc(m.name)}</h3><p class="cat">${esc(m.short)}</p></div></a>`).join("")}</div><p style="text-align:center;margin-top:18px"><a class="btn line" href="/materials.html">View all materials</a></p></div></section>`;
  if (page === "home") {
    const ts = Hm.testimonials || [], lg = Hm.clientLogos || [];
    if (ts.length || lg.length) p.proof = `<section class="proof"><div class="wrap">${ts.length ? `<h2 class="sec">${esc(Hm.testimonialsTitle || "What our clients say")}</h2><div class="tgrid">${ts.map(t => `<blockquote class="tq rv"><p>${esc(t.quote)}</p><div class="tby">${esc(t.name || "")}${t.company ? ", " + esc(t.company) : ""}</div></blockquote>`).join("")}</div>` : ""}${lg.length ? `<h2 class="sec" style="margin-top:30px">${esc(Hm.logosTitle || "Our clients")}</h2><div class="logos">${lg.map(u => `<img src="${esc(src(u))}" alt="" height="48" loading="lazy" onerror="this.remove()">`).join("")}</div>` : ""}</div></section>`;
    p.cta = `<section class="cta"><div class="wrap"><h2>${esc(Hm.ctaTitle || "Ready to order?")}</h2><p>${esc(Hm.ctaText || "")}</p><div class="btns"><a class="btn" href="${WA}" target="_blank" rel="noopener">Chat on WhatsApp</a><a class="btn line" href="/quote.html">Request a quote</a></div></div></section>`;
  }
  const fq = Hm.faq || [];
  if (fq.length) p.faq = `<section class="faq"><div class="wrap narrow"><h2 class="sec">${esc(Hm.faqTitle || "Frequently asked questions")}</h2>${fq.map(f => `<details class="qa"><summary>${esc(f.q)}</summary><p>${esc(fillBank(f.a))}</p></details>`).join("")}</div></section>`;
  main.innerHTML = (page === "unit" ? ["mat", "custom", "proof", "faq", "cta"] : ["custom", "mat", "proof", "faq", "cta"]).map(k => p[k] || "").join("");
  if (d) $$(".rv", main).forEach(e => e.classList.add("show"));   // FIX: sections drawn the second time appear at once instead of fading in again (that was the blink)
  const soc = $("#csoc");
  if (!soc.firstChild) { soc.innerHTML = socialHtml(); initMarquee(soc); }
  reveal();
}
common(null);   // social slider and FAQ appear at once, materials are added when the catalogue arrives
function homeExtras(d) {
  const Hm = window.HOME || {}, byId = ids => (ids || []).map(id => d.products.find(p => p.id === String(id).trim())).filter(Boolean);
  const F = window.FEATURED || {}, fl = byId(F.ids);
  $("#featSlider").innerHTML = fl.length ? railHtml(F.title || "Featured Products", fl) : "";
  const N = window.NEW_DESIGNS || {}, NT = window.NEW_DESIGN_TITLES || {};
  $("#newDesigns").innerHTML = Object.keys(N).slice(0, 10).map(k => { const l = byId(N[k]); return l.length ? railHtml(NT[k] || "New Designs for " + k.replace(/[_-]+/g, " ").replace(/\b\w/g, m => m.toUpperCase()), l) : ""; }).join("");
  const steps = Hm.howSteps || [];
  $("#howSec").innerHTML = steps.length ? `<section class="how"><div class="wrap"><h2 class="sec">${esc(Hm.howTitle || "How ordering works")}</h2><div class="steps">${steps.map((x, k) => `<div class="step rv"><span class="sn">${k + 1}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div>`).join("")}</div></div></section>` : "";
  reveal();
}

// ---------------- HOME ----------------
if (page === "home") {
  $("#tag").textContent = C.tagline; $("#heroWa").href = WA; $("#heroWa").target = "_blank";
  // The slider takes the shape (ratio) of the first picture, so the whole picture shows and it shrinks with the window
  const hv = $(".vp"), setR = i => { if (i && i.naturalWidth) hv.style.setProperty("--hr", i.naturalWidth + "/" + i.naturalHeight); }, h1 = $(".slide img");
  if (h1) { if (h1.complete) setR(h1); else h1.addEventListener("load", () => setR(h1)); }
  $("#ctitle").textContent = C.collectionsTitle; $("#cnote").textContent = C.collectionsNote;
  // The slider box takes the exact shape of your first hero picture, so it shrinks and grows with the window and nothing is cropped
  const heroFirst = $(".slide img"), fitHero = () => { if (heroFirst && heroFirst.naturalWidth) $(".vp").style.setProperty("--hrn", heroFirst.naturalWidth / heroFirst.naturalHeight); };
  if (heroFirst) { if (heroFirst.complete) fitHero(); else heroFirst.addEventListener("load", fitHero); }
  { const SCf = window.SITE || {}, vpb = $(".vp"); vpb.style.setProperty("--hmax", (SCf.heroMaxHeight || 68) + "vh"); vpb.style.setProperty("--hfit", SCf.heroFit === "cover" ? "cover" : "contain"); }   // optional settings in js/site-config.js
  // Hero slider: slides to the next picture every 4 seconds (swipe, dots, and pause on hover)
  window.addEventListener("load", () => {
    const tr = $("#slides"), sl = $$(".slide", tr); if (sl.length < 2) return;
    let i = 0, t; const dots = $("#dots"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    dots.innerHTML = sl.map((_, k) => `<button aria-label="Show picture ${k + 1}"></button>`).join("");
    const mark = n => $$("button", dots).forEach((b, k) => b.classList.toggle("on", k === n));
    const go = n => { const wrap = n >= sl.length || n < 0; i = (n + sl.length) % sl.length; tr.scrollTo({ left: i * tr.clientWidth, behavior: wrap || calm ? "auto" : "smooth" }); mark(i); };
    const play = () => { clearInterval(t); t = setInterval(() => go(i + 1), 4000); };
    $$("button", dots).forEach((b, k) => b.onclick = () => { go(k); play(); });
    tr.addEventListener("scroll", () => { const k = Math.round(tr.scrollLeft / tr.clientWidth); if (k !== i && k >= 0 && k < sl.length) { i = k; mark(k); } }, { passive: true }); // keeps the dots right when swiping
    ["touchstart", "mouseenter"].forEach(ev => $("#hero").addEventListener(ev, () => clearInterval(t), { passive: true }));
    ["touchend", "mouseleave"].forEach(ev => $("#hero").addEventListener(ev, play, { passive: true }));
    mark(0); play();
  });
  // Features and "why choose us"
  $("#feats").innerHTML = C.features.map((f, k) => { const im = f.image === undefined ? "images/features/feature-" + (k + 1) + ".jpg" : f.image; // picture path comes from config.js ("" = no picture)
    return `<div class="feat rv">${im ? `<div class="fimg"><img src="${esc(src(im))}" alt="${esc(f.title)}" width="400" height="400" loading="lazy" onerror="this.parentNode.remove()"></div>` : ""}<h3 class="ftitle">${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`; }).join("");
  if (C.whyImage !== undefined) $("#why").style.backgroundImage = C.whyImage ? `url("${src(C.whyImage)}")` : "none";
  $("#wtitle").textContent = C.whyTitle; $("#wgrid").innerHTML = C.why.map(w => `<div>${w.image ? `<img class="wimg" src="${esc(src(w.image))}" alt="" width="72" height="72" loading="lazy" onerror="this.remove()">` : ""}<h3 class="wt">${esc(w.title)}</h3><p>${esc(w.text)}</p></div>`).join(""); reveal();
  const uv = ytId(U.videoUrl);
  if (uv) { $("#unitVid").innerHTML = vidHtml(uv, U.title || "Our working unit"); $("#unitT").textContent = U.title || ""; $("#unitP").textContent = U.intro || ""; $("#unitB").textContent = U.button || "See our working unit"; $("#unitSec").hidden = false; }
  let counted = false;
  loadCatalog(d => {
    homeExtras(d);
    const cs = cats(d.products);
    $("#tiles").innerHTML = cs.length ? cs.map(c => { const f = d.products.find(p => p.category === c && p.images[0]); return `<a class="tile rv" href="/category.html?c=${enc(c)}"><div class="timg"><img src="/images/categories/${slug(c)}.jpg" ${f ? `data-fb="${esc(src(f.images[0]))}"` : ""} alt="${esc(c)}" width="600" height="600" loading="lazy" decoding="async" onerror="tfb(this)"></div><span class="tname">${esc(c)}</span></a>`; }).join("") : '<p class="empty">Collections will appear here soon.</p>';
    reveal();
    $("#trust").innerHTML = C.trust.map(t => `<span>${esc(t)}</span>`).join("") + [[d.products.length, "products"], [cs.length, "categories"], [d.materials.length, "materials"]].map(([n, l]) => `<span><b class="cnt" data-n="${n}">${n}</b> ${l}</span>`).join("");
    const run = () => $$(".cnt").forEach(e => { let v = 0, n = +e.dataset.n; const k = setInterval(() => { v += Math.max(1, Math.ceil(n / 30)); if (v >= n) { v = n; clearInterval(k); } e.textContent = v; }, 30); });
    if (io && !counted) { counted = true; new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { run(); ob.disconnect(); } }).observe($("#trust")); }
  });
}

// Numbered page links under a product list: Previous 1 2 3 4 ... Next. Other parts of the web address (category, section) are kept.
function pagerHtml(pg, pages, total, per, hash) {
  if (pages < 2) return "";
  const u = n => { const q = new URLSearchParams(location.search); if (n > 1) q.set("page", n); else q.delete("page"); const t = q.toString(); return location.pathname + (t ? "?" + t : "") + (hash || ""); };
  const nums = pages <= 7 ? Array.from({ length: pages }, (_, i) => i + 1) : [...new Set([1, pages, pg - 2, pg - 1, pg, pg + 1, pg + 2].filter(n => n >= 1 && n <= pages))].sort((a, b) => a - b);
  let out = "", last = 0;
  nums.forEach(n => { if (n - last > 1) out += '<span class="gap">&hellip;</span>'; out += n === pg ? `<span class="cur" aria-current="page">${n}</span>` : `<a href="${u(n)}" aria-label="Page ${n}">${n}</a>`; last = n; });
  return `<p class="pcount">Showing ${(pg - 1) * per + 1}-${Math.min(pg * per, total)} of ${total} products</p><div class="plinks">${pg > 1 ? `<a class="pn" href="${u(pg - 1)}">Previous</a>` : ""}${out}${pg < pages ? `<a class="pn" href="${u(pg + 1)}">Next</a>` : ""}</div>`;
}

// ---------------- CATEGORY PAGE (with left sidebar, drawer on phones) ----------------
if (page === "category") {
  const c = qs("c"), sec = qs("sec"), secName = sec === "_none" ? "More" : sec;
  $("#ct").textContent = c ? (sec ? `${c} (${secName})` : c) : (sec ? secName : "All Leather Wear"); document.title = $("#ct").textContent + " | Atelier Luxe";
  const side = $("#side"), ov = $("#ov"), openS = () => { side.classList.add("open"); ov.classList.add("on"); }, closeS = () => { side.classList.remove("open"); ov.classList.remove("on"); };
  $("#sbtn").onclick = openS; ov.onclick = closeS;
  loadCatalog(d => {
    const cols = columns(d.products), n = (l, x) => l.filter(p => p.category === x).length;
    side.innerHTML = `<button class="sx" id="sx" aria-label="Close sidebar">&times;</button><h2>Product categories</h2><a class="top ${c || sec ? "" : "on"}" href="/category.html">Leather Wear</a>` +
      (cols[0].sec ? cols.map(col => `<a class="sh ${!c && sec === col.sec ? "on" : ""}" href="${col.link}">${esc(col.title)} <small data-t="(${col.list.length})"></small></a><div class="sk2">${cats(col.list).map(x => `<a class="${c === x && sec === col.sec ? "on" : ""}" href="${catLink(x, col.sec)}">${esc(x)} <small data-t="(${n(col.list, x)})"></small></a>`).join("")}</div>`).join("")
        : `<div class="sk">${cats(d.products).map(x => `<a class="${x === c ? "on" : ""}" href="${catLink(x, "")}">${esc(x)} <small data-t="(${n(d.products, x)})"></small></a>`).join("")}</div>`);
    $("#sx").onclick = closeS;
    const l = d.products.filter(p => (!c || p.category === c) && secMatch(p, sec));
    // Pagination: 15 products per page (change it with productsPerPage in js/site-config.js), then numbered links
    const per = parseInt((window.SITE || {}).productsPerPage, 10) || 15, pages = Math.max(1, Math.ceil(l.length / per)), pg = Math.min(Math.max(parseInt(qs("page"), 10) || 1, 1), pages);
    $("#grid").innerHTML = l.slice((pg - 1) * per, pg * per).map((p, i) => card(p, i < 3)).join(""); $("#empty").hidden = l.length > 0;
    if (!$("#pager")) $("#grid").insertAdjacentHTML("afterend", '<nav class="pager" id="pager" aria-label="Pages"></nav>');
    $("#pager").innerHTML = pagerHtml(pg, pages, l.length, per); reveal();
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
    // "More from this category": 20 products per page (change it with relatedPerPage in js/site-config.js) with page numbers below
    const sameAll = d.products.filter(x => x.category === p.category && x.id !== p.id), rper = parseInt((window.SITE || {}).relatedPerPage, 10) || 20, rpages = Math.max(1, Math.ceil(sameAll.length / rper)), rpg = Math.min(Math.max(parseInt(qs("page"), 10) || 1, 1), rpages);
    const moreHtml = sameAll.length ? `<section id="more" class="morep"><h2 class="sec" style="margin-top:36px">More from ${esc(p.category)}</h2><div class="grid" style="margin-top:14px">${sameAll.slice((rpg - 1) * rper, rpg * rper).map(x => card(x)).join("")}</div><nav class="pager" aria-label="Pages">${pagerHtml(rpg, rpages, sameAll.length, rper, "#more")}</nav></section>` : "";
    const sizeChart = p.descriptionImage ? `<div class="size"><h2 class="sec" style="text-align:left">Size chart / details</h2><div class="zm" data-z="2"><img id="si" src="${esc(src(p.descriptionImage))}" alt="Size chart for ${esc(p.name)}" loading="lazy" onerror="this.closest('.size').remove()"></div></div>` : "";
    const descHtml = p.description ? `<h2 class="sec" style="text-align:left;margin-top:30px">Description</h2><div class="desc ${long ? "clamp" : ""}" id="ds">${esc(p.description)}</div>${long ? '<button class="more" id="mr">Read more</button>' : ""}` : "";
    pv.innerHTML = `<div class="pgrid"><div><div id="gal"></div>${sizeChart}</div><div><a class="tag" href="/category.html?c=${enc(p.category)}">${esc(p.category)}</a>${p.section ? `<a class="tag" href="/category.html?sec=${enc(p.section)}">${esc(p.section)}</a>` : ""}<h1 class="pname">${esc(p.name)}</h1><p class="pcode">Product code: <b>${esc(p.id)}</b></p>${tierBox}<div id="swb"></div><div id="szb"></div>
<div class="prot"><h3>Shipping and order protection</h3><div class="pi"><b>Shipping</b><span>${esc(C.shippingNote)}</span></div><div class="pi"><b>Payment</b><span>${esc(C.paymentNote)}</span></div><div class="pi"><b>Guaranteed delivery</b><span>${esc(C.guaranteeNote)}</span></div><div class="pi"><b>Refund policy</b><span>${esc(C.refundNote)}</span></div>
<div class="btns2">${btns}<a class="btn line" href="/quote.html?product=${enc(p.id)}">Request a quote for this product</a><a class="btn line" href="${mail}">Email us</a></div></div>${descHtml}</div></div>
${moreHtml}`;
    $("#stickyBar").hidden = false; $("#stickyBar").innerHTML = btns;
    document.body.insertAdjacentHTML("beforeend", `<div class="dov" id="dov"></div><aside class="drawer" id="drawer" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Select variations and quantity"><div class="dhd"><h2>Select variations and quantity</h2><button class="dx" id="dx" aria-label="Close">&times;</button></div><div class="db" id="db"></div><div class="df" id="df"></div></aside>`);
    if ($("#mr")) $("#mr").onclick = () => { $("#ds").classList.toggle("clamp"); $("#mr").textContent = $("#ds").classList.contains("clamp") ? "Read more" : "Show less"; };
    if ($("#si")) $("#si").onclick = () => zoom([p.descriptionImage], 0);

    // Gallery (changes with the chosen colour)
    const drawGal = () => {
      const im = ims(), m = im.length > 1; let i = 0;
      $("#gal").innerHTML = `<div class="main zm">${im.length ? img(im[0], p.name, 800, 800, true) : ""}${m ? '<button class="nav prev" aria-label="Previous">&lsaquo;</button><button class="nav next" aria-label="Next">&rsaquo;</button>' : ""}</div>${m ? `<div class="thumbs">${im.map((u, k) => `<button data-i="${k}" aria-label="Picture ${k + 1}"><img src="${esc(src(u))}" alt="" width="64" height="64" loading="lazy" onerror="this.parentNode.remove()"></button>`).join("")}</div>` : ""}`;
      const set = n => { i = (n + im.length) % im.length; $("#gal .main img").src = src(im[i]); $$("#gal .thumbs button").forEach(b => b.classList.toggle("on", +b.dataset.i === i)); };
      if (im.length) { $("#gal .main img").onclick = () => zoom(im, i); if (m) { $("#gal .prev").onclick = () => set(i - 1); $("#gal .next").onclick = () => set(i + 1); $$("#gal .thumbs button").forEach(b => b.onclick = () => set(+b.dataset.i)); swipe($("#gal .main"), () => set(i + 1), () => set(i - 1)); $("#gal .thumbs button").classList.add("on"); } }
    };
    const swPic = c => (c.images && c.images[0]) || p.images[0] || "";   // picture shown inside the colour circle
    const swHtml = () => p.colors.length ? `<p class="cl">Color: <b>${esc(col().name)}</b></p><div class="sw">${p.colors.map((c, i) => `<button data-i="${i}" class="${i === ci ? "on" : ""}" style="background:${swPic(c) ? "#fff" : "#ccc;background:" + esc(c.code || c.name)}" data-bg="${esc(c.code || c.name)}" aria-label="${esc(c.name)}" title="${esc(c.name)}">${swPic(c) ? `<img src="${esc(src(swPic(c)))}" alt="" width="56" height="56" loading="lazy" onerror="var b=this.parentNode;b.style.background=b.dataset.bg||'#ccc';this.remove()">` : ""}</button>`).join("")}</div>` : "";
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
    if (location.hash === "#more") { const mo = $("#more"); if (mo) mo.scrollIntoView(); }   // coming back from a page number link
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
    v.innerHTML = `<a class="tag" href="/materials.html">Back to materials</a><h1 class="title">${esc(m.name)}</h1><div class="grid m">${m.images.map((u, k) => `<div class="ph zm" data-z="1.6" data-k="${k}">${img(u, m.name, 400, 500)}</div>`).join("")}</div><p class="desc" style="margin-top:16px">${esc(m.description)}</p>`;
    $$(".ph", v).forEach(e => e.onclick = () => zoom(m.images, +e.dataset.k)); });
}

// ---------------- CHECKOUT ----------------
if (page === "checkout") {
  const T0 = Date.now();   // time on the page, sent with the order (orders sent faster than a person can type are refused)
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
  const B = window.BANK || {}, hasBank = (B.details || []).some(x => x.value && x.value.trim());
  $("#bankTop").innerHTML = hasBank ? `<div class="bnote"><b>${esc(B.headline || "Make an online deposit for a quicker reply")}</b><span>Bank details are below your order summary. <a href="#bank">See bank details</a></span></div>` : "";
  loadCatalog(d => {
    L = lines(d);
    if (!L.length) { $("#f").outerHTML = '<p class="empty">Your cart is empty.</p><p><a class="btn" href="/category.html">Browse leather wear</a></p>'; $("#sum").remove(); return; }
    const sub = L.reduce((a, l) => a + l.total, 0), bad = L.some(l => !l.ok);
    $("#sum").innerHTML = `<h2>Order summary</h2>${L.map(l => `<div class="sr"><span>${esc(l.p ? l.p.name : "Unavailable item")}${opts(l.it) ? " (" + esc(opts(l.it)) + ")" : ""} x${nf(l.it.qty)}${l.ok ? " @ " + money(l.unit) : ""}</span><span>${l.ok ? money(l.total) : "-"}</span></div>`).join("")}<div class="tot"><span>Total</span><span>${money(sub)}</span></div><p class="small">${esc(C.shippingNote)} ${esc(C.paymentNote)}</p>${bad ? '<p class="bad-l">Some items are unavailable or below the minimum quantity. Please review your cart.</p>' : ""}` + bankHtml();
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
    fetch(C.scriptUrl, { method: "POST", body: JSON.stringify({ customer: { name: g("name"), phone: g("phone"), email: g("email"), company: g("company"), address: g("address"), city: g("city"), country: g("country"), postal: g("postal") }, items: L.map(l => l.it), website: ($("#website") || {}).value || "", t: Date.now() - T0 }) })
      .then(r => r.json()).then(r => { if (!r.ok) throw new Error(r.error); setCart([]); location.href = "/order-success.html?id=" + enc(r.orderId); })
      .catch(e => { btn.disabled = false; btn.classList.remove("busy"); btn.textContent = "Place order"; fail(e && e.message ? e.message : "Could not place the order. Please check your connection and try again."); });
  });
}
if (page === "success") {
  loadCatalog(() => {});
  $("#ok").innerHTML = `<h1 class="title">Thank you, your order is received</h1><p>Your order number is <b>${esc(qs("id"))}</b>.</p><p>${esc(C.paymentNote)}</p><p>Questions? Message us on <a href="${WA}">WhatsApp ${esc(C.whatsappDisplay)}</a> or email <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>.</p><p><a class="btn" href="/category.html">Continue browsing</a></p>`;
  $("#ok").insertAdjacentHTML("beforeend", bankHtml());
}

// ---------------- OUR WORKING UNIT ----------------
if (page === "unit") {
  loadCatalog(() => {});
  $("#ut").textContent = U.title || "Our Working Unit";
  const uv = ytId(U.videoUrl);
  $("#uhead").innerHTML = (uv ? `<div>${vidHtml(uv, U.title || "Our working unit")}</div>` : "") + `<div class="utxt"><p>${esc(U.intro || "")}</p></div>`;
  $("#ugal").innerHTML = (U.gallery || []).map((g, k) => `<div class="urow rv"><div class="uimg zm" data-z="1.5"><img src="/images/unit/unit-${k + 1}.jpg" alt="${esc(g.title)}" width="800" height="600" loading="lazy" decoding="async" onerror="this.closest('.urow').remove()"></div><div class="utxt"><h2>${esc(g.title)}</h2><p>${esc(g.text)}</p></div></div>`).join("");
  reveal();
}

// ---------------- POLICIES ----------------
if (page === "policies") {
  loadCatalog(() => {});
  const P = S.policies || {};
  const items = [
    ["b2b", "B2B orders", P.b2b || "Atelier Luxe is a B2B business. Every product shows its minimum order quantity and a price per piece that depends on how many pieces you order. For larger quantities, or any question about your order, message us on WhatsApp or by email."],
    ["shipping", "Shipping and delivery", P.shipping || C.shippingNote || "Shipping details are confirmed by us when we contact you about your order."],
    ["payment", "Payment", P.payment || C.paymentNote || "We will contact you about payment as soon as we see your order."],
    ["refunds", "Refunds and returns", P.refunds || C.refundNote || "We share the refund terms with you when we confirm your order."],
    ["privacy", "Privacy", P.privacy || "The details you give when you place an order (name, phone, email and address) are used only to process and deliver your order and to contact you about it."]
  ];
  $("#pol").innerHTML = items.map(([id, t, x]) => `<section class="polx" id="${id}"><h2>${esc(t)}</h2><p>${esc(fillBank(x))}</p></section>`).join("");
  if (location.hash) { const e = document.getElementById(location.hash.slice(1)); if (e) e.scrollIntoView(); }
}

// ---------------- REQUEST A QUOTE ----------------
if (page === "quote") {
  const Q = window.QUOTE || {}, min = Math.max(1, parseInt(Q.minQty, 10) || 1), a = 1 + Math.floor(Math.random() * 9), b = 1 + Math.floor(Math.random() * 9), t0 = Date.now();
  const dg = v => v.replace(/\D/g, "").length, opt = (arr, ph) => `<option value="">${ph}</option>` + (arr || []).map(x => `<option>${esc(x)}</option>`).join("");
  $("#qt").textContent = Q.title || "Request a Quote"; $("#qi").textContent = Q.intro || "";
  $("#qf").innerHTML = `<div class="qgrid">
<div class="fld"><label for="q-name">Name *</label><input id="q-name" autocomplete="name"><span class="err"></span></div>
<div class="fld"><label for="q-company">Company *</label><input id="q-company" autocomplete="organization"><span class="err"></span></div>
<div class="fld"><label for="q-email">Email *</label><input id="q-email" type="email" autocomplete="email"><span class="err"></span></div>
<div class="fld"><label for="q-phone">Phone / WhatsApp *</label><input id="q-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+92 300 1234567"><span class="err"></span></div>
<div class="fld"><label for="q-country">Country *</label><select id="q-country" autocomplete="country-name">${opt(Q.countries, "Select your country")}</select><span class="err"></span></div>
<div class="fld"><label for="q-product">Product / category *</label><select id="q-product">${opt(Q.categories, "Select a product / category")}</select><span class="err"></span></div>
<div class="fld"><label for="q-qty">MOQ / quantity *</label><input id="q-qty" inputmode="numeric" value="${min}">${min > 1 ? `<small>Minimum order: ${min} pieces.</small>` : ""}<span class="err"></span></div>
<div class="fld"><label for="q-timeline">Timeline *</label><select id="q-timeline">${opt(Q.timelines, "Select a timeline")}</select><span class="err"></span></div>
</div>
<div class="fld"><label for="q-details">Project details *</label><textarea id="q-details" rows="5" placeholder="Materials, colours, sizes, designs, reference pictures, packaging"></textarea><span class="err"></span></div>
<div class="fld"><label for="q-human">Human verification: what is ${a} + ${b}? *</label><input id="q-human" inputmode="numeric" autocomplete="off"><span class="err"></span></div>
<input class="hp" id="q-web" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="btns2 qbtns"><button class="btn" id="q-send" type="submit" disabled>Submit quote request</button><a class="btn wa" id="q-wa" href="#" target="_blank" rel="noopener" aria-disabled="true">Continue in WhatsApp</a></div>
<p class="small qhint" id="q-hint">Complete all required fields and human verification to enable submission and WhatsApp.</p><span class="err" id="q-err" role="alert"></span>`;
  const rules = {
    name: v => /^[\p{L}][\p{L} .'\-]{1,59}$/u.test(v) ? "" : "Please enter your name.",
    company: v => v.length >= 2 && v.length <= 80 ? "" : "Please enter your company name.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please enter a valid email address.",
    phone: v => /^[0-9+()\s-]+$/.test(v) && dg(v) >= 7 && dg(v) <= 15 ? "" : "Please enter a valid phone / WhatsApp number with country code.",
    country: v => v ? "" : "Please select your country.",
    product: v => v ? "" : "Please select a product / category.",
    qty: v => /^\d+$/.test(v) && +v >= min && +v <= 10000000 ? "" : `Please enter a quantity of ${min} pieces or more.`,
    timeline: v => v ? "" : "Please select a timeline.",
    details: v => v.length >= 10 && v.length <= 3000 ? "" : "Please describe your project (at least 10 characters).",
    human: v => parseInt(v, 10) === a + b ? "" : "Please answer the question correctly."
  };
  const keys = Object.keys(rules), touched = {}, val = k => $("#q-" + k).value.trim(), valid = () => keys.every(k => !rules[k](val(k)));
  const msg = () => `Hello Atelier Luxe, I would like a quote:\nName: ${val("name")}\nCompany: ${val("company")}\nEmail: ${val("email")}\nPhone: ${val("phone")}\nCountry: ${val("country")}\nProduct / category: ${val("product")}\nQuantity: ${val("qty")}\nTimeline: ${val("timeline")}\nProject details: ${val("details")}`;
  const showErr = k => { const w = $("#q-" + k).closest(".fld"), m = touched[k] ? rules[k](val(k)) : ""; w.classList.toggle("bad", !!m); $(".err", w).textContent = m; };
  const refresh = () => { const ok = valid(), w = $("#q-wa"); $("#q-send").disabled = !ok; w.setAttribute("aria-disabled", ok ? "false" : "true"); w.href = ok ? WA + "?text=" + enc(msg()) : "#"; $("#q-hint").hidden = ok; };
  keys.forEach(k => { const f = $("#q-" + k), h = () => { touched[k] = true; showErr(k); refresh(); }; f.addEventListener("input", h); f.addEventListener("change", h); f.addEventListener("blur", () => { touched[k] = true; showErr(k); }); });
  $("#q-wa").addEventListener("click", e => { if (e.currentTarget.getAttribute("aria-disabled") === "true") e.preventDefault(); });
  $("#qf").addEventListener("submit", ev => {
    ev.preventDefault(); const err = $("#q-err"), btn = $("#q-send"); err.textContent = "";
    if (!valid()) { keys.forEach(k => { touched[k] = true; showErr(k); }); return; }
    if (Date.now() - t0 < 3000) { err.textContent = "Please wait a moment and try again."; return; }
    btn.disabled = true; btn.classList.add("busy"); btn.textContent = "Sending";
    fetch(C.scriptUrl, { method: "POST", body: JSON.stringify({ type: "quote", quote: { name: val("name"), company: val("company"), email: val("email"), phone: val("phone"), country: val("country"), product: val("product"), quantity: val("qty"), timeline: val("timeline"), details: val("details"), website: $("#q-web").value }, human: { a, b, answer: val("human") } }) })
      .then(r => r.json()).then(r => { if (!r.ok) throw new Error(r.error); $("#qf").hidden = true; const ok = $("#qok"); ok.hidden = false;
        ok.innerHTML = `<h2 class="title" style="margin:0">Thank you, your request is received</h2><p>Your quote request number is <b>${esc(r.quoteId)}</b>. We will reply by email or WhatsApp.</p><p><a class="btn wa" href="${WA}?text=${enc("Hello Atelier Luxe, I sent quote request " + r.quoteId + ".")}" target="_blank" rel="noopener">Message us on WhatsApp</a></p>`; ok.scrollIntoView({ behavior: "smooth", block: "center" }); })
      .catch(e => { btn.classList.remove("busy"); btn.textContent = "Submit quote request"; err.textContent = e && e.message ? e.message : "Could not send. Please check your connection and try again."; refresh(); });
  });
  // Coming from a product page ("Request a quote for this product"): fill in the project details
  loadCatalog(d => { const pid = qs("product"), p = pid && d.products.find(x => x.id === pid); if (!p || $("#q-details").value) return;
    $("#q-details").value = `Product: ${p.name} (code ${p.id})\n${location.origin}/product/${enc(p.id)}\n`; const sel = $("#q-product"); if ([...sel.options].some(o => o.value === p.category)) sel.value = p.category;
    touched.details = true; showErr("details"); refresh(); });
  const fq = Q.faq || [];
  $("#qfaq").innerHTML = fq.length ? `<h2 class="sec" style="margin-top:34px;text-align:left">${esc(Q.faqTitle || "Manufacturing questions and answers")}</h2>${fq.map(f => `<details class="qa"><summary>${esc(f.q)}</summary><p>${esc(fillBank(f.a))}</p></details>`).join("")}` : "";
  refresh();
}

// ---------------- CONTACT ----------------
if (page === "contact") {
  loadCatalog(() => {});
  $("#cbox").innerHTML = `<a class="btn wa" href="${WA}" target="_blank" rel="noopener">Chat on WhatsApp</a><a class="btn line" href="mailto:${esc(C.email)}">Email us</a>${addr ? `<a class="btn line" href="${esc(mapUrl)}" target="_blank" rel="noopener">View location on Google Maps</a>` : ""}<p>WhatsApp: ${esc(C.whatsappDisplay)}<br>Email: ${esc(C.email)}${addr ? "<br>Location: " + esc(addr) : ""}${S.hours ? "<br>" + esc(S.hours) : ""}</p>`;
}
