/**
 * Returns a Marathon room order array
 *
 * @param {Array<String>} an array of the names.
 * @param {Array<number>} an array of the ISVs.
 * @param {Array<number>} an array of unix timestamps
 * @return {String} The correct room order
 * @customfunction
 * @onlyCurrentDoc
 */
function OrderMarathon(Names, ISVs, Timestamps) {
  let orders = []
  let memo = {};
  Names.forEach((nameHour, i) => {
    let key = [...nameHour].sort().join('|');
    if (memo[key] !== undefined) {
      orders.push(memo[key]);
      return;
    }
    let names = nameHour.filter((x) => x != '');
    if (i > 0) {
      memo[key] = [OrderMarathonHour(names, Names[i-1], Timestamps[i])];
    } else {
      memo[key] = [OrderMarathonHour(names, null, Timestamps[i])];
    }
    orders.push(memo[key]);
  })
  return orders;
}

function OrderMarathonHour(Names, OldNames, Timestamp) {
  let time = Date.now() / 1000;
  if (Timestamp + 60 * 60 < time || Names.length == 0) {
    return "";
  }

  let returnStr = `Room swap <t:${Timestamp}:R>\rIn: ${Names.join(", ")}`

  if (OldNames !== null && OldNames.filter((x) => x != '').length) {
    returnStr = returnStr + `\rOut: ${OldNames.filter((x) => !Names.includes(x)).join(", ")}`;
  }

  return returnStr;
}
