// function onEditSheet(e) {
//   let activeSheet = e.source.getActiveSheet();

//   if (activeSheet.getName() == "Settings") {
//     console.log("Settings Preview Update")
//     previewUpdate(e);
//     return;
//   }
// }

function previewUpdate(e) {
  var activeSheet;
  if (e == null) {
    activeSheet = SpreadsheetApp.getActive().getSheetByName('Settings')
  } else {
    activeSheet = e.source.getActiveSheet();
  }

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
  let timezone2 = Vlookup_Timezones(values[7], 1, 2)
  let timezone3 = Vlookup_Timezones(values[8], 1, 2)
  let timezone4 = Vlookup_Timezones(values[9], 1, 2)
  let timezone5 = Vlookup_Timezones(values[10], 1, 2)
  let showHours = values[11][0];
  let ampmFormat = values[12][0];
  let borders = values[13][0];
  let eventName = values[14];

  // We don't care about channel ID

  let times = Vlookup_Events(eventName);
  let start = times[0]/1000
  let end = start + 86400 // 1 day preview
  let eventID = times[2];

  if (timezone1 == null) {
    return;
  }

  let timezoneNames = values.slice(6, 11).map(x => x[0]).filter(x => x)
  if (showHours) {
    timezoneNames.push('Hour');
  }
  let validTimezones = [timezone1, timezone2, timezone3, timezone4, timezone5];
  validTimezones = validTimezones.filter(x => x);

  let startTime = luxon.DateTime.fromSeconds(start, {zone: timezone1}).set({minute: 0});
  let endTime = luxon.DateTime.fromSeconds(end, {zone: timezone1})
  if (endTime.minute > 0) {
    endTime = endTime.set({hour: endTime.hour += 1, minute: 0})
  }
  let timestampUnix = []
  let timestamps = [[timezoneNames], [timezoneNames]];
  let timestampsDay = [[], []];
  let days = [startTime.toFormat('EEEE, MMMM dd')];
  let hourCount = 1
  let timestampIdx = 1;

  while (startTime < endTime) {
    let hour = validTimezones.map(x => formatTimeString(startTime.setZone(x), ampmFormat));
    if (showHours) {
      hour.push(`${hourCount++}`);
    }
    if (timestamps[timestampIdx].length == 0) {
      timestamps[timestampIdx].push(timezoneNames);
    }
    timestamps[timestampIdx].push(hour)
    let day = validTimezones.map(x => startTime.setZone(x).weekday);
    timestampsDay[timestampIdx].push(day);
    timestampUnix.push(Math.round(startTime.toMillis() / 1000))
    startTime = startTime.plus({hour: 1})
    if (startTime.hour == 0 && startTime < endTime) {
      days.push(startTime.toFormat('EEEE, MMMM dd'));
      timestamps.push([]);
      timestampsDay.push([]);
      timestampIdx++;
    }
  }

  let startRow = 3;
  let startColumn = 4;

  activeSheet.setConditionalFormatRules(activeSheet.getConditionalFormatRules().slice(0, 2));
  clearBackground(activeSheet, startRow, startColumn);

  let endPoints = setTimestamps(activeSheet, formats, startRow, startColumn, timestamps, timestampsDay);

  leftDist = setPlayers(activeSheet, formats, startRow, startColumn + timezoneNames.length, endPoints, timestampUnix, days, eventID, borders);
  setBackground(activeSheet, formats, startRow, startColumn);
  changeColorsColor(formats)
}

function pad(num, size) {
    var s = "      " + num;
    return s.substring(s.length-size);
}

function reversePad(num, size) {
  var s = num + "      ";
  return s.substring(0, size)
}

function formatTimeString(datetime, ampmFormat) {
  nextHour = datetime.plus({hour: 1})
  if (ampmFormat) {
    if (datetime.minute == 0) {
      return `${pad(datetime.toFormat('h'), 2)} - ${reversePad(nextHour.toFormat('h'), 2)} ${datetime.toFormat('a')}`
    } else {
      return `${pad(datetime.toFormat('h:mm'), 5)} - ${reversePad(nextHour.toFormat('h:mm'), 5)} ${datetime.toFormat('a')}`
    }
  }
  return `${datetime.toFormat('HHmm')} - ${nextHour.toFormat('HHmm')}`
}
