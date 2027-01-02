var lang = localStorage.getItem('smartLibraryLang') === 'ar' ? 'ar' : 'en';

function T(en, ar) { return lang === 'ar' ? ar : en; }
function byId(id) { return document.getElementById(id); }
function load(key, empty) {
  try { return JSON.parse(localStorage.getItem(key)) || empty; } catch (e) { return empty; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { alert(T('The browser storage is full. Delete some books.', 'مساحة التخزين ممتلئة. احذف بعض الكتب.')); return false; }
}
function clean(text) {
  return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function readPicture(file, done, size) {
  if (!file) return done('');
  var img = new Image();
  img.onload = function () {
    var scale = Math.min(1, (size || 400) / Math.max(img.width, img.height));
    var canvas = document.createElement('canvas');
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    var pen = canvas.getContext('2d');
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(img, 0, 0, canvas.width, canvas.height);
    done(canvas.toDataURL('image/jpeg', 0.8));
  };
  img.onerror = function () { alert(T('This file is not a picture.', 'هذا الملف ليس صورة.')); };
  img.src = URL.createObjectURL(file);
}

var POSTER = [
  ['r000', '001', '099', 'Generalities', 'Prequel to the Dewey Decimal System', 'Encyclopedias, curiosities and wonders, unexplained mysteries', 'المعارف العامة', 'مقدمة نظام ديوي العشري', 'الموسوعات والعجائب والألغاز'],
  ['r100', '100', '199', 'Philosophy', 'Who am I?', 'Books about the self, feelings, dreams, witchcraft', 'الفلسفة', 'من أنا؟', 'النفس والمشاعر والأحلام'],
  ['r200', '200', '299', 'Religion', 'Who made me?', 'Christianity, Judaism, Buddhism, Hinduism, etc., and Mythology', 'الديانات', 'من خلقني؟', 'الأديان والأساطير'],
  ['r300', '300', '399', 'Social Science', "Who's the guy in the next cave?", 'Customs, cultures, laws, manners, costumes, fairy tales', 'العلوم الاجتماعية', 'من جاري في الكهف المجاور؟', 'العادات والثقافات والقوانين والحكايات'],
  ['r400', '400', '499', 'Languages', 'How do I talk to that guy?', 'Dictionaries, parts of speech, sign language, foreign language aids', 'اللغات', 'كيف أتحدث معه؟', 'القواميس ولغة الإشارة واللغات'],
  ['r500', '500', '599', 'Natural Science', "Let's talk about the world we see", 'Mathematics, earth, astronomy, chemistry, plants, wild animals', 'العلوم الطبيعية', 'لنتحدث عن العالم الذي نراه', 'الرياضيات والفلك والكيمياء والنباتات'],
  ['r600', '600', '699', 'Applied Science', "Now let's make stuff out of what we see", 'Inventions, robots, transportation, pets, recipe books', 'العلوم التطبيقية', 'لنصنع أشياء مما نراه', 'الاختراعات والروبوتات والمواصلات والطبخ'],
  ['r700', '700', '799', 'Arts and Recreation', "Now let's have some fun", 'Art, drawing, comics, handicrafts, music, games, sports', 'الفنون والترفيه', 'لنستمتع الآن', 'الرسم والموسيقى والألعاب والرياضة'],
  ['r800', '800', '899', 'Literature', "Let's tell our children how wonderful we are", 'Poetry, plays, classic literature, jokes, riddles', 'الأدب', 'لنخبر أبناءنا كم نحن رائعون', 'الشعر والمسرحيات والنكت والألغاز'],
  ['r900', '900', '999', 'Geography and History', "Let's tell our future children how wonderful we were", 'Landforms, travel, atlases, exploration, countries', 'الجغرافيا والتاريخ', 'لنخبر أحفادنا كم كنا رائعين', 'السفر والأطالس والاستكشاف والدول'],
  ['rbio', '92 & 920', '', 'Biography and Collective Biography', 'Find out about famous people', 'Single person: by last name of subject. Multiple people: by author', 'السير والتراجم', 'تعرّف على المشاهير', 'شخص واحد: باسم عائلته. عدة أشخاص: باسم المؤلف']
];

function getIndex() {
  var saved = load('smartLibraryIndex', null);
  var rows = POSTER.map(function (p) {
    var old = saved && saved.rows.filter(function (r) { return r.id === p[0]; })[0];
    return { id: p[0], from: old ? old.from : p[1], to: old ? old.to : p[2],
      subject: T(p[3], p[6]), question: T(p[4], p[7]), examples: T(p[5], p[8]) };
  });
  return { year: saved ? saved.year : String(new Date().getFullYear()), rows: rows };
}
function rangeOf(row) { return row.to ? row.from + '-' + row.to : row.from; }
function indexName(id) {
  var row = getIndex().rows.filter(function (r) { return r.id === id; })[0];
  return row ? row.subject + ' (\u2066' + rangeOf(row) + '\u2069)' : T('Not set', 'غير محدد');
}

function bookInfo(b) {
  var lines = [];
  if (b.barcode) lines.push(T('Barcode: ', 'الباركود: ') + clean(b.barcode));
  if (b.number) lines.push(T('Number: ', 'الرقم: ') + '<bdi dir="ltr">' + clean(b.number) + '</bdi>');
  (b.extra || []).forEach(function (pair) { lines.push(clean(pair[0]) + ': ' + clean(pair[1])); });
  if (b.description) lines.push(clean(b.description));
  return lines.map(function (line) { return '<br>' + line; }).join('');
}

function simple(text) {
  return String(text || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/\s+/g, ' ').trim();
}
function matches(book, words) {
  return !words || simple(book.title + ' ' + book.barcode).indexOf(simple(words)) !== -1;
}

function addSchoolBooks() {
  if (typeof SCHOOL_BOOKS === 'undefined' || localStorage.getItem('smartSchoolBooksAdded')) return;
  var books = load('smartLibraryBooks', []);
  var already = books.map(function (b) { return simple(b.title); });
  SCHOOL_BOOKS.forEach(function (row) {
    if (already.indexOf(simple(row[1])) !== -1) return;
    books.push({ id: 's' + row[0], title: row[1], barcode: row[2], copies: row[3], indexId: '', cover: '',
      description: '', extra: row[4] ? [[T('Level', 'المستوى'), row[4]]] : [] });
  });
  if (save('smartLibraryBooks', books)) localStorage.setItem('smartSchoolBooksAdded', 'yes');
}
addSchoolBooks();

document.documentElement.lang = lang;
document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
if (lang === 'ar') {
  document.querySelectorAll('[data-ar]').forEach(function (el) { el.textContent = el.dataset.ar; });
}
byId('langButton').textContent = lang === 'ar' ? 'English' : 'العربية';
byId('langButton').onclick = function () {
  localStorage.setItem('smartLibraryLang', lang === 'ar' ? 'en' : 'ar');
  location.reload();
};
