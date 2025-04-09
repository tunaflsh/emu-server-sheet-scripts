function formatSheet() {
  let teamSheet = SpreadsheetApp.getActive().getSheetByName('Teams');
  let sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();

  sheets = sheets.map(x => x.getName()).filter((x) => {
    return x.startsWith('Schedule') ||
      x == 'Settings' ||
      x == 'Logs' ||
      x == 'Hours';
  })

  let ui = SpreadsheetApp.getUi();

  if (sheets.length == 0) {
    ui.alert("Please create a spreadsheet before pressing this button");
    return;
  }
  
  let range = teamSheet.getRange("A2:A1000");
  let names = range.getValues().map(x => x[0])

  let fontColors = range.getFontColors().map(x => x[0]);
  let bgColors = range.getBackgrounds().map(x => x[0]);
  let fontWeights = range.getFontWeights().map(x => x[0]);

  sheets.forEach(sheetName => {

    let sheet = SpreadsheetApp.getActive().getSheetByName(sheetName)

    let rules = sheet.getConditionalFormatRules().filter(rule => {
      return rule.getBooleanCondition().getCriteriaType().toString() != "TEXT_EQUAL_TO"
    });

    let header = sheet.getRange('1:1').getValues();
    var highlightRanges;
    switch (sheetName) {
      case 'Logs':
        highlightRanges = sheet.getRangeList([
          "B2:B1000", "D2:D1000", "F2:F1000"
        ]).getRanges();
        break;
      case 'Hours':
        highlightRanges = [sheet.getRange("A2:A1000")];
        break;
      default:
        let p1 = columnToLetter(header[0].indexOf("P1") + 1);
        let p5 = columnToLetter(header[0].indexOf("P5") + 1);
        let mana = columnToLetter(header[0].indexOf("Manager") + 1);
        highlightRanges = sheet.getRangeList([
          `${p1}3:${p5}1000`,
          `${mana}3:${mana}1000`
        ]).getRanges();
    }

    let newRules = names.map((name, i) => {
      if (name != "") {
        let formatRule = SpreadsheetApp.newConditionalFormatRule()
          .whenTextEqualTo(name)

        if (fontColors[i] != "#ffffff") {
          formatRule.setFontColor(fontColors[i])
        }
        if (bgColors[i] != "#ffffff") {
          formatRule.setBackground(bgColors[i])
        }
        if (fontWeights[i] == "bold") {
          formatRule.setBold(true);
        }

        formatRule
        .setRanges(highlightRanges)
        .build()
        
        return formatRule
      }
    });

    newRules = newRules.filter(x => x);

    sheet.setConditionalFormatRules(rules.concat(newRules));
  })
}
