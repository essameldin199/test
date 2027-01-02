async function unzip(file) {
  var data = new Uint8Array(await file.arrayBuffer());
  var view = new DataView(data.buffer);
  var end = data.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not xlsx');
  var count = view.getUint16(end + 10, true);
  var at = view.getUint32(end + 16, true);
  var files = {};
  for (var i = 0; i < count; i++) {
    var nameLength = view.getUint16(at + 28, true);
    var name = new TextDecoder().decode(data.subarray(at + 46, at + 46 + nameLength));
    var local = view.getUint32(at + 42, true);
    var start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
    files[name] = { method: view.getUint16(at + 10, true), bytes: data.subarray(start, start + view.getUint32(at + 20, true)) };
    at += 46 + nameLength + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return files;
}

async function xmlOf(entry) {
  if (!entry) return null;
  var blob = new Blob([entry.bytes]);
  var stream = entry.method === 8 ? blob.stream().pipeThrough(new DecompressionStream('deflate-raw')) : blob.stream();
  return new DOMParser().parseFromString(await new Response(stream).text(), 'application/xml');
}

function textOf(node) {
  return Array.from(node.getElementsByTagName('t'))
    .filter(function (t) { return t.parentNode.nodeName !== 'rPh'; })
    .map(function (t) { return t.textContent; }).join('');
}

async function readExcel(file) {
  var files = await unzip(file);
  var shared = await xmlOf(files['xl/sharedStrings.xml']);
  var strings = shared ? Array.from(shared.getElementsByTagName('si')).map(textOf) : [];
  var first = Object.keys(files)
    .filter(function (n) { return /^xl\/worksheets\/sheet\d+\.xml$/.test(n); })
    .sort(function (a, b) { return a.match(/\d+/)[0] - b.match(/\d+/)[0]; })[0];
  var sheet = await xmlOf(files[first]);
  return Array.from(sheet.getElementsByTagName('row')).map(function (row) {
    var cells = [];
    Array.from(row.getElementsByTagName('c')).forEach(function (c, position) {
      var letters = (c.getAttribute('r') || '').replace(/\d/g, '');
      var column = letters ? letters.split('').reduce(function (n, l) { return n * 26 + l.charCodeAt(0) - 64; }, 0) - 1 : position;
      var type = c.getAttribute('t');
      var v = c.getElementsByTagName('v')[0];
      var value = type === 'inlineStr' ? textOf(c) : v ? v.textContent : '';
      if (type === 's') value = strings[Number(value)] || '';
      if (!type && /^\d(\.\d+)?E\+?\d+$/i.test(value)) value = String(Number(value));
      cells[column] = String(value).trim();
    });
    return Array.from(cells, function (x) { return x || ''; });
  }).filter(function (cells) { return cells.some(Boolean); });
}

var HEADERS = {
  title: /^(title|name|book|book ?name|book ?title|title of the book|العنوان|عنوان الكتاب|اسم الكتاب|الكتاب)$/i,
  barcode: /^(barcode|bar ?code|barcode number|isbn|code|الباركود|رقم الباركود|الكود)$/i,
  description: /^(description|details|notes|الوصف|ملاحظات)$/i,
  index: /^(index|index number|dewey|dewey number|classification|class|type|subject|category|الفهرس|رقم الفهرس|التصنيف|رقم التصنيف|النوع|الموضوع)$/i
};

function findIndexId(value) {
  var text = String(value || '').trim().replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; });
  if (!text) return '';
  if (/^(92|920)(\D|$)/.test(text) || /^(biography|السير|التراجم)/i.test(text)) return 'rbio';
  var rows = getIndex().rows.filter(function (r) { return r.to; });
  var number = text.match(/^\d+(\.\d+)?/);
  var found = rows.filter(function (r, i) {
    if (number) {
      var n = Math.floor(Number(number[0]));
      return n === 0 ? i === 0 : n >= Number(r.from) && n <= Number(r.to);
    }
    var poster = POSTER.filter(function (p) { return p[0] === r.id; })[0];
    return [poster[3], poster[6]].some(function (name) { return name.toLowerCase() === text.toLowerCase(); });
  })[0];
  return found ? found.id : '';
}

function booksFromRows(rows, fallback) {
  var head = rows[0] || [];
  var at = {};
  head.forEach(function (name, i) {
    Object.keys(HEADERS).forEach(function (key) {
      if (at[key] === undefined && HEADERS[key].test(name.trim())) at[key] = i;
    });
  });
  var hasHeader = at.title !== undefined;
  var isbn = head.findIndex(function (name) { return /^isbn( ?-?1[03])?$/i.test(name.trim()); });
  if (!hasHeader) at = { title: 0, barcode: 1, description: 2, index: 3 };
  var used = Object.keys(at).map(function (key) { return at[key]; });
  if (isbn !== -1) used.push(isbn);
  var get = function (row, key) { return at[key] === undefined ? '' : row[at[key]] || ''; };

  return rows.slice(hasHeader ? 1 : 0).filter(function (row) { return get(row, 'title'); }).map(function (row) {
    var raw = get(row, 'index');
    var extra = [];
    if (hasHeader) {
      head.forEach(function (name, i) {
        if (used.indexOf(i) === -1 && name && row[i] && !/^(no\.?|#|م|رقم|مسلسل)$/i.test(name.trim())) extra.push([name, row[i]]);
      });
    }
    return { title: get(row, 'title'), barcode: (isbn === -1 ? '' : (row[isbn] || '').replace(/[\s-]/g, '')) || get(row, 'barcode'), description: get(row, 'description'),
      number: /^\d/.test(raw) ? raw : '', indexId: findIndexId(raw) || fallback, cover: '', extra: extra };
  });
}
