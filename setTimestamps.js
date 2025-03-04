function setTimestamps(activeSheet, formats, startRow, startColumn, timestamps, timestampsDay) {
  let timestampLength = timestamps[0][0].length;
  let headerFormat = formats.header;
  let color1Format = formats.color1;
  let color2Format = formats.color2;
  let endPoints = [];
  let hourRanges = [];

  console.log(startColumn);
  console.log(timestamps[0].length);

  let activeHourFormat = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(`=LEN(` +
                          `$${columnToLetter(startColumn+timestamps[0][0].length)}` +
                          `${startRow+timestamps[0].length+1}` +
                          `&$${columnToLetter(startColumn+timestamps[0][0].length+1)}` +
                          `${startRow+timestamps[0].length+1})>0`)
    .setBackground('#6d9eeb');

  timestamps.forEach((x, i) => {
    range = activeSheet.getRange(startRow, startColumn, x.length, timestampLength)

    range.setValues(x)
    range.setHorizontalAlignment("center");
    range.setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER)

    if (i == 0) {
      headerRange = activeSheet.getRange(startRow, startColumn, x.length, timestampLength);
      headerRange.setFontWeight("bold");
      headerRange.setBackground(headerFormat.background);
      headerRange.setFontColor(headerFormat.fontColor);
      headerRange.setFontSize(12);

    } else {
      headerRange = activeSheet.getRange(startRow, startColumn, 1, timestampLength);
      headerRange.setFontWeights([x[0].map(x => "bold")]);
      headerRange.setBackgrounds([x[0].map(x => headerFormat.background)]);
      headerRange.setFontColors([x[0].map(x => headerFormat.fontColor)]);
      headerRange.setFontSizes([x[0].map(x => 12)]);

      for(let j = 0; j < timestampLength-1; j++) {
        let range = activeSheet.getRange(startRow + 1, startColumn+j, x.length-1, 1);

        range.setBackgrounds(timestampsDay[i].map(x => {
          if (x[j] == x[0]) {
            return [color1Format.background];
          } else {
            return [color2Format.background];
          }
        }));

        range.setFontColors(timestampsDay[i].map(x => {
          if (x[j] == x[0]) {
            return [color1Format.fontColor];
          } else {
            return [color2Format.fontColor];
          }
        }));
      }

      let hourRange = activeSheet.getRange(startRow+1, startColumn+timestampLength-1, x.length-1, 1);
      hourRange.setBackground(color1Format.background)
      hourRange.setFontColor(color1Format.fontColor)
      hourRanges.push(hourRange);
    }

    startRow += x.length
    endPoints.push(startRow);
  })

  activeHourFormat
    .setRanges(hourRanges)
    .build();

  let rules = activeSheet.getConditionalFormatRules();
  activeSheet.setConditionalFormatRules(rules.concat([activeHourFormat]));

  return endPoints;
}
