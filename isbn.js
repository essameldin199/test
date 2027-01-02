var found = JSON.parse(localStorage.getItem('smartIsbn') || '{}');
var running = false;
var button = document.getElementById('start');

function isIsbn(x) {
  if (!/^97[89]\d{10}$/.test(x)) return false;
  var sum = 0;
  for (var i = 0; i < 13; i++) sum += Number(x[i]) * (i % 2 ? 3 : 1);
  return sum % 10 === 0;
}

function words(text) {
  return String(text).toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9\u0621-\u064a]+/).filter(Boolean);
}

function sameBook(a, b) {
  return words(a).sort().join(' ') === words(b).sort().join(' ');
}

function show(extra) {
  var done = SCHOOL_BOOKS.filter(function (r) { return found[r[0]] !== undefined || isIsbn(r[2]); }).length;
  var have = SCHOOL_BOOKS.filter(function (r) { return found[r[0]] || isIsbn(r[2]); }).length;
  document.getElementById('status').textContent =
    'Checked ' + done + ' of ' + SCHOOL_BOOKS.length + ', ISBN found: ' + have + (extra ? '. ' + extra : '');
}

async function search(title) {
  var url = 'https://openlibrary.org/search.json?limit=5&fields=title,subtitle,isbn&q=' + encodeURIComponent(words(title).join(' '));
  var answer = await fetch(url);
  if (!answer.ok) throw new Error(answer.status);
  var docs = (await answer.json()).docs || [];
  for (var i = 0; i < docs.length; i++) {
    var full = docs[i].title + ' ' + (docs[i].subtitle || '');
    if (!sameBook(title, docs[i].title) && !sameBook(title, full)) continue;
    var isbn = (docs[i].isbn || []).filter(isIsbn)[0];
    if (isbn) return isbn;
  }
  return '';
}

async function run() {
  for (var i = 0; i < SCHOOL_BOOKS.length && running; i++) {
    var row = SCHOOL_BOOKS[i];
    if (found[row[0]] !== undefined || isIsbn(row[2])) continue;
    try {
      found[row[0]] = await search(row[1]);
    } catch (error) {
      running = false;
      button.textContent = 'Start';
      show('Stopped: no answer from the book website. Check the internet and press Start again.');
      return;
    }
    localStorage.setItem('smartIsbn', JSON.stringify(found));
    show();
    await new Promise(function (next) { setTimeout(next, 1100); });
  }
  running = false;
  button.textContent = 'Start';
}

button.onclick = function () {
  running = !running;
  button.textContent = running ? 'Pause' : 'Start';
  if (running) run();
};

document.getElementById('download').onclick = function () {
  var cell = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
  var lines = [['NO.', 'Title', 'Barcode', 'ISBN', 'Where from']].concat(SCHOOL_BOOKS.map(function (r) {
    var own = isIsbn(r[2]);
    var isbn = own ? r[2] : found[r[0]] || '';
    return [r[0], r[1], r[2] ? '="' + r[2] + '"' : '', isbn ? '="' + isbn + '"' : '',
      own ? 'your sheet' : isbn ? 'internet - please check' : found[r[0]] === '' ? 'not found' : 'not checked yet'];
  }));
  var link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map(function (l) { return l.map(cell).join(','); }).join('\r\n')], { type: 'text/csv' }));
  link.download = 'books_isbn.csv';
  link.click();
};

show();
