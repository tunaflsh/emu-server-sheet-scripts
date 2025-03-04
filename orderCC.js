function testOrderCC() {
  let names = [
    ["Ai0",
    "Ai1",
    "Ai2",
    "Ai3",
    "Ai4"]
  ]
  let ISVs = [
    ["150/680/100k", "150/710/280k", "140/620/180k", "130/560/120k", "80/530/80k"],
    ["150/680/100k", "150/710/280k", "140/620/180k", "130/560/120k", "80/530/80k"],
    ["150/680/120k", "150/710/280k", "140/620/180k", "130/560/120k", "80/530/80k"],
    ["150/680/300k", "150/710/280k", "140/620/180k", "130/560/120k", "80/530/80k"],
    ["150/680/200k", "150/710/280k", "140/620/180k", "130/560/120k", "80/530/80k"]
  ]
  let Timestamp = 0

  console.log(OrderCC(names, ISVs, Timestamp)) 
}

/**
 * Returns a CC room order array
 *
 * @param {Array<String>} an array of the names.
 * @param {Array<number>} an array of the ISVs.
 * @param number highTarget the first BP to target
 * @param number lowTarget the second BP to target
 * @param {Array<number>} an array of unix timestamps
 * @return {String} The correct room order
 * @customfunction
 * @onlyCurrentDoc
 */
function OrderCC(Names, ISVs, highTarget, lowTarget, Timestamps) {
  let orders = []
  let memo = {};
  Names.forEach((nameHour, i) => {
    let key = [...nameHour].sort().join('|');
    if (memo[key] !== undefined) {
      orders.push(memo[key]);
      return;
    }
    let ISVHour = [[], [], [], [], []]
    ISVs[i].forEach((x, i) => {
      if (x == '' || x == '#N/A') {
        return;
      }
      ISVHour[i%5].push(x)
    });
    ISVHour = ISVHour.filter((x) => x.length > 0);
    memo[key] = [OrderCCHour(nameHour, ISVHour, highTarget, lowTarget, Timestamps[i])]
    orders.push(memo[key]);
  })
  return orders;
}

/**
 * Returns a proper room order
 *
 * @param {Array<String>} an array of the names.
 * @param {Array<number>} an array of the ISVs.
 * @return {String} The correct room order
 * @customfunction
 */
function OrderCCHour(Names, ISVs, highTarget, lowTarget, Timestamp) {
  
  let time = Date.now() / 1000;
  if (Timestamp + 60 * 60 < time) {
    return ""
  }

  let data = new Array();
  var iters
  var order180k, order160k
  var temp180k, temp160k;
  var lowerLimit180k, lowerLimit160k;

  if (ISVs.length < 5 && ISVs.length > 0) {
    return `${5 - ISVs.length} empty slots`;
  } else if (ISVs.length == 0) {
    return '';
  }

  for (let i = 0; i < ISVs.length; i++) {
    let linkedData = {};
    linkedData.name = Names[i];
    if (Names[i] === '') {
      continue;
    }
    linkedData.ISVs = [];
    let userISV = ISVs[i].filter((x) => x);
    console.log(ISVs[i], userISV);
    if (!userISV) {
      return `${Names[i]} has no teams`
    }
    for (let j = 0; j < userISV.length; j++) {
      linkedData.ISVs.push(parseISVCC(userISV[j]));
    }
    data.push(linkedData)
  }

  iters = getIters(data, true)
  
  if (iters.length <= 0) {
    return 'No possible teams with healers found'
  }

  order180k = [0]
  order160k = [0]

  lowerLimit180k = 10000
  lowerLimit160k = 10000

  highTarget = parseBP(highTarget);
  lowTarget = parseBP(lowTarget);

  let targets = {
    'high': highTarget || 180000,
    'low': lowTarget || 160000
  }

  while (order180k.length == 1) {
    for (let i = 0; i < iters.length; i++) {
      temp180k = ISV(iters[i], Timestamp, targets['high'], lowerLimit180k)
      if (temp180k != null && temp180k[0] > order180k[0]) {
        order180k = temp180k
      }
    }
    lowerLimit180k += 5000
  }
  
  while (order160k.length == 1){
    for (let i = 0; i < iters.length; i++) {
      temp160k = ISV(iters[i], Timestamp, targets['low'], lowerLimit160k)
      if (temp160k != null && temp160k[0] > order160k[0]) {
        order160k = temp160k
      }
    }
    lowerLimit160k += 5000
  }

  returnStr = `New Room Order:\rSwap <t:${Timestamp}:R>\r<t:${Timestamp}:f>\r${order180k[1]}\r**If Matching Slows Down**\r${order160k[1]}`;

  return(returnStr)
}

function getIters(data, forceHealer) {
  let returnArr = new Array();
  for(let a = 0; a < data[0].ISVs.length; a++) {
    for(let b = 0; b < data[1].ISVs.length; b++) {
      for(let c = 0; c < data[2].ISVs.length; c++) {
        for(let d = 0; d < data[3].ISVs.length; d++) {
          for(let e = 0; e < data[4].ISVs.length; e++) {
            let iter = [a, b, c, d, e].map((isv, i) => {
              return {
                'name': `${data[i].name} | ${data[i].ISVs[isv].name}`,
                'ISV': calcISV(data[i].ISVs[isv].val),
                'bp': parseBP(data[i].ISVs[isv].val[2]),
                'lead': parseInt(data[i].ISVs[isv].val[0])
              };
            });
            let healer = 0
            for(let i = 0; i< iter.length; i++) {
              if (iter[i].name.toUpperCase().includes('HEALER')) {
                healer++;
              } else if (iter[i].lead < 105) {
                healer++;
              }
            }
            if (healer == 1 || !forceHealer) {
              returnArr.push(iter);
            }
          } 
        } 
      } 
    }
  }
  return returnArr
}

function ISV(linkedData, Timestamp, target, lowerLimit) {

  const ORDER = [3, 5, 4, 1, 2];
  const MULTIPLIERS = [
    0.983972381,
    0.983972381,
    0.983972381,
    0.983972381,
    0.983972381,
    1.0801380954836162
  ]
  const upperLimit = lowerLimit;

  let avgbp = 0;
  let totalISV = 0;
  let linkedOrder = new Array();

  let maxbp = 0;
  let encoreISV = 0;

  for(let i = 0; i < linkedData.length; i++) {
    avgbp += linkedData[i].bp;
    if (linkedData[i].bp > maxbp) {
      maxbp = linkedData[i].bp;
      encoreISV = linkedData[i].ISV;
    }
  }
  avgbp /= 5;
  totalISV += encoreISV * MULTIPLIERS[5];

  if (avgbp > target + upperLimit || avgbp < target - lowerLimit) {
    return;
  }
  
  linkedData.sort((a, b) => {
  if (a.ISV === b.ISV) {
      return 0;
  }
  else {
      return (a.ISV < b.ISV) ? -1 : 1;
  }
});

  for (let i = 0; i< ORDER.length; i++) {
    totalISV += linkedData[i].ISV * MULTIPLIERS[i];
  }

  for (let i = 0; i < ORDER.length; i++) {
    linkedOrder.push([ORDER[i], linkedData[i].name]);
  };

  linkedOrder.sort(sortFunction);
  let names = linkedOrder.map((pair) => {
    return pair[1];
  });

  let Order1 = names[0];
  let Order2 = names[1];
  let Order3 = names[2];
  let Order4 = names[3];
  let Order5 = names[4];

  return [totalISV, `\`\`\`\rP1: ${Order1} \rP2: ${Order2} \rP3: ${Order3} \rP4: ${Order4} \rP5: ${Order5}\`\`\`\rbp: ${(avgbp/1000).toFixed(2)} | ISV ${totalISV.toFixed(2)}`, avgbp];
}

function parseISVCC(str) {
  filteredStr = str.replace(/\D/g,' ');
  splitStr = filteredStr.split(/[\s\/]+/);
  let val = splitStr.map((x) => parseInt(x))
  val = val.filter(x => x);
  return {'name': str, 'val': val}
}

function parseBP(str) {
  if (str == '' || str === undefined) {
    return 0
  }
  str = str.toString()
  let filteredStr = str.replace(/\D/g,'');
  let val = parseInt(filteredStr);
  if (val < 1000) {
    val *= 1000
  }
  return val;
}
