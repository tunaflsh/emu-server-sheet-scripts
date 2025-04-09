/**
 * @param {Array<Integer>} hours - list of hours with open in a day
 * @param {Array<String>} slots - list of slots open in a day
 * @param {Array<Integer>} timestamps - list of the timestamps in the day
 * @OnlyCurrentDoc
 * 
 */
function openSlots(hours, slots, timestamps){

  let returnString = ''

  for (let i = 0; i < hours.length; i++) {
    returnString += openSlotsIndividual(hours[i], slots[i], timestamps[i]);
  }
  if (returnString.length == 0) {
    returnString = '';
  } else {
    returnString = `Open Slots <t:${timestamps[0]}:f> - <t:${parseInt(timestamps[timestamps.length - 1]) + 3600}:f>:\r\r` + returnString;
  }
  return returnString;
}

function openSlotsIndividual(hour, slot, timestamp) {
  let returnString = '';
  console.log(slot);
  slot = slot.filter(x => x);
  if (slot.length > 0 && slot.length < 5) {
    let startTimestamp = `<t:${timestamp}:t>`;
    let endUnixTime = parseInt(timestamp) + 3600;
    let endTimestamp = `<t:${endUnixTime}:t>`;
    returnString += `Hour ${hour}. ${startTimestamp} to ${endTimestamp}: +${5-slot.length}\r`;
  }
  return returnString;
}
