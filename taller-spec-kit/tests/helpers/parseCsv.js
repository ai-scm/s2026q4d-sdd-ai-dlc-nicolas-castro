// Parser RFC 4180 mínimo, solo para pruebas.
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  let index = 0;

  const endField = () => {
    row.push(field);
    field = '';
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };

  while (index < text.length) {
    const char = text[index];

    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 2;
          continue;
        }
        inQuotes = false;
        index += 1;
        continue;
      }
      field += char;
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      index += 1;
    } else if (char === ',') {
      endField();
      index += 1;
    } else if (char === '\r' && text[index + 1] === '\n') {
      endRow();
      index += 2;
    } else if (char === '\n') {
      endRow();
      index += 1;
    } else {
      field += char;
      index += 1;
    }
  }

  if (field !== '' || row.length > 0) {
    endRow();
  }

  return rows;
}
