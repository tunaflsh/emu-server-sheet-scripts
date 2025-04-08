function getSettings(preview) {
  let activeSheet = SpreadsheetApp.getActive().getSheetByName('Settings');
  let luxon = getLuxon();

  // doing in set order since otherwise it's a mess of cases
  let data = activeSheet.getRange("B1:B22");
  let values = data.getValues();
  let backgrounds = data.getBackgrounds();
  let fontColors = data.getFontColors();

  let i = 0;
  let color1 = {"background": backgrounds[i][0], "fontColor": fontColors[i++][0]};
  let color2 = {"background": backgrounds[i][0], "fontColor": fontColors[i++][0]};
  let color3 = {"background": backgrounds[i][0], "fontColor": fontColors[i++][0]};
  let color4 = {"background": backgrounds[i][0], "fontColor": fontColors[i++][0]};
  let color5 = {"background": backgrounds[i][0], "fontColor": fontColors[i++][0]};
  let alternatingColor1 = {"background": backgrounds[i][0], "fontColor": fontColors[i++][0]};
  let alternatingColor2 = {"background": backgrounds[i][0], "fontColor": fontColors[i++][0]};
  let header = {"background": backgrounds[i][0], "fontColor": fontColors[i++][0]};
  let background = {"background": backgrounds[i][0], "fontColor": fontColors[i++][0]};

  let formats = {
    "color1": color1,
    "color2": color2,
    "color3": color3,
    "color4": color4,
    "color5": color5,
    "alternatingColor1": alternatingColor1,
    "alternatingColor2": alternatingColor2,
    "header": header,
    "background": background,
  };
  let timezoneNames = values.slice(i, i + 5).map(x => x[0]).filter(x => x);
  let timezones = timezoneNames.map((name) => Vlookup_Timezones(name, 1, 2));
  i += 5;
  let showHours = values[i++][0];
  let ampmFormat = values[i++][0];
  let borders = values[i++][0];
  let eventName = values[i++];

  // We don't care about channel ID

  let times = Vlookup_Events(eventName);
  let start = times[0]/1000;
  let end = preview ? start + 86400 : times[1]/1000;

  let eventID = times[2];

  if (showHours) {
    timezoneNames.push('Hour');
  }

  let startTime = luxon.DateTime.fromSeconds(start, {zone: timezones[0]}).set({minute: 0});
  let endTime = luxon.DateTime.fromSeconds(end, {zone: timezones[0]})
  let timestampUnix = []
  let timestamps = [[timezoneNames], [timezoneNames]];
  let timestampsDay = [[], []];
  let days = [startTime.toFormat('EEEE, MMMM dd')];
  let hourCount = 1
  let timestampIdx = 1;

  while (startTime < endTime) {
    let hour = timezones.map(x => formatTimeString(startTime.setZone(x), ampmFormat));
    if (showHours) {
      hour.push(`${hourCount++}`);
    }
    if (timestamps[timestampIdx].length == 0) {
      timestamps[timestampIdx].push(timezoneNames);
    }
    timestamps[timestampIdx].push(hour)
    let day = timezones.map(x => startTime.setZone(x).weekday);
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

  return [formats, timestamps, timestampsDay, timezoneNames, timestampUnix, days, eventID, borders];
}

function updateSheet(editSheet, startRow, startColumn, channelID, preview) {
  [formats, timestamps, timestampsDay, timezoneNames, timestampUnix, days, eventID, borders] = getSettings(preview);

  editSheet.setConditionalFormatRules(editSheet.getConditionalFormatRules().slice(0, 2));
  clearBackground(editSheet, startRow, startColumn);

  let endPoints = setTimestamps(editSheet, formats, startRow, startColumn, timestamps, timestampsDay);

  leftDist = setPlayers(editSheet, formats, startRow, startColumn + timezoneNames.length, endPoints, timestampUnix, days, eventID, borders);
  // setBackground(editSheet, formats, startRow, startColumn);
  // changeColorsColor(formats);
}
