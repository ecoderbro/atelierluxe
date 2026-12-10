// Atelier Luxe - READ-ONLY catalogue backend. Paste into Extensions > Apps Script.
const CHUNK = 90000; // CacheService limit is ~100 KB per value

function setupProducts() { mk_("Products", ["ID","Name","Category","Section","Description","Size","Color","Tier 1 Qty","Tier 1 Price","Tier 2 Qty","Tier 2 Price","Tier 3 Qty","Tier 3 Price","Image 1","Image 2","Image 3","Image 4","Image 5","Image 6","Description Image","Active"]); }
function setupColors() { mk_("Colors", ["Product ID","Color Name","Color Code","Image 1","Image 2","Image 3","Active"]); }
function setupMaterials() { mk_("Materials", ["ID","Name","Short Description","Description","Image 1","Image 2","Image 3","Active"]); }
function mk_(n, h) {
  const ss = SpreadsheetApp.getActive(); let s = ss.getSheetByName(n) || ss.insertSheet(n);
  s.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight("bold"); s.setFrozenRows(1);
}
function rows_(n) {   // every row of a tab as {header: text}, read by header name (column order does not matter)
  const s = SpreadsheetApp.getActive().getSheetByName(n); if (!s) return [];
  const v = s.getDataRange().getValues(), h = v.shift().map(x => String(x).trim());
  return v.map(r => { const o = {}; h.forEach((k, i) => o[k] = String(r[i] == null ? "" : r[i]).trim()); return o; });
}
const on_ = o => String(o["Active"] || "").toLowerCase() === "yes";
function imgs_(o, n) { const a = []; for (let i = 1; i <= n; i++) if (o["Image " + i]) a.push(o["Image " + i]); return a; }
function num_(x) { const n = Number(String(x).replace(/[^0-9.]/g, "")); return isNaN(n) ? 0 : n; }
function sizes_(x) { return String(x || "").split(",").map(s => s.trim()).filter(Boolean); }
// Up to 3 price tiers: "Tier N Qty" = pieces from which "Tier N Price" (US dollars per piece) applies. Empty tiers are ignored.
function tiers_(o) {
  const t = [];
  for (let i = 1; i <= 3; i++) { const q = parseInt(num_(o["Tier " + i + " Qty"]), 10), p = num_(o["Tier " + i + " Price"]); if (q > 0 && p > 0) t.push({ qty: q, price: p }); }
  return t.sort((a, b) => a.qty - b.qty);
}
function build_() {
  const extra = {};
  rows_("Colors").filter(c => c["Product ID"] && c["Color Name"] && on_(c)).forEach(c => (extra[c["Product ID"]] = extra[c["Product ID"]] || []).push({ name: c["Color Name"], code: c["Color Code"], images: imgs_(c, 3) }));
  return JSON.stringify({ ok: true,
    products: rows_("Products").filter(o => o["ID"] && on_(o)).map(o => {
      const ex = extra[o["ID"]] || [], colors = [];
      if (o["Color"] || ex.length) colors.push({ name: o["Color"] || "Standard", code: "", images: [] }); // the product's own colour uses its own pictures
      return { id: o["ID"], name: o["Name"], category: o["Category"], section: o["Section"] || "", description: o["Description"], images: imgs_(o, 6), descriptionImage: o["Description Image"], sizes: sizes_(o["Size"]), tiers: tiers_(o), colors: colors.concat(ex) };
    }),
    materials: rows_("Materials").filter(o => o["ID"] && on_(o)).map(o => ({ id: o["ID"], name: o["Name"], short: o["Short Description"], description: o["Description"], images: imgs_(o, 3) })) });
}
// ---------- SECTIONS (Men, Women, Sandals, Shoes ...) ----------
// The "Section" column of the Products tab (next to Category) decides the columns of the "Leather Wear" menu on the website.
// To get a drop-down in that column: add a column with the header Section, then run setupSectionDropdown once.
// To offer more names in the drop-down, add them to this list and run setupSectionDropdown again.
// You can also simply type a new name in a cell. The drop-down only shows a warning, and the website builds the new column by itself.
const SECTIONS = ["Men", "Women", "Sandals", "Shoes"];
function setupSectionDropdown() {
  const s = SpreadsheetApp.getActive().getSheetByName("Products");
  const col = s.getRange(1, 1, 1, s.getLastColumn()).getValues()[0].map(x => String(x).trim()).indexOf("Section") + 1;
  if (!col) throw new Error('Add a column with the header "Section" in the Products tab first.');
  s.getRange(2, col, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(SECTIONS, true).setAllowInvalid(true).build());
}

// ---------- QUOTES: run setupQuotes once. Quote requests from the Request Quote page are saved in the Quotes tab. ----------
const QH = ["Quote ID","Date","Name","Company","Email","Phone","Country","Product / Category","Quantity","Timeline","Project Details","Status"];
const QST = ["Pending","Contacted","Quoted","Closed"];
const QCOL = { "Pending":"#fff0b3", "Contacted":"#cfe3f7", "Quoted":"#c7ecc7", "Closed":"#e4e0da" };
function setupQuotes() {
  const ss = SpreadsheetApp.getActive(), s = ss.getSheetByName("Quotes") || ss.insertSheet("Quotes");
  s.getRange(1, 1, 1, QH.length).setValues([QH]).setFontWeight("bold").setBackground("#111111").setFontColor("#ffffff"); s.setFrozenRows(1);
  const col = QH.indexOf("Status") + 1, L = String.fromCharCode(64 + col);
  s.getRange(2, col, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(QST, true).setAllowInvalid(false).build());
  const rng = s.getRange(2, 1, 999, QH.length);
  s.setConditionalFormatRules(Object.keys(QCOL).map(k => SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$' + L + '2="' + k + '"').setBackground(QCOL[k]).setRanges([rng]).build()));
  s.getRange(2, QH.indexOf("Phone") + 1, 999, 1).setNumberFormat("@"); s.getRange(2, 2, 999, 1).setNumberFormat("dd mmm yyyy hh:mm");
  MailApp.getRemainingDailyQuota(); // makes Google ask for the permission to send the email alerts
}
function quote_(d) {
  const q = d.quote || {}, f = k => String(q[k] == null ? "" : q[k]).trim(), h = d.human || {};
  if (f("website")) return out_({ ok: false, error: "Could not send your request." });                       // hidden spam trap
  if (!(parseInt(h.a, 10) + parseInt(h.b, 10) === parseInt(h.answer, 10))) return out_({ ok: false, error: "Human verification failed. Please try again." });
  const name = f("name"), company = f("company"), email = f("email"), phone = f("phone"), country = f("country"), product = f("product"), timeline = f("timeline"), details = f("details"), qty = parseInt(f("quantity"), 10), digits = phone.replace(/\D/g, "");
  if (name.length < 2 || company.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !/^[0-9+()\s-]+$/.test(phone) || digits.length < 7 || digits.length > 15 || country.length < 2 || product.length < 2 || timeline.length < 2 || !(qty >= 1 && qty <= 10000000) || details.length < 10 || details.length > 3000)
    return out_({ ok: false, error: "Please complete every field correctly and try again." });
  const s = SpreadsheetApp.getActive().getSheetByName("Quotes");
  if (!s) return out_({ ok: false, error: "The Quotes sheet is missing. Run setupQuotes in Apps Script." });
  const props = PropertiesService.getScriptProperties(), n = parseInt(props.getProperty("quoteN") || "1000", 10) + 1; props.setProperty("quoteN", String(n));
  const id = "Q-" + n, r = s.getLastRow() + 1;
  s.getRange(r, QH.indexOf("Phone") + 1).setNumberFormat("@"); s.getRange(r, 2).setNumberFormat("dd mmm yyyy hh:mm");
  s.getRange(r, 1, 1, QH.length).setValues([[id, new Date(), name, company, email, phone, country, product, qty, timeline, details, "Pending"]]);
  try {
    MailApp.sendEmail({ to: OWNER_EMAIL, replyTo: email, subject: "New quote request " + id + " - " + product,
      body: "New quote request " + id + "\n\nName: " + name + "\nCompany: " + company + "\nEmail: " + email + "\nPhone: " + phone + "\nCountry: " + country + "\nProduct / category: " + product + "\nQuantity: " + qty + "\nTimeline: " + timeline + "\n\nProject details:\n" + details + "\n\nOpen the Quotes tab of your sheet to change the status." });
  } catch (x) {}
  return out_({ ok: true, quoteId: id });
}

// ---------- ORDERS: run setupOrders once (it also asks for permission to send email) ----------
const OWNER_EMAIL = "atelierluxe.live@gmail.com", CUR = "$";
const OH = ["Order ID","Date","Name","Company","Phone","Email","Address","City","Country","Postal Code","Items","Total","Status"];
const OST = ["Pending","Confirmed","Shipped","Delivered","Cancelled"];
const OCOL = { "Pending":"#fff0b3", "Confirmed":"#c7ecc7", "Shipped":"#cfe3f7", "Delivered":"#9fd7a8", "Cancelled":"#f4c7c3" };
function setupOrders() {
  const ss = SpreadsheetApp.getActive(), s = ss.getSheetByName("Orders") || ss.insertSheet("Orders");
  s.getRange(1, 1, 1, OH.length).setValues([OH]).setFontWeight("bold").setBackground("#111111").setFontColor("#ffffff"); s.setFrozenRows(1);
  const col = OH.indexOf("Status") + 1, L = String.fromCharCode(64 + col);
  s.getRange(2, col, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(OST, true).setAllowInvalid(false).build());
  const rng = s.getRange(2, 1, 999, OH.length);
  s.setConditionalFormatRules(Object.keys(OCOL).map(k => SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$' + L + '2="' + k + '"').setBackground(OCOL[k]).setRanges([rng]).build()));
  s.getRange(2, OH.indexOf("Phone") + 1, 999, 1).setNumberFormat("@"); s.getRange(2, OH.indexOf("Postal Code") + 1, 999, 1).setNumberFormat("@");
  s.getRange(2, OH.indexOf("Date") + 1, 999, 1).setNumberFormat("dd mmm yyyy hh:mm");
  MailApp.getRemainingDailyQuota(); // makes Google ask for the permission to send the order emails
}
// Price per piece for q pieces of one product (q = pieces of that product across all colours and sizes). 0 = not allowed.
function unitFor_(p, q) { if (!p.tiers.length || q < p.tiers[0].qty) return 0; let u = 0; p.tiers.forEach(t => { if (q >= t.qty) u = t.price; }); return u; }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// Receives an order from the website. Prices are recalculated here from the sheet, never trusted from the browser.
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents);
    if (d.type === "quote") return quote_(d);   // a quote request from the Request Quote page
    const c = d.customer || {}, items = d.items || [];
    // SPAM PROTECTION for orders: hidden trap field must be empty, the form must have been open for at least 3 seconds, and one email may place only 3 orders per hour.
    const NOPE = { ok: false, error: "Could not place the order. Please try again or contact us." };
    if (String(d.website || "").trim()) return out_(NOPE);
    if (!(Number(d.t) >= 3000)) return out_(NOPE);
    const name = String(c.name || "").trim(), phone = String(c.phone || "").trim(), email = String(c.email || "").trim(), company = String(c.company || "").trim(),
      address = String(c.address || "").trim(), city = String(c.city || "").trim(), country = String(c.country || "").trim(), postal = String(c.postal || "").trim(), digits = phone.replace(/\D/g, "");
    if (name.length < 2 || !/^[0-9+()\s-]+$/.test(phone) || digits.length < 7 || digits.length > 15 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || address.length < 10 || city.length < 2 || country.length < 2)
      return out_({ ok: false, error: "Please check your details and try again." });
    if (!items.length || items.length > 200) return out_({ ok: false, error: "Your cart is empty." });
    const cache = CacheService.getScriptCache(), rk = "orl_" + email.toLowerCase().replace(/[^a-z0-9@._-]/g, "").slice(0, 80), rn = parseInt(cache.get(rk) || "0", 10), gn = parseInt(cache.get("orl_all") || "0", 10);
    if (rn >= 3 || gn >= 60) return out_({ ok: false, error: "Too many orders were sent from this email. Please contact us on WhatsApp." });
    cache.put(rk, String(rn + 1), 3600); cache.put("orl_all", String(gn + 1), 3600);
    const cat = JSON.parse(build_()), tot = {}, lines = []; let total = 0;
    const bad = { ok: false, error: "An item in your cart is no longer available or is below its minimum quantity. Please review your cart." };
    for (const it of items) { const q = parseInt(it.qty, 10); if (!(q >= 1 && q <= 100000)) return out_(bad); tot[String(it.id)] = (tot[String(it.id)] || 0) + q; }
    for (const it of items) {
      const p = cat.products.find(x => x.id === String(it.id)), q = parseInt(it.qty, 10), unit = p ? unitFor_(p, tot[p.id]) : 0;
      if (!p || !unit) return out_(bad);
      let col = "", sz = "";
      if (p.colors.length) { const k = p.colors.find(x => x.name === it.color); if (!k) return out_(bad); col = k.name; }
      if (p.sizes.length) { if (p.sizes.indexOf(String(it.size || "")) < 0) return out_(bad); sz = String(it.size); }
      const opts = [col, sz ? "Size " + sz : ""].filter(Boolean).join(", ");
      total += unit * q; lines.push(p.name + " (code " + p.id + ")" + (opts ? " - " + opts : "") + " x" + q + " @ " + CUR + unit);
    }
    total = Math.round(total * 100) / 100;
    const props = PropertiesService.getScriptProperties(), n = parseInt(props.getProperty("orderN") || "1000", 10) + 1; props.setProperty("orderN", String(n));
    const id = "AL-" + n, s = SpreadsheetApp.getActive().getSheetByName("Orders"), r = s.getLastRow() + 1;
    s.getRange(r, OH.indexOf("Phone") + 1).setNumberFormat("@"); s.getRange(r, OH.indexOf("Postal Code") + 1).setNumberFormat("@"); s.getRange(r, 2).setNumberFormat("dd mmm yyyy hh:mm");
    s.getRange(r, 1, 1, OH.length).setValues([[id, new Date(), name, company, phone, email, address, city, country, postal, lines.join("\n"), total, "Pending"]]);
    try { // email to you (reply goes straight to the customer)
      MailApp.sendEmail({ to: OWNER_EMAIL, replyTo: email, subject: "New order " + id + " - " + CUR + total,
        body: "New order " + id + " (Pending)\n\nName: " + name + (company ? "\nCompany: " + company : "") + "\nPhone: " + phone + "\nEmail: " + email + "\nAddress: " + address + ", " + city + ", " + country + (postal ? " " + postal : "") + "\n\n" + lines.join("\n") + "\n\nTotal: " + CUR + total + "\n\nPayment: contact the customer about payment.\nOpen the Orders tab of your sheet to change the status." });
    } catch (x) {}
    return out_({ ok: true, orderId: id, total: total });
  } catch (err) {
    return out_({ ok: false, error: "Could not place the order. Please try again or contact us." });
  } finally { try { lock.releaseLock(); } catch (x) {} }
}
function refreshCache() {
  const j = build_(), c = CacheService.getScriptCache(), n = Math.ceil(j.length / CHUNK), m = {};
  for (let i = 0; i < n; i++) m["cat_" + i] = j.substr(i * CHUNK, CHUNK);
  m["cat_n"] = String(n); c.putAll(m, 21600); return j;
}
function cached_() {
  const c = CacheService.getScriptCache(), n = parseInt(c.get("cat_n") || "0", 10); if (!n) return null;
  const k = []; for (let i = 0; i < n; i++) k.push("cat_" + i);
  const p = c.getAll(k); let s = ""; for (let i = 0; i < n; i++) { if (!p["cat_" + i]) return null; s += p["cat_" + i]; } return s;
}
function doGet(e) {
  let j;
  if (e && e.parameter && e.parameter.action === "catalog") j = cached_() || refreshCache();
  else j = JSON.stringify({ ok: false, error: "Use ?action=catalog" });
  return ContentService.createTextOutput(j).setMimeType(ContentService.MimeType.JSON);
}
function installSpeedTriggers() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("refreshCache").timeBased().everyMinutes(5).create();
  ScriptApp.newTrigger("refreshCache").forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
  refreshCache();
}
