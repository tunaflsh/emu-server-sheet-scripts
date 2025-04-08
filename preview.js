function previewUpdate(e) {
  var activeSheet;
  if (e == null) {
    activeSheet = SpreadsheetApp.getActive().getSheetByName('Settings')
  } else {
    activeSheet = e.source.getActiveSheet();
  }

  updateSheet(activeSheet, 1, 4, undefined, true);
  formatSheet();
}

function formatTimeString(datetime, ampmFormat) {
  nextHour = datetime.plus({hour: 1})
  if (ampmFormat) {
    return `${datetime.toFormat('h')} ${datetime.toFormat('a')}`
  }
  return `${datetime.toFormat('HH:mm')}`
}
