// ============================================================================
// NEW DESIGN SLIDERS (home page, above the feature cards)
//
// HOW IT WORKS
//   Every line inside NEW_DESIGNS makes ONE slider. The name before the colon becomes the heading:
//       men: ["1001", "1002"],      ->  slider "New Designs for Men"
//       women: ["1003", "1004"],    ->  slider "New Designs for Women"
//       sandals: ["1005"],          ->  slider "New Designs for Sandals"
//   The numbers are product IDs from your Google Sheet (first column).
//
//   * Remove the two slashes // at the start of a line to switch it on.
//   * Add as many lines as you like. Only the first 10 sliders are shown.
//   * A line with an empty list [] shows nothing. If nothing is switched on, no slider appears at all.
//   * Use letters, numbers or _ in the name (no spaces), for example kids or leather_belts.
//   * Every line ends with a comma.
//
// OPTIONAL: your own heading for a slider. Use the same name as above, for example:
//       men: "New Jacket Designs for Men",
// ============================================================================
window.NEW_DESIGNS = {
  // men: ["1001", "1002", "1003"],
  // women: ["1004", "1005"],
};

window.NEW_DESIGN_TITLES = {
  // men: "New Jacket Designs for Men",
};
