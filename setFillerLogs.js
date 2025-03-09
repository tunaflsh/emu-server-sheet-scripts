function setFillerLogs(activeSheet, formats, startRow, startColumn, endPoints, days, borders) {
  let headerFormat = formats.header;
  let color1Format = formats.alternatingColor1;
  let color2Format = formats.alternatingColor2;

  let color1Alternating = SpreadsheetApp.newColor().setRgbColor(color1Format.background).build();
  let color2Alternating = SpreadsheetApp.newColor().setRgbColor(color2Format.background).build();

  var headers;
  var snipeColumn;
  var origFillerColumn;

  if (borders) {
    headers = [["", "Emergency", "Stand by", "Snipe", "Canceled", "Didn't show up", "", "Tech issues", "Sekai ban", "Oversleep", "Double book", "", " ", "", " "],
               ["", "Filler that doesn't fit in Schedule sheet", "", "", "", "", "", "Original Filler", "", "", "", "", "Additional Notes", "", "Manager"]];
    headers[0].forEach((x, i) => {
      if (x === "") {
        activeSheet.setColumnWidth(startColumn + i, 25)
      } else {
        activeSheet.setColumnWidth(startColumn + i, 100)
      }
    })
    snipeColumn = startColumn + 1;
    origFillerColumn = startColumn + 7;
    notesColumn = startColumn + 12;
    managerColumn = startColumn + 14;
  } else {
    headers = [["Emergency", "Stand by", "Snipe", "Canceled", "Didn't show up", "Tech issues", "Sekai ban", "Oversleep", "Double book", " ", " "],
               ["", "Filler that doesn't fit in Schedule sheet", "", "", "", "Original Filler", "", "", "", "Additional Notes", "Manager"]];
    snipeColumn = startColumn;
    origFillerColumn = startColumn + 5;
    notesColumn = startColumn + 9;
    managerColumn = startColumn + 10;
  }

  let headerRange = activeSheet.getRange(startRow, startColumn, 2, headers[0].length);
  headerRange.setValues(headers);
  headerRange.setFontColor(headerFormat.fontColor);
  headerRange.setBackground(headerFormat.background);
  headerRange.setFontWeight('bold');
  headerRange.setFontSize(12);
  headerRange.setHorizontalAlignment('center');

  activeSheet.getRange(startRow+1, snipeColumn, 1, 5).merge()
  reasonSnipeRange = activeSheet.getRange(startRow, snipeColumn, 1, 5);
  reasonSnipeRange.setFontSize(10);
  reasonSnipeRange.setFontColor('#000000');
  reasonSnipeRange.setBackgrounds([['#ee6666', '#ffdd45', '#0077dd', '#34dd9a', '#99cdff']]);

  activeSheet.getRange(startRow+1, origFillerColumn, 1, 4).merge()
  reasonOrigFillerRange = activeSheet.getRange(startRow, origFillerColumn, 1, 4);
  reasonOrigFillerRange.setFontSize(10);
  reasonOrigFillerRange.setFontColor('#000000');
  reasonOrigFillerRange.setBackgrounds([['#7f7f7f', '#bb88ed', '#9aeede', '#ff66bc']]);

  let start = endPoints[0];

  let totalRanges = [];
  let playerColumns = [];

  for (let i = snipeColumn; i < snipeColumn + 5; i++) {
    playerColumns.push(columnToLetter(i));
  }
  for (let i = origFillerColumn; i < origFillerColumn + 4; i++) {
    playerColumns.push(columnToLetter(i));
  }
  for (let i = managerColumn; i < managerColumn + 1; i++) {
    playerColumns.push(columnToLetter(i));
  }
  for (let i = notesColumn; i < notesColumn + 1; i++) {
    playerColumns.push(columnToLetter(i));
  }

  let playerRule = SpreadsheetApp
    .newDataValidation()
    .requireValueInRange(SpreadsheetApp.getActiveSpreadsheet().getRangeByName("Names"))
    .build();

  //Setting conditional formatting rules for scheduling
  let noPlayerFormat = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(`=LEN(${playerColumns.map(x => `$${x}${start+1}`).join("&")})=0`)
    .setBackground('#434343')

  endPoints.slice(1).forEach((end, i) => {
    // Setting Header Format
    let header = activeSheet.getRange(start, startColumn, 1, headers[0].length);
    header.mergeAcross();
    header.setValue(`     ${days[i]} - Day ${i+1}`);
    header.setHorizontalAlignment("left");
    header.setFontColor(headerFormat.fontColor);
    header.setBackground(headerFormat.background);
    header.setFontSize(28)

    if (end - start - 1 <= 0 ) {
      return
    }

    // Setting alternating colors and condition formatting
    let alternatingRange = activeSheet.getRange(start+1, startColumn, end-start-1, headers[0].length)
    alternatingRange.getBandings().forEach(banding => banding.remove());
    alternatingRange.applyRowBanding(SpreadsheetApp.BandingTheme.INDIGO, false, false);
    alternatingRange.setFontColor(color1Format.fontColor);

    alternatingRange.getBandings().forEach(banding => {
      banding.setFirstRowColorObject(color1Alternating);
      banding.setSecondRowColorObject(color2Alternating);
    });

    // Setting drop down boxes
    let snipeRange = activeSheet.getRange(start+1, snipeColumn, end-start-1, 5);
    snipeRange.clearDataValidations();
    snipeRange.setDataValidation(playerRule);
    snipeRange.setFontColor('#000000');

    let origFillerRange = activeSheet.getRange(start+1, origFillerColumn, end-start-1, 4);
    origFillerRange.clearDataValidations();
    origFillerRange.setDataValidation(playerRule);
    origFillerRange.setFontColor('#000000');

    headers[0].forEach((x, i) => {
      if (x === "") {
        let border = activeSheet.getRange(start+1, startColumn + i, end-start-1, 1)
        border.setBackground(headerFormat.background);
        border.merge();
      }
    })

    let managerRange = activeSheet.getRange(start+1, managerColumn, end-start-1, 1);
    managerRange.clearDataValidations();
    managerRange.setDataValidation(playerRule);
    managerRange.setFontColor('#000000');

    //Additional Notes
    let notesRange = activeSheet.getRange(start+1, notesColumn, end-start-1, 1);
    notesRange.setFontColor('#000000');

    totalRanges.push(snipeRange, origFillerRange, managerRange, notesRange)

    start = end;
  })

  let rules = activeSheet.getConditionalFormatRules()

  noPlayerFormat
    .setRanges(totalRanges)
    .build();

  activeSheet.setConditionalFormatRules(rules.concat([noPlayerFormat]))

  return headers[0].length;
}
