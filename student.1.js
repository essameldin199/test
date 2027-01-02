var chosen = 'all';
var shown = 30;
var photo = load('smartLibraryStudentProfile', {}).studentPhoto || '';
var fields = { name: 'studentName', parent: 'parentNationalId', grade: 'studentGrade', section: 'studentFrom' };

var profile = load('smartLibraryStudentProfile', {});
Object.keys(fields).forEach(function (id) {
  if (profile[fields[id]]) byId(id).value = profile[fields[id]];
  byId(id).oninput = saveProfile;
});
byId('photo').onchange = function () {
  readPicture(this.files[0], function (picture) { photo = picture; saveProfile(); });
};
byId('studentForm').onsubmit = function (e) { e.preventDefault(); };

function saveProfile() {
  var p = { studentPhoto: photo };
  Object.keys(fields).forEach(function (id) { p[fields[id]] = byId(id).value.trim(); });
  save('smartLibraryStudentProfile', p);
  return p;
}

function showIndex() {
  var rows = getIndex().rows;
  byId('indexRows').innerHTML = rows.map(function (r) {
    return '<tr><td><bdi dir="ltr">' + clean(rangeOf(r)) + '</bdi></td><td><b>' + r.subject + '</b></td><td>' + r.question + '</td><td>' + r.examples + '</td></tr>';
  }).join('');
  byId('filters').innerHTML = [{ id: 'all' }].concat(rows).map(function (r) {
    var label = r.id === 'all' ? T('All', 'الكل') : T('From ', 'من ') + '<bdi dir="ltr">' + clean(rangeOf(r)) + '</bdi>';
    return '<button type="button" data-id="' + r.id + '" class="' + (r.id === chosen ? 'active' : '') + '">' + label + '</button>';
  }).join('');
}

function showBooks() {
  var taken = {};
  load('smartLibraryBookings', []).forEach(function (q) { taken[q.bookId] = (taken[q.bookId] || 0) + 1; });
  var books = load('smartLibraryBooks', []).filter(function (b) {
    return (taken[b.id] || 0) < (b.copies || 1) && (chosen === 'all' || b.indexId === chosen) && matches(b, byId('search').value);
  });
  byId('count').textContent = T('Books: ', 'عدد الكتب: ') + books.length;
  byId('more').hidden = books.length <= shown;
  byId('less').hidden = shown <= 30 || books.length <= 30;
  byId('books').innerHTML = books.length ? books.slice(0, shown).map(function (b) {
    return '<div class="item">' + (b.cover ? '<img src="' + clean(b.cover) + '" alt="">' : '') +
      '<div><b>' + clean(b.title) + '</b><br>' + clean(indexName(b.indexId)) + bookInfo(b) +
      '<br><button type="button" class="button" data-book="' + clean(b.id) + '">' + T('Book', 'حجز') + '</button></div></div>';
  }).join('') : '<p class="empty">' + T('No books available right now.', 'لا توجد كتب متاحة حاليًا.') + '</p>';
}

function bookIt(bookId) {
  if (!byId('studentForm').reportValidity()) return;
  var student = saveProfile();
  var requests = load('smartLibraryBookings', []);
  var already = requests.some(function (q) {
    return q.parentNationalId === student.parentNationalId ||
      String(q.studentName).toLowerCase() === student.studentName.toLowerCase();
  });
  var book = load('smartLibraryBooks', []).filter(function (b) { return String(b.id) === bookId; })[0];
  if (already) {
    byId('message').textContent = T('You already have a book. Return it first.', 'لديك كتاب بالفعل. أرجعه أولاً.');
  } else if (book) {
    requests.push(Object.assign({ id: Date.now(), bookId: book.id, bookTitle: book.title, barcode: book.barcode, indexId: book.indexId }, student));
    if (save('smartLibraryBookings', requests)) {
      byId('message').textContent = T('Your request was sent to the librarian.', 'تم إرسال طلبك إلى أمين المكتبة.');
    }
  }
  showBooks();
  byId('message').scrollIntoView({ block: 'center' });
}

byId('filters').onclick = function (e) {
  var button = e.target.closest('button');
  if (!button) return;
  chosen = button.dataset.id;
  shown = 30;
  showIndex();
  showBooks();
};
byId('books').onclick = function (e) {
  if (e.target.dataset.book) bookIt(e.target.dataset.book);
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
window.addEventListener('storage', function () { showIndex(); showBooks(); });
window.addEventListener('pageshow', function () { showIndex(); showBooks(); });
showIndex();
showBooks();
