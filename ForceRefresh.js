function refresh() {
  let activeSheet = SpreadsheetApp.getActive().getSheetByName('ForceRefresh');
  activeSheet.getRange('A1').setValue(Math.random());
}
