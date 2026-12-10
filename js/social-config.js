// ============================================================================
// SOCIAL MEDIA SLIDER (the sliding row above the footer on every page)
//
// HOW IT WORKS
//   * Every line in "links" is one card in the slider. A card appears ONLY when its url is filled in.
//   * name   : shown in bold. The icon is chosen from the name: Instagram, Facebook, LinkedIn, Pinterest, YouTube,
//              TikTok, X, Google Maps. Any other name gets a grey badge with its first letter.
//   * handle : the small grey text under the name, for example "@atelierluxe".
//   * url    : the full link to your page, for example "https://www.instagram.com/atelierluxe". Empty = card hidden.
//   * icon   : optional. Your own small square picture, for example "images/social/instagram.png". Leave "" for the default badge.
//   * Every line ends with a comma.
//   * showWhatsApp: true adds a WhatsApp card automatically (from your number in config.js). false removes it.
//   * If there are no cards at all the whole slider is hidden.
// ============================================================================
window.SOCIAL = {
    eyebrow: "FOLLOW OUR WORK",
    title: "Connect with Atelier Luxe",
    text: "Collections, craftsmanship and company updates.",
    showWhatsApp: false,
    links: [
        { name: "Instagram", handle: "@atelierluxe.live", url: "https://www.instagram.com/atelierluxe.live/", icon: "images/categories/appicon/i.jpg" },
        { name: "Facebook", handle: "Atelier Luxe", url: "https://www.facebook.com/atelierluxee.live", icon: "images/categories/appicon/f.jpg" },
        { name: "LinkedIn", handle: "/company/yourpage", url: "", icon: "images/categories/appicon/l.jpg" },
        { name: "Pinterest", handle: "@yourpage", url: "", icon: "images/categories/appicon/p.jpg" },
        { name: "TikTok", handle: "@atelierluxe.live", url: "https://www.tiktok.com/@atelierluxe.live?_r=1&_t=ZS-9By6lZsSPVx", icon: "images/categories/appicon/tk.jpg" },
        { name: "Google Maps", handle: "Atelier Luxe on Google Maps", url: "https://maps.app.goo.gl/EbwEHa8CaTG8sxTX9", icon: "images/categories/appicon/g.jpg" }
    ]
};