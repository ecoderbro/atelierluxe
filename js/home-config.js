// ============================================================================
// HOME PAGE SECTIONS AND MENU SETTINGS. Edit only the text between the quotes.
// A section whose list is empty ( [] ) is simply hidden.
// ============================================================================
window.HOME = {

    // ---- MENU: order of the columns in the "Leather Wear" menu --------------
    // The columns come from the "Section" column of your Products tab (Men, Women, Sandals, Shoes and your own).
    // Sections not written here come after these, in the order they appear in the sheet.
    menuSectionOrder: ["Men", "Women", "Sandals", "Shoes"],

    // ---- HOW ORDERING WORKS (numbered steps) ---------------------------------
    // One line per step, comma after each line except the last. Delete all lines to hide the section.
    howTitle: "How ordering works",
    howSteps: [
        { title: "Choose your products", text: "Browse the catalogue and open a product to see its pictures, colours, sizes and price per piece." },
        { title: "Enter your quantities", text: "Pick pieces per colour and size. The price per piece depends on the total pieces of that product." },
        { title: "Place your order", text: "Send your details. We will contact you about payment as soon as we see your order." },
        { title: "We confirm the details", text: "We confirm shipping and delivery details with you." }
    ],

    // ---- CUSTOM ORDERS (shown on every page except the Checkout page) -----------
    // Pictures (optional): list them in customPictures below, one path per line, up to 8. 4:3 shape, under 150 KB each.
    // The file must really exist in that folder (and be pushed to GitHub). Use lowercase names without spaces.
    // If you remove the customPictures lines completely, the website looks for images/custom/custom-1.jpg to custom-4.jpg.
    // Write "" for customTitle to hide the whole section.
    customTitle: "Custom orders",
    customPictures: [
        "images/categories/customPictures/custom-1.jpg",
        "images/categories/customPictures/custom-2.jpg",
        "images/categories/customPictures/custom-3.jpg",
        "images/categories/customPictures/custom-4.jpg"
    ],
    customText: "Have your own design? Tell us about it in the quote form: your product, quantity and details. We will get back to you.",
    customButton: "Request a quote",

    // ---- MATERIALS PREVIEW (home page and Our Unit page) ------------------------
    // Shows up to 4 materials from the Materials tab. Write "" to hide the section.
    materialsTitle: "Our materials",

    // ---- TESTIMONIALS AND CLIENT LOGOS ----------------------------------------
    // Only add REAL ones. Leave both lists empty to hide the section.
    // Testimonial example:  { quote: "Great quality.", name: "Ali Khan", company: "Khan Traders" },
    testimonialsTitle: "What our clients say",
    testimonials: [],
    // Logo example (a picture saved in images/clients):  "images/clients/logo-1.png",
    logosTitle: "Our clients",
    clientLogos: [],

    // ---- FREQUENTLY ASKED QUESTIONS (shown on every page, above the social media slider) ----
    // One line per question. Replace the answers with your real ones. Delete all lines to hide the section.
    faqTitle: "Frequently asked questions",
    faq: [
        { q: "What is the minimum order?", a: "Every product page shows its minimum order quantity and the price per piece." },
        { q: "Can I mix colours and sizes?", a: "Yes. Choose the pieces per colour and size. The price per piece depends on the total pieces of that product." },

        {
            q: "How do I pay?",
            a: `We accept payments through bank transfer to our HBL (Habib Bank Limited) account in Pakistan.

          Our payment policy requires a 70% advance payment to confirm your order and begin production. The remaining 30% is payable according to the agreed payment terms before order dispatch.

          Bank Details:
          Bank: HBL (Habib Bank Limited)
          Account Name: Muhammad Adil
          IBAN: PK77HABB0005667901348503

          Once payment is completed, please share the transaction receipt with our team for verification.

          For international B2B clients, payment arrangements can be discussed directly with our sales team.

          At Atelier Luxe, we maintain a transparent payment process to ensure a smooth and secure business relationship.`
        },
        { q: "How do I ask for a custom design?", a: "Use the Request Quote button and describe your product, quantity and details. We will get back to you." },

        {
            q: "How long does delivery take?",
            a: "Delivery time depends on the material, product details, and order quantity. Sample orders generally take 7 to 10 days, while bulk orders typically take 23 to 28 days."
        },
    ],

    // ---- FINAL CALL TO ACTION (band above the footer) ---------------------------
    ctaTitle: "Ready to order?",
    ctaText: "Chat with us on WhatsApp or send a quote request. We reply as soon as we can."
};