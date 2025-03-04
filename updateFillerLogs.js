function updateFillerLogs(editSheet) {
  let ss = SpreadsheetApp.getActiveSpreadsheet();
  let activeSheet = SpreadsheetApp.getActive().getSheetByName('Settings')

  let luxon = getLuxon();

  // doing in set order since otherwise it's a mess of cases
  let data = activeSheet.getRange("B1:B15");
  /*
  Color 1
  Color 2
  Background
  Timezone 1
  Timezone 2
  Timezone 3
  Timezone 4
  Timezone 5
  Show Hours?
  Channel 1 ID
  Channel 2 ID
  Event Name
  */
  let values = data.getValues();
  let backgrounds = data.getBackgrounds();
  let fontColors = data.getFontColors();

  let color1 = {"background": backgrounds[0][0], "fontColor": fontColors[0][0]};
  let color2 = {"background": backgrounds[1][0], "fontColor": fontColors[1][0]};
  let alternatingColor1 = {"background": backgrounds[2][0], "fontColor": fontColors[2][0]};
  let alternatingColor2 = {"background": backgrounds[3][0], "fontColor": fontColors[3][0]};
  let header = {"background": backgrounds[4][0], "fontColor": fontColors[4][0]};
  let background = {"background": backgrounds[5][0], "fontColor": fontColors[5][0]};

  let formats = {
    "color1": color1, 
    "color2": color2, 
    "background": background, 
    "header": header,
    "alternatingColor1": alternatingColor1,
    "alternatingColor2": alternatingColor2
  };
  let timezone1 = Vlookup_Timezones(values[6], 1, 2) || "America/Los_Angeles"
  let showHours = values[11][0];
  let borders = values[13][0];
  let eventName = values[14];

  // We don't care about channel ID

  let times = Vlookup_Events(eventName);
  let start = times[0]/1000
  let end = times[1]/1000

  if (start < 1000000000) {
    start *= 1000
  }
  if (end < 1000000000) {
    end *= 1000
  }
  let eventID = times[2];

  if (timezone1 == null) {
    return;
  }

  let startTime = luxon.DateTime.fromSeconds(start, {zone: timezone1}).set({minute: 0});
  let endTime = luxon.DateTime.fromSeconds(end, {zone: timezone1})
  if (endTime.minute > 0) {
    endTime = endTime.set({hour: endTime.hour += 1, minute: 0})
  }
  let days = [startTime.toFormat('EEEE, MMMM dd')];
  let timestamps = [];
  if (showHours) {
    timestamps = [[['Reason'], ['']], [['Hour']]];
  }
  let hourCount = 1;
  let timestampIdx = 1;

  while (startTime < endTime) {
    if (showHours) {
      let hour = [`${hourCount++}`];
      if (timestamps[timestampIdx].length == 0) {
        timestamps[timestampIdx].push(['Hour']);
      }
      timestamps[timestampIdx].push(hour)
    }
    startTime = startTime.plus({hour: 1})
    if (startTime.hour == 0) {
      days.push(startTime.toFormat('EEEE, MMMM dd'))
      timestamps.push([])
      timestampIdx++;
    }
  }

  let startRow = 1;
  let startColumn = 1;

  editSheet.setConditionalFormatRules(editSheet.getConditionalFormatRules().slice(0, 2));
  clearBackground(editSheet, startRow, startColumn);

  let endPoints = setTimestamps(editSheet, formats, startRow, startColumn, timestamps);

  leftDist = setFillerLogs(editSheet, formats, startRow, startColumn + 1, endPoints, days, borders);
  // setBackground(editSheet, formats, startRow, startColumn);
  // formatSheet();
  editSheet.setFrozenRows(2);
}
