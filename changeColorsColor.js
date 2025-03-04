function changeColorsColor(formats) {
  let activeSheet = SpreadsheetApp.getActive().getSheetByName('Colors')
  const bandings = activeSheet.getBandings();

  let color1Format = formats.alternatingColor1;
  let color2Format = formats.alternatingColor2;

  let color1Alternating = SpreadsheetApp.newColor().setRgbColor(color1Format.background).build();
  let color2Alternating = SpreadsheetApp.newColor().setRgbColor(color2Format.background).build();

  for (const banding of bandings) {
    banding.setFirstRowColorObject(color1Alternating);
    banding.setSecondRowColorObject(color2Alternating);
  }
}
