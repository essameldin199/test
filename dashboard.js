if (localStorage.getItem('libraryUnlocked') !== 'true' && sessionStorage.getItem('libraryUnlocked') !== 'true') {
  location.href = 'libririan.html';
}

var shown = 30;
var types = [];

function pad(n) { return String(n).padStart(3, '0'); }
function options(rows) {
  return rows.map(function (r) {
    return '<option value="' + r.id + '">' + r.subject + ' (' + '\u2066' + clean(rangeOf(r)) + '\u2069)</option>';
  }).join('');
}

function showIndexForm() {
  var index = getIndex();
  types = index.rows.filter(function (r) { return r.to; });
  var picked = byId('type').value;
  byId('type').innerHTML = options(types);
  if (picked) byId('type').value = picked;
  byId('year').value = (parseInt(index.year, 10) || new Date().getFullYear()) + 1;
  byId('start').value = types[0].from;
  byId('end').value = types[types.length - 1].to;
  showType();

  var bookPicked = byId('bookIndex').value;
  byId('bookIndex').innerHTML = '<option value="">' + T('Choose later', 'أختار لاحقًا') + '</option>' + options(index.rows);
  byId('bookIndex').value = bookPicked;

  var manualPicked = byId('manualIndex').value;
  byId('manualIndex').innerHTML = '<option value="">' + T('-- Choose the type --', '-- اختر النوع --') + '</option>' + options(index.rows);
  byId('manualIndex').value = manualPicked;
}

function showType() {
  var type = types[byId('type').selectedIndex];
  byId('from').value = type.from;
  byId('to').value = type.to;
}

function updateIndex(e) {
  e.preventDefault();
  var index = getIndex();
  var list = index.rows.filter(function (r) { return r.to; });
  var i = byId('type').selectedIndex, type = list[i];
  var from = Number(byId('from').value), to = Number(byId('to').value);
  var low = Number(list[0].from), high = Number(list[list.length - 1].to);
  var start = Number(byId('start').value), end = Number(byId('end').value);

  if (start !== low || end !== high) {
    var scale = (end - start + 1) / (high - low + 1);
    var firsts = list.map(function (r) { return start + Math.round((r.from - low) * scale); });
    list.forEach(function (r, k) {
      r.from = pad(firsts[k]);
      r.to = pad(k + 1 < list.length ? firsts[k + 1] - 1 : end);
    });
  } else if (from !== Number(type.from) || to !== Number(type.to)) {
    var move = to - Number(type.to);
    type.from = pad(from);
    type.to = pad(to);
    if (i > 0) list[i - 1].to = pad(from - 1);
    list.slice(i + 1).forEach(function (r) {
      r.from = pad(Number(r.from) + move);
      r.to = pad(Number(r.to) + move);
    });
    if (i < list.length - 1) list[list.length - 1].to = pad(high);
  }

  var wrong = list.some(function (r) { return Number(r.from) < 1 || Number(r.from) > Number(r.to); });
  if (wrong) {
    byId('indexMessage').textContent = T('These numbers do not fit.', 'هذه الأرقام غير مناسبة.');
  } else {
    index.year = byId('year').value;
    if (save('smartLibraryIndex', index)) byId('indexMessage').textContent = T('Index updated.', 'تم تحديث الفهرس.');
  }
  showAll();
}

function findSame(books, book, used) {
  var free = function (o) { return !used || used.indexOf(o) === -1; };
  var sameTitle = books.filter(function (o) { return free(o) && simple(o.title) === simple(book.title); });
  var exact = sameTitle.filter(function (o) { return o.barcode === book.barcode; })[0];
  var blank = sameTitle.filter(function (o) { return !o.barcode || !book.barcode; })[0];
  if (exact || blank) return exact || blank;
  var sameCode = book.barcode ? books.filter(function (o) { return o.barcode === book.barcode; }) : [];
  return sameCode.length === 1 && free(sameCode[0]) ? sameCode[0] : null;
}

function replaceInfo(old, book) {
  var changed = false;
  ['title', 'barcode', 'description', 'indexId', 'cover', 'number', 'extra'].forEach(function (key) {
    var value = book[key];
    if (!value || !value.length || JSON.stringify(value) === JSON.stringify(old[key])) return;
    old[key] = value;
    changed = true;
  });
  return changed;
}

function addBook(e) {
  e.preventDefault();
  readPicture(byId('cover').files[0], function (cover) {
    var books = load('smartLibraryBooks', []);
    var book = { title: byId('title').value.trim(), barcode: byId('barcode').value.trim(),
      description: byId('description').value.trim(), indexId: byId('manualIndex').value, cover: cover };
    var same = findSame(books, book);
    if (same && confirm(T('A similar book exists: ', 'يوجد كتاب مشابه: ') + same.title +
        T('\nOK = replace it with the new information\nCancel = add as another book', '\nموافق = استبداله بالمعلومات الجديدة\nإلغاء = إضافته ككتاب آخر'))) {
      replaceInfo(same, book);
    } else {
      book.id = Date.now();
      books.push(book);
    }
    if (!save('smartLibraryBooks', books)) return;
    byId('manualForm').reset();
    showBooks();
  });
}

async function addBooks(e) {
  e.preventDefault();
  var found;
  try {
    found = booksFromRows(await readExcel(byId('excel').files[0]), byId('bookIndex').value);
  } catch (error) {
    byId('bookMessage').textContent = T('This file could not be read. Save it as .xlsx and try again.', 'تعذرت قراءة الملف. احفظه بصيغة xlsx وحاول مرة أخرى.');
    return;
  }
  var books = load('smartLibraryBooks', []);
  var used = [];
  var updated = 0;
  var fresh = found.filter(function (b) {
    var old = findSame(books, b, used);
    if (!old) return true;
    used.push(old);
    if (replaceInfo(old, b)) updated++;
    return false;
  });
  var time = Date.now();
  fresh.forEach(function (b, i) { b.id = time + i; books.push(b); });
  if ((fresh.length || updated) && !save('smartLibraryBooks', books)) return;
  var missing = fresh.filter(function (b) { return !b.indexId; }).length;
  byId('bookMessage').textContent = !found.length
    ? T('No books found. The sheet needs a Title column.', 'لا توجد كتب. يجب أن يحتوي الملف على عمود العنوان.')
    : T('Published: ', 'تم النشر: ') + fresh.length +
      (updated ? T(', updated: ', '، تم تحديث: ') + updated : '') +
      (found.length - fresh.length > updated ? T(', already there: ', '، موجود من قبل: ') + (found.length - fresh.length - updated) : '') +
      (missing ? T(', choose an index below for: ', '، اختر الفهرس بالأسفل لعدد: ') + missing : '');
  byId('bookForm').reset();
  showBooks();
}

function showBooks() {
  var books = load('smartLibraryBooks', []).filter(function (b) { return matches(b, byId('search').value); });
  byId('count').textContent = T('Books: ', 'عدد الكتب: ') + books.length;
  byId('more').hidden = books.length <= shown;
  byId('less').hidden = shown <= 30 || books.length <= 30;
  books = books.slice(0, shown);
  byId('books').innerHTML = books.length ? books.map(function (b) {
    return '<div class="item">' + (b.cover ? '<img src="' + clean(b.cover) + '" alt="">' : '') +
      '<div><b>' + clean(b.title) + '</b>' + bookInfo(b) +
      '<select data-set="' + clean(b.id) + '"><option value="">' + T('Index: not set', 'الفهرس: غير محدد') + '</option>' + options(getIndex().rows) + '</select>' +
      '<label class="button photo">' + (b.cover ? T('Change picture', 'تغيير الصورة') : T('Add book picture', 'إضافة صورة الكتاب')) +
      '<input type="file" accept="image/*" data-photo="' + clean(b.id) + '" hidden></label>' +
      '<button type="button" class="button red" data-delete="' + clean(b.id) + '">' + T('Delete', 'حذف') + '</button></div></div>';
  }).join('') : '<p class="empty">' + T('No published books yet.', 'لا توجد كتب منشورة بعد.') + '</p>';
  byId('books').querySelectorAll('[data-set]').forEach(function (select, i) {
    select.value = books[i].indexId || '';
  });
}

function showRequests() {
  var requests = load('smartLibraryBookings', []);
  byId('requests').innerHTML = requests.length ? requests.map(function (q) {
    var line = function (en, ar, value) { return '<b>' + T(en, ar) + ':</b> ' + clean(value || '-') + '<br>'; };
    return '<div class="item">' + (q.studentPhoto ? '<img src="' + clean(q.studentPhoto) + '" alt="">' : '') + '<div>' +
      line('Student', 'الطالب', q.studentName) + line('Grade', 'المرحلة', q.studentGrade) +
      line('Section', 'الشعبة', q.studentFrom) + line('Parent National Number', 'الرقم القومي لولي الأمر', q.parentNationalId) +
      line('Book', 'الكتاب', q.bookTitle) + line('Barcode', 'الباركود', q.barcode) + line('Index', 'الفهرس', indexName(q.indexId)) +
      '<button type="button" class="button" data-done="' + clean(q.id) + '">' + T('Done', 'تم') + '</button></div></div>';
  }).join('') : '<p class="empty">' + T('No booking requests yet.', 'لا توجد طلبات حجز حتى الآن.') + '</p>';
}

function showAll() { showIndexForm(); showBooks(); showRequests(); }

byId('manualForm').onsubmit = addBook;
byId('bookForm').onsubmit = addBooks;
byId('indexForm').onsubmit = updateIndex;
byId('type').onchange = showType;

function setCover(id, file) {
  readPicture(file, function (cover) {
    var books = load('smartLibraryBooks', []);
    books.forEach(function (b) { if (String(b.id) === id) b.cover = cover; });
    if (save('smartLibraryBooks', books)) showBooks();
  }, 240);
}
byId('books').onchange = function (e) {
  if (e.target.dataset.photo) return setCover(e.target.dataset.photo, e.target.files[0]);
  var books = load('smartLibraryBooks', []);
  books.forEach(function (b) { if (String(b.id) === e.target.dataset.set) b.indexId = e.target.value; });
  save('smartLibraryBooks', books);
};
byId('books').onclick = function (e) {
  var id = e.target.dataset.delete;
  if (!id || !confirm(T('Delete this book?', 'حذف هذا الكتاب؟'))) return;
  save('smartLibraryBooks', load('smartLibraryBooks', []).filter(function (b) { return String(b.id) !== id; }));
  showBooks();
};
byId('requests').onclick = function (e) {
  var id = e.target.dataset.done;
  if (!id) return;
  save('smartLibraryBookings', load('smartLibraryBookings', []).filter(function (q) { return String(q.id) !== id; }));
  showRequests();
};
byId('search').placeholder = T('Search by book name or barcode', 'ابحث باسم الكتاب أو الباركود');
byId('search').oninput = function () { shown = 30; showBooks(); };
byId('more').onclick = function () {
  shown = Infinity;
  showBooks();
};
byId('less').onclick = function () {
  shown = 30;
  showBooks();
  byId('search').scrollIntoView();
};
window.addEventListener('storage', function () { showBooks(); showRequests(); });
showAll();
