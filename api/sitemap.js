const X = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
module.exports = async (req, res) => {
  const o = `https://${req.headers.host}`; let ids = [], cats = [], mats = [], ok = false;
  try {
    const d = await (await fetch((process.env.APPS_SCRIPT_URL || "https://script.google.com/macros/s/AKfycbyk5Ogf51kIsvFDyLO7uBsDIXVJmYPPVG3NtugXSg_-Nij8PMhXkUyuLBcPUkjxnr30/exec") + "?action=catalog", { signal: AbortSignal.timeout(9000) })).json();
    ids = (d.products || []).map(p => p.id);
    cats = [...new Set((d.products || []).map(p => p.category).filter(Boolean))];
    mats = (d.materials || []).map(m => m.id); ok = true;
  } catch (e) {}
  const u = ["/", "/materials.html", "/unit.html", "/quote.html", "/policies.html", "/contact.html", "/category.html",
    ...cats.map(c => "/category.html?c=" + encodeURIComponent(c)),
    ...mats.map(m => "/material.html?id=" + encodeURIComponent(m)),
    ...ids.map(i => "/product/" + encodeURIComponent(i))];
  res.setHeader("Content-Type", "application/xml");
  res.setHeader("Cache-Control", ok ? "public, s-maxage=300, stale-while-revalidate=86400" : "public, s-maxage=30");   // a failed catalogue fetch is not kept for long
  res.send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u.map(x => `<url><loc>${X(o + x)}</loc></url>`).join("")}</urlset>`);
};
