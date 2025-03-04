function onEdit(e) {
  let activeSheet = e.source.getActiveSheet();
  let name = activeSheet.getName()
  if (name != "Colors" && name != "Teams") {
    return;
  }

  //Update color sheet
  if (name == "Colors" && e.range.getRow() > 1 && e.range.getColumn() == 2) {
    
    let colors = e.range.getValues().map(x => {
      let color = x[0].match(/(?:[A-Fa-f0-9]{3}){1,2}$/g)
      if (color.length) {
        return Array(3).fill(`#${color[0].toUpperCase()}`);
      }
      else {
        return Array(3).fill('');
      }
    });

    let range = e.range.offset(0, -1, 1, 3);

    range.setFontColors(colors);
    e.range.setValue(colors[0]);
  } 

  else if (name == "Colors" && e.range.getRow() > 1 && e.range.getColumn() == 3) {
    let colors = e.range.getValues().map(x => {
      let color = x[0].match(/(?:[A-Fa-f0-9]{3}){1,2}$/g)
      if (color.length) {
        return Array(3).fill(`#${color[0].toUpperCase()}`);
      }
      else {
        return Array(3).fill('');
      }
    });

    let range = e.range.offset(0, -2, 1, 3);

    range.setBackgrounds(colors);
    e.range.setValue(colors[0]);
  }

  else if (name == "Teams" && e.range.getRow() > 1 && e.range.getColumn() == 2) {
    let range = e.range.offset(0, -1, e.range.getNumRows(), 2)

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
}





