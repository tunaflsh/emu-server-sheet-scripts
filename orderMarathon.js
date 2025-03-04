/**
 * Returns a proper room order
 *
 * @param {Array<String>} an array of the names.
 * @param {Array<number>} an array of the ISVs.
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
    memo[key] = [OrderMarathonHour(nameHour, ISVs[i], Timestamps[i])]
    orders.push(memo[key]);
  })
  return orders;
}

function OrderMarathonHour(Names, UserData, Timestamp) {

  let time = Date.now() / 1000;
  if (Timestamp + 60 * 60 < time) {
    return ""
  }

  const EnvyOrder = [3, 2, 1, 4, 5];
  const EncoreOrder = [3, 2, 4, 5];

  var data, linkedOrder, runnerBP, encoreIndex, encoreUser, encoreBP, filteredNames
  
  data = [];
  linkedOrder = [];
  runnerBP = 0;
  encoreIndex = null;
  encoreBP = 0;
  encoreUser = {};

  filteredNames = Names.filter((x) => x)

  if (filteredNames.length < 5 && filteredNames.length > 0) {
    let str = `${5 - filteredNames.length} empty slot`;
    if (filteredNames.length < 4) {
      str += 's'
    }
    return str;
  } else if (filteredNames.length <= 0) {
    return '';
  }

  for (let i = 0; i < UserData.length; i++) {
    let parsed = parseISV(UserData[i])
    data.push({
      'name': Names[i],
      'lead': parsed.val[0],
      'team': parsed.val[1],
      'ISV': calcISV(parsed.val),
      'BP': parseBP(parsed.val[2])
    });
  }

  data.sort(ISVSortFunction);

  for (let i = 0; i < data.length; i++) {
    if (data[i].name.toLowerCase().includes('event')) {
      runnerBP = Math.max(runnerBP, data[i].BP)
    }
  }

  for (let i = 0; i < data.length; i++) {
    if (data[i].name.toLowerCase().includes('encore') && data[i].BP > runnerBP * 0.90 && data[i].BP > encoreBP) {
      encoreIndex = i;
      encoreBP = data[i].BP
    }
  }

  if (encoreIndex === null || encoreBP + 10000 > runnerBP) {
    for (let i = 0; i < EnvyOrder.length; i++) {
      linkedOrder.push([EnvyOrder[i], data[i]]);
    };
  } else if (encoreBP < runnerBP && encoreBP + 25000 > runnerBP) {
    encoreUser = data.pop(encoreIndex);
    for (let i = 0; i < EncoreOrder.length; i++) {
      linkedOrder.push([EncoreOrder[i], data[i]]);
    };
    linkedOrder.push([1, encoreUser])
  };

  linkedOrder.sort(sortFunction);
  
  let names = linkedOrder.map((pair) => {
    return pair[1];
  });

  let maxLength = getMaxLength(names);

  let Order1 = formatName(names[0], maxLength);
  let Order2 = formatName(names[1], maxLength);
  let Order3 = formatName(names[2], maxLength);
  let Order4 = formatName(names[3], maxLength);
  let Order5 = formatName(names[4], maxLength);

  return `New Room Order:\r<t:${Timestamp}:f>\r\`\`\`\rP1: ${Order1} \rP2: ${Order2} \rP3: ${Order3} \rP4: ${Order4} \rP5: ${Order5}\`\`\`\r Swap <t:${Timestamp}:R>` ;
}

function calcISV(arr) {
  return 1 + (arr[0]/100.0 + (arr[1]-arr[0])/500.0);
}

function parseISV(str) {
  filteredStr = str.replace(/\D/g,' ');
  splitStr = filteredStr.split(/[\s\/]+/);
  let val = splitStr.map((x) => parseInt(x))
  val = val.filter(x => x);
  if (val.length < 3) {
    val.push(0)
  }
  return {'name': str, 'val': val}
}

function getMaxLength (data) {
  return Math.max(...data.map(x => x.name.length));
}

function formatName (data, maxLength) {
  return `${data.name}${' '.repeat((maxLength-data.name.length))} | ${data.lead}/${data.team}/${data.BP / 1000}k`;
}

function ISVSortFunction(a, b) {
  if (a.ISV === b.ISV) {
      return 0;
  }
  else {
      return (a.ISV < b.ISV) ? -1 : 1;
  }
}

function sortFunction(a, b) {
  if (a[0] === b[0]) {
      return 0;
  }
  else {
      return (a[0] < b[0]) ? -1 : 1;
  }
}
