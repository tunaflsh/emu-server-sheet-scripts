function setFillerLogs(activeSheet, formats, startRow, startColumn, endPoints, days) {
  let headerFormat = formats.header;
  let color1Format = formats.alternatingColor1;
  let color2Format = formats.alternatingColor2;

  let color1Alternating = SpreadsheetApp.newColor().setRgbColor(color1Format.background).build();
  let color2Alternating = SpreadsheetApp.newColor().setRgbColor(color2Format.background).build();

  let notesColumn = startColumn + 1;
  let managerColumn = startColumn + 3;
  let missingFillerColumn = startColumn + 5;
  let replacmentColumn = startColumn + 14;
  let snipeColumn = startColumn + 23;

  var header = ["",
                "Notes",
                "",
                "Manager",
                "",
                "", "Missing Filler", "", "", "", "", "", "",
                "",
                "", "Replacement", "", "", "", "", "", "",
                "",
                "", "Snipe/Overfill", "", "", "", "", "", ""];
  activeSheet.setColumnWidths(startColumn, header.length, 100);
  activeSheet.setColumnWidth(startColumn + 1, 200);
  let borders = [0, 2, 4, 13, 22];
  borders.forEach(i => {
    activeSheet.setColumnWidth(startColumn + i, 25);
  });
  for (let i = 1; i < 8; i += 2) {
    activeSheet.setColumnWidth(i+missingFillerColumn, 45);
    activeSheet.setColumnWidth(i+replacmentColumn, 45);
    activeSheet.setColumnWidth(i+snipeColumn, 45);
  }

  let headerRange = activeSheet.getRange(startRow, startColumn, 1, header.length);
  headerRange.setValues([header]);
  headerRange.setFontColor(headerFormat.fontColor);
  headerRange.setBackground(headerFormat.background);
  headerRange.setFontWeight('bold');
  headerRange.setFontSize(12);
  headerRange.setHorizontalAlignment('center');

  activeSheet.getRange(startRow, missingFillerColumn, 1, 8).merge();
  activeSheet.getRange(startRow, replacmentColumn, 1, 8).merge();
  activeSheet.getRange(startRow, snipeColumn, 1, 8).merge();

  let start = endPoints[0];

  let totalRanges = [];
  let contentColumns = [];

  contentColumns.push(columnToLetter(notesColumn));
  contentColumns.push(columnToLetter(managerColumn));
  for (let i = 0; i < 8; i++) {
    contentColumns.push(columnToLetter(i + missingFillerColumn));
    contentColumns.push(columnToLetter(i + replacmentColumn));
    contentColumns.push(columnToLetter(i + snipeColumn));
  }

  //Setting dropdown
  let playerRule = SpreadsheetApp
    .newDataValidation()
    .requireValueInRange(SpreadsheetApp.getActiveSpreadsheet().getRangeByName("Names"))
    .build();
  let reasonRule = SpreadsheetApp
    .newDataValidation()
    .requireValueInRange(SpreadsheetApp.getActiveSpreadsheet().getRangeByName("Reasons"))
    .build();
  let comesFromRule = SpreadsheetApp
    .newDataValidation()
    .requireValueInRange(SpreadsheetApp.getActiveSpreadsheet().getRangeByName("ComesFrom"))
    .build();

  //Setting conditional formatting rules for scheduling
  let reasonRange = SpreadsheetApp.getActive().getSheetByName("Glossary").getRange("A1:A1000");
  let reasons = reasonRange.getValues().map(x => x[0]);
  let fontColors = reasonRange.getFontColors().map(x => x[0]);
  let bgColors = reasonRange.getBackgrounds().map(x => x[0]);
  let fontWeights = reasonRange.getFontWeights().map(x => x[0]);

  let emptyFormat = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(`=LEN(${contentColumns.map(x => `$${x}${start+1}`).join("&")})=0`)
    .setBackground('#434343');

  let reasonFormats = reasons.map((reason, i) => {
    if (reason != "") {
      let formatRule = SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo(reason);

      formatRule.setFontColor(fontColors[i]);
      formatRule.setBackground(bgColors[i]);
      formatRule.setBold(fontWeights[i] == "bold");
      formatRule
        .setRanges([activeSheet.getRange('A3:ZZ300')])
        .build();

      return formatRule;
    }
  })

  reasonFormats = reasonFormats.filter(x => x);

  endPoints.slice(1).forEach((end, i) => {
    // Setting Header Format
    let _header = activeSheet.getRange(start, startColumn, 1, header.length);
    _header.mergeAcross();
    _header.setValue(`     ${days[i]} - Day ${i+1}`);
    _header.setHorizontalAlignment("left");
    _header.setFontColor(headerFormat.fontColor);
    _header.setBackground(headerFormat.background);
    _header.setFontSize(28)

    if (end - start - 1 <= 0 ) {
      return
    }

    // Setting alternating colors and condition formatting
    let alternatingRange = activeSheet.getRange(start+1, startColumn, end-start-1, header.length)
    alternatingRange.getBandings().forEach(banding => banding.remove());
    alternatingRange.applyRowBanding(SpreadsheetApp.BandingTheme.INDIGO, false, false);
    alternatingRange.setFontColor(color1Format.fontColor);

    alternatingRange.getBandings().forEach(banding => {
      banding.setFirstRowColorObject(color1Alternating);
      banding.setSecondRowColorObject(color2Alternating);
    });

    // player dropdown boxes
    let playerRanges = [activeSheet.getRange(start+1, managerColumn, end-start-1, 1)];
    for (let i = 0; i < 8; i += 2) {
      playerRanges.push(
        activeSheet.getRange(start+1, i+missingFillerColumn, end-start-1, 1),
        activeSheet.getRange(start+1, i+replacmentColumn, end-start-1, 1),
        activeSheet.getRange(start+1, i+snipeColumn, end-start-1, 1)
      );
    }
    playerRanges.forEach(range => {
      range.clearDataValidations();
      range.setDataValidation(playerRule);
      range.setFontColor('#ffffff');
    });

    // reason dropdown boxes
    let reasonRanges = [];
    for (let i = 1; i < 8; i += 2) {
      console.log(missingFillerColumn);
      [[missingFillerColumn, reasonRule],
       [replacmentColumn, comesFromRule],
       [snipeColumn, comesFromRule]].forEach(x => {
          let column = x[0];
          let rule = x[1];
          let range = activeSheet.getRange(start+1, i+column, end-start-1, 1);
          range.clearDataValidations();
          range.setDataValidation(rule);
          reasonRanges.push(range);
      });
    }

    borders.forEach(i => {
      let border = activeSheet.getRange(start+1, startColumn + i, end-start-1, 1);
      border.setBackground(headerFormat.background);
      border.merge();
    })

    //Additional Notes
    let notesRange = activeSheet.getRange(start+1, notesColumn, end-start-1, 1);
    notesRange.setFontColor('#ffffff');

    totalRanges.push(notesRange, ...playerRanges, ...reasonRanges);

    start = end;
  })

  let rules = activeSheet.getConditionalFormatRules()

  emptyFormat
    .setRanges(totalRanges)
    .build();

  activeSheet.setConditionalFormatRules(rules.concat([emptyFormat, ...reasonFormats]))

  return header.length;
}
