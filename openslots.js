/**
 * @param {Array<String>} slots - list of slots open in a day
 * @param {Array<Integer>} timestamps - list of the timestamps in the day
 * @OnlyCurrentDoc
 * 
 */
function openSlots(slots, timestamps){

  let returnString = ''
  let data = []
  let lengths = slots.map(x => x.filter((data) => data == '').length);

  lastIdx = 0;
  lastCount = lengths[0]

  lengths.forEach((x, i) => {
    if (x == lastCount) {
      return
    }

    data.push([lastIdx, i - lastIdx - 1, lastCount]);
    lastIdx = i
    lastCount = x
  });

  data.push([lastIdx, lengths.length - lastIdx, lastCount]);

  let HOUR = 3600
  for(let i = 0; i < data.length; i++) {
    if (data[i][2] > 0 && data[i][2] < 5) {
      let startTimestamp = `<t:${timestamps[data[i][0]]}:t>`
      let endUnixTime = parseInt(timestamps[data[i][0]]) + HOUR * data[i][1]
      let endTimestamp = `<t:${endUnixTime}:t>`
      returnString += `${startTimestamp} - ${endTimestamp}: +${data[i][2]}\r`
    }
  }
  if (returnString.length == 0) {
    returnString = '';
  } else {
    returnString = `Open Slots <t:${timestamps[0]}:f> - <t:${parseInt(timestamps[timestamps.length - 1]) + 3600}:f>:\r\r` + returnString;
  }
  return returnString;
}

function openSlotsIndividual(slot, timestamp) {
  let returnString = ''
  let HOUR = 3600
  slot = slot[0].filter(x => x)
  if (slot.length > 0 && slot.length < 5) {
    let startTimestamp = `<t:${timestamp}:t>`
    let endUnixTime = parseInt(timestamp) + HOUR
    let endTimestamp = `<t:${endUnixTime}:t>`
    returnString += `${startTimestamp} to ${endTimestamp}: +${5-slot.length}\r`
  }
  return returnString;
}
