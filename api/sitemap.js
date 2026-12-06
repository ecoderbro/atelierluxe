module.exports = async(req, res) => {
        const o = `https://${req.headers.host}`;
        let ids = [];
        try { ids = (await (await fetch(process.env.APPS_SCRIPT_URL + "?action=catalog")).json()).products.map(p => p.id); } catch (e) {}
        const u = ["/", "/materials.html", "/unit.html", "/quote.html", "/policies.html", "/contact.html", ...ids.map(i => "/product/" + encodeURIComponent(i))];
        res.setHeader("Content-Type", "application/xml");
        res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
        res.send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${u.map(x => `<url><loc>${o}${x}</loc></url>`).join("")}</urlset>`);
};