function setBackground(activeSheet, formats, startRow, startColumn) {
  let backgroundFormat = formats.background;

  let backgroundRange = activeSheet.getRange(startRow, startColumn, 1000, 100);
  let formatRule = SpreadsheetApp.newConditionalFormatRule().whenCellEmpty();

  if (backgroundFormat.fontColor) {
    formatRule.setFontColor(backgroundFormat.fontColor);
  }

  if (backgroundFormat.background) {
    formatRule.setBackground(backgroundFormat.background)
  }

  formatRule
  .setRanges([backgroundRange])
  .build()

  let rules = activeSheet.getConditionalFormatRules()

  // activeSheet.setConditionalFormatRules(rules.concat([formatRule]))
}

function clearBackground(activeSheet, startRow, startColumn) {
  let backgroundRange = activeSheet.getRange(startRow, startColumn, 1000, 100);
  backgroundRange.clearFormat();
  backgroundRange.clearContent();
  backgroundRange.clearDataValidations();
}

function clearBackgroundDebug() {
  let activeSheet = SpreadsheetApp.getActive().getSheetByName('Settings')
  
  activeSheet.setConditionalFormatRules(activeSheet.getConditionalFormatRules().slice(0, 2));
  clearBackground(activeSheet, 3, 4);
}
