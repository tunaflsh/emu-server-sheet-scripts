function createG1() {
  
  let ui = SpreadsheetApp.getUi();

  let defaultName = 'Schedule G1'
  let namedID = 'Channel1ID'

  let editSheet = SpreadsheetApp.getActive().getSheetByName(defaultName)

  if (editSheet != null) {
    ui.alert("Please delete Schedule G1 before trying to create the schedule again");
    return;
  }

  editSheet = SpreadsheetApp.getActive().insertSheet();
  editSheet.setName(defaultName)

  updateSheet(editSheet, 1, 1, namedID);
  // setBackground(editSheet, formats, startRow, startColumn);
  formatSheet();
  editSheet.setFrozenRows(1);
}

function createG2() {

  let ui = SpreadsheetApp.getUi();

  let defaultName = 'Schedule G2'
  let namedID = 'Channel2ID'

  let editSheet = SpreadsheetApp.getActive().getSheetByName(defaultName)

  if (editSheet != null) {
    ui.alert("Please delete Schedule G2 before trying to create the schedule again");
    return;
  }

  editSheet = SpreadsheetApp.getActive().insertSheet();
  editSheet.setName(defaultName)

  updateSheet(editSheet, 1, 1, namedID);
  // setBackground(editSheet, formats, startRow, startColumn);
  formatSheet();
  editSheet.setFrozenRows(1);
}

function createFillerLogs() {
  
  let ui = SpreadsheetApp.getUi();

  let defaultName = 'Filler Logs'

  let editSheet = SpreadsheetApp.getActive().getSheetByName(defaultName)

  if (editSheet != null) {
    ui.alert("Please delete Filler Logs before trying to create new logs.");
    return;
  }

  editSheet = SpreadsheetApp.getActive().insertSheet();
  editSheet.setName(defaultName)

  updateFillerLogs(editSheet)
}
