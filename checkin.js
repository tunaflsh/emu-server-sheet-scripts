/**
 * @param {Array<String>} lastHour - list of the last hour of players
 * @param {Array<String>} currentHour - list of the current hour of players
 * @OnlyCurrentDoc
 * 
 */
function CheckIn(LastHourIDs, IDs, Timestamp, channelId) {
  let lastIDs = LastHourIDs[0];
  let returnList = [];
  IDs.forEach((id, i) => {
    id = id.filter((x) => x != '' && x != '#N/A');
    returnList.push([CheckInHour(lastIDs, id, Timestamp[i], channelId)]);
    lastIDs = id
  })

  return returnList;
}
function CheckInHour(lastHourIds, currentHourIds, Timestamp, channelId) {

  if (currentHourIds.length == 0) {
    return;
  }

  var leavingIds = lastHourIds

  for(let i = 0; i < lastHourIds.length; i++) {
    leavingIds = leavingIds.filter((id) => {
      return id != currentHourIds[i] && id;
    })
  }

  for(let i = 0; i < lastHourIds.length; i++) {
    currentHourIds = currentHourIds.filter((id) => {
      return id != lastHourIds[i] && id;
    });
  }

  let message = ''

  if (currentHourIds.length == 0) {
    return `No changes to the room <t:${Timestamp}:R> <#${channelId}>`
  } else if (currentHourIds.length == 2){
    message = `<@${currentHourIds[0]}> and <@${currentHourIds[1]}>`;
  } else {

    for(let i = 0; i < currentHourIds.length; i++) {
      if (i > 0) {
        message += ", "
        if (i + 1 == currentHourIds.length) {
          message += 'and '
        }
      }
      message += `<@${currentHourIds[i]}>`
    }
  }

  message += ` your turn for filling <t:${Timestamp}:R>. React to this message to check-in, then head to the room <#${channelId}> for further instructions.`

  if (leavingIds.length == 0) {
    return message;
  } else if (leavingIds.length == 2) {
    message += ` otsu to <@${leavingIds[0]}> and <@${leavingIds[1]}>`;
  } else {

    message += ' otsu to '
    for(let i = 0; i < leavingIds.length; i++) {
      if (i > 0) {
        message += ", "
        if (i + 1 == leavingIds.length) {
          message += 'and '
        }
      }
      message += `<@${leavingIds[i]}>`
    }
  }

  return message
}
