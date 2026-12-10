// Serves product.html with Open Graph tags in the raw HTML so WhatsApp shows a preview.
const fs = require("fs"), path = require("path");
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
module.exports = async (req, res) => {
  let html;
  try { html = fs.readFileSync(path.join(process.cwd(), "product.html"), "utf8"); }
  catch (e) { html = await (await fetch(`https://${req.headers.host}/product.html`, { signal: AbortSignal.timeout(5000) })).text(); }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
  try {
    const origin = `https://${req.headers.host}`, id = String(req.query.id || "").trim();
    const d = await (await fetch((process.env.APPS_SCRIPT_URL || "https://script.google.com/macros/s/AKfycbyk5Ogf51kIsvFDyLO7uBsDIXVJmYPPVG3NtugXSg_-Nij8PMhXkUyuLBcPUkjxnr30/exec") + "?action=catalog", { signal: AbortSignal.timeout(7000) })).json();
    const p = (d.products || []).find(x => x.id === id);
    if (p) {
      let img = p.images[0] || ""; if (img && !/^https?:/i.test(img)) img = origin + (img[0] === "/" ? "" : "/") + img;
      const t = esc(p.name + " | Atelier Luxe"), desc = esc((p.description || "Atelier Luxe product").replace(/\s+/g, " ").slice(0, 200)), url = esc(origin + "/product/" + encodeURIComponent(p.id));
      const tags = `<title>${t}</title><link rel="canonical" href="${url}"><meta property="og:type" content="product"><meta property="og:title" content="${t}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}">` +
        (img ? `<meta property="og:image" content="${esc(img)}"><meta name="twitter:image" content="${esc(img)}">` : "") +
        `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${t}"><meta name="twitter:description" content="${desc}">`;
      html = html.replace(/<title>.*?<\/title>/, "").replace(/<meta property="og:[^>]*>/g, "").replace("</head>", tags + "</head>");
    }
  } catch (e) { /* any failure: fall back to plain product.html */ }
  res.status(200).send(html);
};
