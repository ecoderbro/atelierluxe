// ============================================================================
// BANK DETAILS (shown on the Checkout page under the order summary, and on the order confirmation page)
//
// HOW IT WORKS
//   * Type your real details between the quotes of "value". A row with an empty value is hidden.
//   * If every value is empty, the bank box and the "Make an online deposit" banner are hidden completely.
//   * headline : the banner at the top of the Checkout page.
//   * note     : the small text under the bank details.
//   * To add a row (for example "Branch code"), copy one line and change the label. Every line ends with a comma.
// ============================================================================
window.BANK = {
    headline: "Make an online deposit for a quicker reply",
    note: "After the deposit, please send the payment receipt on WhatsApp together with your order number.",
    details: [
        { label: "Bank name", value: "Habib Bank Limited" },
        { label: "Account title", value: "Muhammad Adil " },
        { label: "Account number", value: "05667901348503" },
        { label: "IBAN", value: "PK77HABB0005667901348503" },
        { label: "SWIFT / BIC code", value: "" },
        { label: "Branch / address", value: "8PW3+MC9, near HBL, Chawinda" }
    ]
};