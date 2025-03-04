function getEvents() {
  let data = UrlFetchApp.fetch("http://129.80.198.99:8000/sekai-master/events.json");
  data = JSON.parse(data.toString());
  data.reverse();

  let numColumns = 4;
  let numRows = data.length;

  var sheet = SpreadsheetApp.getActive().getSheetByName('Events');

  sheet.getRange(1, 1, numRows, numColumns).setValues(data.map((x) => [x.name, x.startAt, x.aggregateAt, x.id]));
}
