// ============================================================================
// REQUEST A QUOTE PAGE. Edit only the text between the quotes.
// Every field of the form is required. The buttons stay switched off until all fields and the human check are correct.
// ============================================================================
window.QUOTE = {
    title: "Request a Quote",
    intro: "Tell us about your product, quantity, material and target market. Submit your enquiry directly below, or continue in WhatsApp.",

    // Smallest quantity a visitor may enter. 1 means no minimum. Set 100 to require at least 100 pieces.
    minQty: 1,

    // PRODUCT / CATEGORY drop-down. One name per line, comma after each except the last.
    categories: [
        "Recycled Leather Products", "Men Leather Jackets", "Women Leather Jackets", "Leather Coats", "Motorbike Leather Jackets",
        "Leather Vests", "Leather Skirts And Dresses", "Leather Trousers", "Leather Shorts", "Leather Bags", "Men Leather Wallets",
        "Leather Accessories", "Leather Aprons", "Leather Belts", "Leather Tags And Lanyards", "Leather Promotional Items"
    ],

    // TIMELINE drop-down.
    timelines: ["ASAP", "Within 1 month", "1 to 3 months", "3 to 6 months", "Just exploring"],

    // COUNTRY drop-down (written as one list, split at every |). Add or remove names between the bars.
    countries: "Afghanistan|Albania|Algeria|Andorra|Angola|Antigua and Barbuda|Argentina|Armenia|Australia|Austria|Azerbaijan|Bahamas|Bahrain|Bangladesh|Barbados|Belarus|Belgium|Belize|Benin|Bhutan|Bolivia|Bosnia and Herzegovina|Botswana|Brazil|Brunei|Bulgaria|Burkina Faso|Burundi|Cambodia|Cameroon|Canada|Cape Verde|Central African Republic|Chad|Chile|China|Colombia|Comoros|Congo|Costa Rica|Croatia|Cuba|Cyprus|Czech Republic|Denmark|Djibouti|Dominica|Dominican Republic|DR Congo|Ecuador|Egypt|El Salvador|Equatorial Guinea|Eritrea|Estonia|Eswatini|Ethiopia|Fiji|Finland|France|Gabon|Gambia|Georgia|Germany|Ghana|Greece|Grenada|Guatemala|Guinea|Guinea-Bissau|Guyana|Haiti|Honduras|Hong Kong|Hungary|Iceland|India|Indonesia|Iran|Iraq|Ireland|Israel|Italy|Ivory Coast|Jamaica|Japan|Jordan|Kazakhstan|Kenya|Kiribati|Kosovo|Kuwait|Kyrgyzstan|Laos|Latvia|Lebanon|Lesotho|Liberia|Libya|Liechtenstein|Lithuania|Luxembourg|Macau|Madagascar|Malawi|Malaysia|Maldives|Mali|Malta|Marshall Islands|Mauritania|Mauritius|Mexico|Micronesia|Moldova|Monaco|Mongolia|Montenegro|Morocco|Mozambique|Myanmar|Namibia|Nauru|Nepal|Netherlands|New Zealand|Nicaragua|Niger|Nigeria|North Korea|North Macedonia|Norway|Oman|Pakistan|Palau|Palestine|Panama|Papua New Guinea|Paraguay|Peru|Philippines|Poland|Portugal|Puerto Rico|Qatar|Romania|Russia|Rwanda|Saint Kitts and Nevis|Saint Lucia|Saint Vincent and the Grenadines|Samoa|San Marino|Sao Tome and Principe|Saudi Arabia|Senegal|Serbia|Seychelles|Sierra Leone|Singapore|Slovakia|Slovenia|Solomon Islands|Somalia|South Africa|South Korea|South Sudan|Spain|Sri Lanka|Sudan|Suriname|Sweden|Switzerland|Syria|Taiwan|Tajikistan|Tanzania|Thailand|Timor-Leste|Togo|Tonga|Trinidad and Tobago|Tunisia|Turkey|Turkmenistan|Tuvalu|Uganda|Ukraine|United Arab Emirates|United Kingdom|United States|Uruguay|Uzbekistan|Vanuatu|Vatican City|Venezuela|Vietnam|Yemen|Zambia|Zimbabwe".split("|"),

    // MANUFACTURING QUESTIONS AND ANSWERS (shown below the form).
    // One line per question. Replace the answers with your real ones. Delete all lines to hide the section.
    faqTitle: "Manufacturing questions and answers",
    faq: [
        { q: "How do I start a custom order?", a: "Fill in the form above with your product, quantity, timeline and project details. We will reply by email or WhatsApp." },
        { q: "How is the price decided?", a: "The price per piece depends on the quantity. Product pages show the price per piece for each quantity range. For custom items we reply with a quote after reading your details." },
        { q: "What should I write in the project details?", a: "Write the materials, colours, sizes, designs or reference pictures you have in mind, and anything else that helps us understand the order." },
        { q: "Can I order samples first?", a: "Write it in your project details and we will reply with the options." },
        { q: "How does payment work?", a: "70% is paid in advance so production can start, and 30% after you receive the product." },
        { q: "How long does production and delivery take?", a: "We confirm the timeline with you when we reply to your request." }
    ]
};