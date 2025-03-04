/**
 * @param {String} val - values to lookup
 * @param {int} key - column to look for the val
 * @param {int} outCol - column to output
 * @OnlyCurrentDoc
 */
function Vlookup_Events(
  name
) {
  const ss = SpreadsheetApp.getActive();
  //Try to get cached values
  try{
    var cache = CacheService.getScriptCache();
    var cached = JSON.parse(cache.get(`events`));
    if (cached != null && name in cached) {
      return cached[name];
    }
  } catch (e) {
    console.log(e)
  }

  //Otherwise load data from spreadsheet
  fromSht = ss.getSheetByName('Events');
  const fromArr = fromSht.getDataRange().getValues();
  let key = 0
  let start = 1;
  let end = 2;
  let id = 3;

  /*Create a hash object of fromSheet*/
  const obj1 = fromArr.reduce((obj, row) => {
    let el = row[key];
    el in obj ? null : (obj[el] = [row[start], row[end], row[id]]);
    return obj;
  }, {});

  // return ;

  cache.put(`events`, JSON.stringify(obj1))

  return name in obj1 ? obj1[name] : null;
}

function Vlookup_Timezones (
  val,
  key,
  outCol
) {
  if (val == "") {
    return null
  }
  const ss = SpreadsheetApp.getActive();
  //Try to get cached values
  try{
    var cache = CacheService.getScriptCache();
    var cached = JSON.parse(cache.get(`timezones${outCol}`));
    if (cached != null && val in cached) {
      return cached[val] ;
    }
  } catch (e) {
    console.log(e)
  }

  //Otherwise load data from spreadsheet
  fromSht = ss.getSheetByName('Timezones');
  const fromArr = fromSht.getDataRange().getValues();
  key--;
  outCol--;

  /*Create a hash object of fromSheet*/
  const obj1 = fromArr.reduce((obj, row) => {
    let el = row[key];
    el in obj ? null : (obj[el] = row[outCol]);
    return obj;
  }, {});

  // return ;

  cache.put(`timezones${outCol}`, JSON.stringify(obj1))

  return val in obj1 ? obj1[val] : null;
}

function Vlookup_Colors(
  name,
  update=false
) {
  const ss = SpreadsheetApp.getActive();
  let cache = CacheService.getScriptCache();
  //Try to get cached values
  if (!update) {
    try{
      var cached = JSON.parse(cache.get(`colors`));
      if (cached != null && name in cached) {
        return cached[name];
      }
    } catch (e) {
      console.log(e)
    }
  }

  //Otherwise load data from spreadsheet
  fromSht = ss.getSheetByName('Colors');
  const fromArr = fromSht.getDataRange().getValues();
  let key = 0
  let fontColor = 1;
  let background = 2;

  /*Create a hash object of fromSheet*/
  const obj1 = fromArr.reduce((obj, row) => {
    let el = row[key];
    el in obj ? null : (obj[el] = [row[fontColor], row[background]]);
    return obj;
  }, {});

  cache.put(`Colors`, JSON.stringify(obj1))

  return name in obj1 ? obj1[name] : null;
}


