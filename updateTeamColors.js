function updateTeamColors() {
  Vlookup_Colors("", true);

  let activeSheet = SpreadsheetApp.getActive().getSheetByName('Teams');

  let range = activeSheet.getRange("A2:B1000");

  let fontColors = range.getValues().map(x => {
    if (x[1]) {
      color = Vlookup_Colors(x[1])[0];
      return [color, color];
    } else {
      return ['#FFFFFF', '#FFFFFF'];
    }
  });

  let backgroundColors = range.getValues().map(x => {
    if (x[1]) {
      color = Vlookup_Colors(x[1])[1];
      return [color, color]
    } else {
      return ['', '']
    }
  })

  range.setFontColors(fontColors);
  range.setBackgrounds(backgroundColors);
}
