function formatSheet() {
  let teamSheet = SpreadsheetApp.getActive().getSheetByName('Teams');
  let sheets = SpreadsheetApp.getActiveSpreadsheet().getSheets();

  let scheduleSheets = sheets.map(x => x.getName()).filter((x) => {
    return x.toLowerCase().startsWith('schedule') ||
      x.toLowerCase() == 'settings' ||
      x.toLowerCase() == 'logs';
  })

  let ui = SpreadsheetApp.getUi();

  if (scheduleSheets.length == 0) {
    ui.alert("Please create a spreadsheet before pressing this button");
    return;
  }
  
  let range = teamSheet.getRange("A2:A1000");
  let names = range.getValues().map(x => x[0])

  let fontColors = range.getFontColors().map(x => x[0]);
  let bgColors = range.getBackgrounds().map(x => x[0]);
  let fontWeights = range.getFontWeights().map(x => x[0]);

  scheduleSheets.forEach(sheetName => {

    let scheduleSheet = SpreadsheetApp.getActive().getSheetByName(sheetName)

    let rules = scheduleSheet.getConditionalFormatRules().filter(rule => {
      return rule.getBooleanCondition().getCriteriaType().toString() != "TEXT_EQUAL_TO"
    });

    let header = scheduleSheet.getRange('1:1').getValues();
    var highlightRanges;
    if (sheetName.toLowerCase() == 'logs') {
      highlightRanges = scheduleSheet.getRangeList([
        "B2:B1000", "D2:D1000", "F2:F1000"
      ]).getRanges();
    } else {
      let p1 = columnToLetter(header.indexOf("P1"));
      let p5 = columnToLetter(header.indexOf("P5"));
      let mana = columnToLetter(header.indexOf("Manager"));
      highlightRanges = scheduleSheet.getRangeList([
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

    scheduleSheet.setConditionalFormatRules(rules.concat(newRules));
  })
}
