function setPlayers(activeSheet, formats, startRow, startColumn, endPoints, timestamps, days, eventID, borders) {
  let headerFormat = formats.header;
  let color1Format = formats.alternatingColor1;
  let color2Format = formats.alternatingColor2;

  let color1Alternating = SpreadsheetApp.newColor().setRgbColor(color1Format.background).build();
  let color2Alternating = SpreadsheetApp.newColor().setRgbColor(color2Format.background).build();

  var headers;

  if (borders) {
    headers = ["", "P1", "P2", "P3", "P4", "P5", "", "Standby", "", "Manager", "Standby", "", "Timestamp", "Order", "Check In", "Open Slots"];
    headers.forEach((x, i) => {
      if (x === "") {
        activeSheet.setColumnWidth(startColumn + i, 25)
      } else {
        activeSheet.setColumnWidth(startColumn + i, 100)
      }
    })
  } else {
    headers = ["P1", "P2", "P3", "P4", "P5", "Standby", "Manager", "Standby", "Timestamp", "Order", "Check In", "Open Slots"];
  }

  let headerRange = activeSheet.getRange(startRow, startColumn, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange.setFontColors([Array(headers.length).fill(headerFormat.fontColor)]);
  headerRange.setBackgrounds([Array(headers.length).fill(headerFormat.background)]);
  headerRange.setFontWeights([Array(headers.length).fill('bold')]);
  headerRange.setFontSizes([Array(headers.length).fill(12)]);
  headerRange.setHorizontalAlignment('center')

  let timestampRange = activeSheet.getRange(startRow, startColumn + headers.length, 1, 1);
  timestampRange.setValue("=(NOW()-DATE(1970,1,1)) * 86400")
  let timestampLoc = timestampRange.getA1Notation();
  let intIdx = timestampLoc.indexOf(timestampLoc.match(/\d/));
  timestampLoc = `$${timestampLoc.slice(0, intIdx)}$${timestampLoc.slice(intIdx)}`;

  let start = endPoints[0];
  let lastRowNum = endPoints[0];
  let timestampSliceStart = 0;
  let leftCheckInColumn = activeSheet.getRange(1, startColumn + headers.indexOf("P1"), 1, headers.indexOf("P5")).getA1Notation()[0];
  let rightCheckInColumn = activeSheet.getRange(1, startColumn + headers.indexOf("P1"), 1, headers.indexOf("P5")).getA1Notation()[3];
  let timestampColumn = activeSheet.getRange(1, startColumn + headers.indexOf("Timestamp"), 1, 1).getA1Notation()[0];

  let playerColumns = [];

  let playerRanges = [];
  let totalRanges = [];
  let borderRanges = [];

  for (let i = startColumn + headers.indexOf('P1'); i < startColumn + headers.indexOf("P5")+1; i++) {
    playerColumns.push(columnToLetter(i));
  }

  let playerRule = SpreadsheetApp
    .newDataValidation()
    .requireValueInRange(SpreadsheetApp.getActiveSpreadsheet().getRangeByName("Names"))
    .build();

  //Setting conditional formatting rules for scheduling
  // =AND($N$2 > $M2 + 1800, LEN($E2&$F2&$G2&$H2&$I2)>0)
  // =AND(LEN($E4&$F4&$G4&$H4&$I4)>0, ISBLANK(E4))
  // =AND(ISBLANK(E4))
  // =AND($N$2 > -1800 + $M2, $N$2 < 1800 + $M2)
  let playerCols = playerColumns.map(x => `$${x}${start+1}`).join("&")
  let endedTimes = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(`=AND(${timestampLoc} > $${timestampColumn}${start+1} + 1800, LEN(${playerCols})>0)`)
    .setBackground('#b7b7b7')

  let currentTime = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(`=AND(${timestampLoc} > $${timestampColumn}${start+1} - 1800, ${timestampLoc} < 1800 + $${timestampColumn}${start+1})`)
    .setBackground('#b7e1cd');

  let noPlayerFormat = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(`=LEN(${playerCols})=0`)
    .setBackground('#434343')

  let missingPlayerFormat = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(`=AND(LEN(${playerCols})>0, ISBLANK(${playerColumns[0]}${start+1}))`)
    .setBackground('#f4c7c3')

  let borderFormat = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(`=ISBLANK(${playerColumns[0]}${start})`)
    .setBackground(headerFormat.background);

  // let endedTimes = SpreadsheetApp.newConditionalFormatRule()
  //   .whenFormulaSatisfied("=True");

  endPoints.slice(1).forEach((end, i) => {

    // Setting Header Format
    let header = activeSheet.getRange(start, startColumn, 1, headers.length);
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
    let alternatingRange = activeSheet.getRange(start+1, startColumn, end-start-1, headers.length)
    alternatingRange.getBandings().forEach(banding => banding.remove());
    alternatingRange.applyRowBanding(SpreadsheetApp.BandingTheme.INDIGO, false, false);
    alternatingRange.setFontColor(color1Format.fontColor);

    alternatingRange.getBandings().forEach(banding => {
      banding.setFirstRowColorObject(color1Alternating);
      banding.setSecondRowColorObject(color2Alternating);
    });

    // Adding to total range
    totalRanges.push(activeSheet.getRange(start+1, startColumn, end-start-1, headers.length));

    // Setting drop down boxes
    let playerRange = activeSheet.getRange(start+1, startColumn + headers.indexOf('P1'), end-start-1, 5);
    playerRange.clearDataValidations();
    playerRange.setDataValidation(playerRule);

    playerRanges.push(playerRange)

    headers.forEach((x, i) => {
      if (x === "") {
        let border = activeSheet.getRange(start+1, startColumn + i, end-start-1, 1)
        borderRanges.push(border);
        border.merge();
      }
    })

    let managerRange = activeSheet.getRange(start + 1, startColumn + headers.indexOf('Manager'), end-start-1, 1);
    managerRange.clearDataValidations();
    managerRange.setDataValidation(playerRule);

    // Settings values for timestamps
    let minRange = Math.min(end-start-1, timestamps.length - timestampSliceStart)
    let timestampRange = activeSheet.getRange(start+1, startColumn + headers.indexOf("Timestamp"), minRange, 1);

    let timestampSlice = timestamps.slice(timestampSliceStart, timestampSliceStart + minRange);

    timestampSliceStart += minRange

    timestampRange.setValues(timestampSlice.map(x => [x]));

    // Setting equations for check in and timestamps
    let checkInRange = activeSheet.getRange(start+1, startColumn + headers.indexOf("Check In"), 1, 1);
    let orderRange = activeSheet.getRange(start+1, startColumn + headers.indexOf("Order"), 1, 1);
    let openSlotsRange = activeSheet.getRange(start+1, startColumn + headers.indexOf("Open Slots"), 1, 1);

    let lastrow = `${leftCheckInColumn}${lastRowNum}:${rightCheckInColumn}${lastRowNum}`;
    let rows = `${leftCheckInColumn}${start+1}:${rightCheckInColumn}${end-1}`;
    let checkIn = `=CheckIn({arrayformula(VLOOKUP({${lastrow}}, Data, 3, FALSE))}, {arrayformula(VLOOKUP({${rows}}, Data, 3, FALSE))}, ${timestampColumn}${start+1}:${timestampColumn}${end-1}, Channel1ID, ForceRefresh!A1)`

    lastRowNum = end-1

    var order;

    if (eventID % 3 == 0 && eventID > 15) {
      order = `=OrderCC(${rows},ARRAYFORMULA(GETCCTEAMS(${rows})), HighTarget, LowTarget, ${timestampColumn}${start+1}:${timestampColumn}${end-1}, ForceRefresh!A1)`;
    } else {
      order = `=OrderMarathon(${rows}, ARRAYFORMULA(GETTEAMS(${rows})), ${timestampColumn}${start+1}:${timestampColumn}${end-1}, ForceRefresh!A1)`;
    }

    let openSlots = `=openSlots(${rows}, ${timestampColumn}${start+1}:${timestampColumn}${end-1}, ForceRefresh!A1)`

    checkInRange.setValue(checkIn)
    orderRange.setValue(order)
    openSlotsRange.setValue(openSlots);

    start = end;
  })

  let rules = activeSheet.getConditionalFormatRules()

  endedTimes
    .setRanges(totalRanges)
    .build();

  currentTime
    .setRanges(totalRanges)
    .build();

  noPlayerFormat
    .setRanges(totalRanges)
    .build();

  missingPlayerFormat
    .setRanges(playerRanges)
    .build();

  if (borderRanges.length > 0) {
    borderFormat
      .setRanges(borderRanges)
      .build();

    rules.push(borderFormat);
  }

  rules.push(endedTimes, currentTime, noPlayerFormat, missingPlayerFormat);
  activeSheet.setConditionalFormatRules(rules);

  return headers.length;
}

function test(input) {
  return JSON.stringify(input)
}
