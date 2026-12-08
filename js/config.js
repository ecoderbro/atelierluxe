// ============================================================================
// ATELIER LUXE - MAIN SETTINGS.  Edit only the text between the quotes "like this".
// Contact details are read from here everywhere else on the website.
// ============================================================================
window.CFG = {
    brand: "Atelier Luxe",
    whatsapp: "923248732503", // WhatsApp number for links: country code + number, no + and no spaces
    whatsappDisplay: "03248732503", // how the number is shown to visitors
    email: "atelierluxe.live@gmail.com",
    address: "City Chawinda Old Zafarwal Road , Tehsil Pasrur, District Sialkot", // leave empty to hide the address (the footer location is set in js/site-config.js)
    scriptUrl: "https://script.google.com/macros/s/AKfycbyk5Ogf51kIsvFDyLO7uBsDIXVJmYPPVG3NtugXSg_-Nij8PMhXkUyuLBcPUkjxnr30/exec", // your Google Apps Script web app URL
    tagline: "Your Design Our Craftsmanship", // the line under the name in the hero picture
    currency: "$", // prices are shown in US dollars

    // Text of the "Shipping and order protection" box on every product page. Replace with your real terms.
    shippingNote: "Shipping details are confirmed by us when we contact you about your order.",
    paymentNote: "70% is advance and other 30% when product are delivered.",
    guaranteeNote: "We confirm delivery details with you when we contact you about your order.",
    refundNote: "We share the refund terms with you when we confirm your order.",

    // The slim strip under the hero picture (the product / category / material counts are added automatically).
    trust: ["100% Trusted", "B2B and Retail enquiries welcome", "Chat with us directly on WhatsApp"],

    // Heading and line above the category boxes on the home page.
    collectionsTitle: "Our Collections",
    collectionsNote: "Choose a category to see all its products.",

    // ------------------------------------------------------------------------
    // FEATURE CARDS  (the row of small cards on the home page)
    // Every card is ONE line between the { } brackets, and every line ends with a comma
    // except the last one. To add a card copy a line, to remove a card delete its line.
    //   title : the bold heading of the card
    //   text  : the sentence under it
    //   image : the picture of the card. Save the picture in the folder images/features and write its path here,
    //           for example "images/features/feature-1.jpg". Write "" (two quotes) if the card should have no picture.
    //           Best size: square, 600 x 600 px, under 100 KB.
    // ------------------------------------------------------------------------
    features: [
        { title: "Browse the catalogue", text: "See every product with its pictures and details.", image: "images/categories/customPictures/how-1.jpg" },
        { title: "Learn about materials", text: "Read about materials on our Materials page.", image: "images/categories/customPictures/how-2.jpg" },
        { title: "B2B orders", text: "B2B enquiries are welcome.", image: "images/categories/customPictures/how-3.jpg" },
        { title: "Chat on WhatsApp", text: "Message us directly and quote the product code.", image: "images/categories/customPictures/how-4.jpg" },
        { title: "Contact us", text: "Reach us on WhatsApp or by email for details.", image: "images/categories/customPictures/how-5.jpg" }
    ],

    // ------------------------------------------------------------------------
    // "WHY CHOOSE US" BAND  (the dark band on the home page)
    //   whyTitle : the heading of the band
    //   whyImage : the picture behind the band. Save it in the folder images and write its path, for example
    //              "images/why-bg.jpg". Write "" for a plain black band. Best size: 1600 x 600 px, under 200 KB.
    //   why      : the items. Same rules as the feature cards above (one line each, comma after every line but the last).
    //     title / text : heading and sentence
    //     image        : optional small round picture above the heading (square, 200 x 200 px).
    //                    Write the path, for example "images/why/why-1.jpg", or "" for no picture.
    // ------------------------------------------------------------------------
    whyTitle: "Why choose Atelier Luxe",
    whyImage: "images/why-bg.jpg",
    why: [
        { title: "Direct contact", text: "Chat with us directly on WhatsApp.", image: "images/categories/customPictures/feature-1.jpg" },
        { title: "Product codes", text: "Every product has its own code to quote when you message us.", image: "images/categories/customPictures/feature-2.jpg" },
        { title: "Clear details", text: "Pictures and details on every product page.", image: "images/categories/customPictures/feature-3.jpg" },
        { title: "Bulk enquiries", text: "B2B enquiries welcome.", image: "images/categories/customPictures/feature-4.jpg" }
    ]
};