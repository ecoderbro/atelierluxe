// ============================================================================
// FEATURED PRODUCTS SLIDER (home page, right under the category boxes)
//
// HOW IT WORKS
//   1. Open your Google Sheet and find the product you want to show. Copy its ID (the first column).
//   2. Paste the ID between the quotes inside the ids list below, separated by commas.
//   3. Save the file and push to GitHub. The slider appears. If the list is empty the slider is hidden.
//
// EXAMPLE (this shows three products):
//   ids: ["1001", "1002", "1046"]
//
// Products that are not Active in the sheet, or whose ID does not exist, are skipped without any error.
// ============================================================================
window.FEATURED = {
    title: "Featured Products", // the heading above the slider. Change it if you like.
    ids: [
        1004,
        1008,
        1009,
        12123434,
        56794
    ]
};