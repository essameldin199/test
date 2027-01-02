(function () {
  var INDEX_KEY = 'smartLibraryIndex';

  function row(id, from, to, color, en, ar) {
    return { id: id, from: from, to: to, color: color,
      subject: en[0], question: en[1], examples: en[2],
      subjectAr: ar[0], questionAr: ar[1], examplesAr: ar[2] };
  }

  var DEFAULT_ROWS = [
    row('r000', '001', '099', '#e9e2b8',
      ['Generalities', 'Prequel to the Dewey Decimal System', 'Encyclopedias, curiosities and wonders, unexplained mysteries'],
      ['المعارف العامة', 'مقدمة نظام ديوي العشري', 'الموسوعات، العجائب، الألغاز غير المفسرة']),
    row('r100', '100', '199', '#d9e66a',
      ['Philosophy', 'Who am I?', 'Books about the self, feelings, dreams, witchcraft'],
      ['الفلسفة', 'من أنا؟', 'كتب عن النفس والمشاعر والأحلام والسحر']),
    row('r200', '200', '299', '#a9dfa0',
      ['Religion', 'Who made me?', 'Christianity, Judaism, Buddhism, Hinduism, etc., and Mythology'],
      ['الديانات', 'من خلقني؟', 'المسيحية واليهودية والبوذية والهندوسية وغيرها، والأساطير']),
    row('r300', '300', '399', '#6fcbab',
      ['Social Science', "Who's the guy in the next cave?", 'Customs, cultures, laws, manners, costumes, fairy tales'],
      ['العلوم الاجتماعية', 'من جاري في الكهف المجاور؟', 'العادات والثقافات والقوانين والآداب والأزياء والحكايات']),
    row('r400', '400', '499', '#93ace8',
      ['Languages', 'How do I talk to that guy?', 'Dictionaries, parts of speech, sign language, foreign language aids'],
      ['اللغات', 'كيف أتحدث معه؟', 'القواميس وأقسام الكلام ولغة الإشارة واللغات الأجنبية']),
    row('r500', '500', '599', '#bcdcea',
      ['Natural Science', "Let's talk about the world we see", 'Mathematics, earth, astronomy, chemistry, plants, wild animals'],
      ['العلوم الطبيعية', 'لنتحدث عن العالم الذي نراه', 'الرياضيات والأرض والفلك والكيمياء والنباتات والحيوانات البرية']),
    row('r600', '600', '699', '#cdb4e6',
      ['Applied Science', "Now let's make stuff out of what we see", 'Inventions, robots, transportation, pets, recipe books'],
      ['العلوم التطبيقية', 'لنصنع أشياء مما نراه', 'الاختراعات والروبوتات والمواصلات والحيوانات الأليفة وكتب الطهي']),
    row('r700', '700', '799', '#f2b6e0',
      ['Arts and Recreation', "Now let's have some fun", 'Art, drawing, comics, handicrafts, music, games, sports'],
      ['الفنون والترفيه', 'لنستمتع الآن', 'الفن والرسم والقصص المصورة والأشغال اليدوية والموسيقى والألعاب والرياضة']),
    row('r800', '800', '899', '#efa9c6',
      ['Literature', "Let's tell our children how wonderful we are", 'Poetry, plays, classic literature, jokes, riddles'],
      ['الأدب', 'لنخبر أبناءنا كم نحن رائعون', 'الشعر والمسرحيات والأدب الكلاسيكي والنكت والألغاز']),
    row('r900', '900', '999', '#e8708a',
      ['Geography and History', "Let's tell our future children how wonderful we were", 'Landforms, travel, atlases, exploration, countries'],
      ['الجغرافيا والتاريخ', 'لنخبر أحفادنا كم كنا رائعين', 'التضاريس والسفر والأطالس والاستكشاف والدول']),
    row('rbio', '92 & 920', '', '#f4b877',
      ['Biography and Collective Biography', 'Find out about famous people', 'Single person: filed by last name of subject. Multiple people: by author'],
      ['السير والتراجم', 'تعرّف على المشاهير', 'شخص واحد: حسب اسم عائلته. عدة أشخاص: حسب المؤلف'])
  ];

  function isAr() {
    if (typeof getCurrentLang === 'function') {
      var v = getCurrentLang();
      if (v === 'ar' || v === 'en') return v === 'ar';
    }
    var s = localStorage.getItem('smartLibraryLang');
    if (s) return s === 'ar';
    return document.documentElement.dir === 'rtl';
  }
  function tx(en, ar) { return isAr() ? ar : en; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function getIndex() {
    var d = read(INDEX_KEY, null);
    if (d && Array.isArray(d.rows) && d.rows.length) return d;
    return { year: '2026 - 2027', rows: JSON.parse(JSON.stringify(DEFAULT_ROWS)) };
  }
  function findRow(id) {
    return getIndex().rows.filter(function (r) { return r.id === id; })[0] || null;
  }
  function range(r) { return r.to ? r.from + '-' + r.to : r.from; }
  function field(r, name) { return isAr() ? (r[name + 'Ar'] || r[name]) : (r[name] || r[name + 'Ar']); }
  function indexText(id) {
    var r = findRow(id);
    return r ? range(r) + ' · ' + field(r, 'subject') : tx('Not set', 'غير محدد');
  }

  function addStyle(css) {
    var s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
  }

  function onLanguageChange(fn) {
    var last = isAr();
    function check() { if (isAr() !== last) { last = isAr(); fn(); } }
    window.addEventListener('smartLibraryLangChanged', check);
    window.addEventListener('storage', check);
    document.addEventListener('click', function () { setTimeout(check, 30); });
    new MutationObserver(check).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  }

  addStyle(
    '.bi-box{max-width:980px;margin:0 auto 24px;background:#fff;color:#102a43;border-radius:22px;padding:18px;box-shadow:0 14px 30px rgba(16,42,67,.18);box-sizing:border-box}' +
    '.bi-box .bi-title{font-weight:800;margin:0 0 4px;text-align:center;font-size:24px;color:#102a43}' +
    '.bi-year{text-align:center;margin:0 0 14px;font-weight:700;color:#486581}' +
    '.bi-scroll{overflow-x:auto}' +
    '.bi-table{width:100%;border-collapse:collapse;min-width:560px;background:#fff}' +
    '.bi-table th,.bi-table td{border:1px solid #9aa5b1;padding:10px 12px;font-size:14px;text-align:start;vertical-align:middle;color:#102a43;background:#fff}' +
    '.bi-table th{font-weight:800}' +
    '.bi-table tbody tr{cursor:pointer}' +
    '.bi-num{font-weight:800;white-space:nowrap;direction:ltr}' +
    '.bi-sub{font-weight:700}' +
    '.bi-tabs{max-width:1100px;margin:0 auto 28px;display:flex;flex-wrap:wrap;gap:10px;justify-content:center}' +
    '.bi-tab{border:none;background:#243b53;color:#fff;padding:9px 20px;border-radius:999px;font-family:inherit;font-weight:700;font-size:13px;cursor:pointer}' +
    '.bi-tab.active{background:#102a43;box-shadow:0 0 0 2px #fff,0 8px 18px rgba(16,42,67,.25)}'
  );

  function studentPage() {
    var active = 'all';
    var panel = document.querySelector('.booking-panel') || document.getElementById('studentBookingForm');

    addStyle('#quickTypes,.type-filter,#studentBookingForm .submit-btn,#studentBookingForm .bi-hidden{display:none!important}');
    var select = document.getElementById('bookSelectInput');
    if (select) {
      select.required = false;
      (select.closest('.field-group') || select).classList.add('bi-hidden');
    }
    var form = document.getElementById('studentBookingForm');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });

    var table = document.createElement('section');
    table.className = 'bi-box';
    table.id = 'biTableBox';
    var tabs = document.createElement('div');
    tabs.className = 'bi-tabs';
    tabs.id = 'biTabs';
    panel.insertAdjacentElement('afterend', table);
    table.insertAdjacentElement('afterend', tabs);

    var mine = '#studentBookingForm,#studentBooksList,#studentBooksGrid,#biTableBox,#biTabs,nav';
    function hideBox(el) {
      while (el.parentElement && el.parentElement !== document.body && !el.parentElement.querySelector(mine)) el = el.parentElement;
      if (!el.matches(mine) && !el.querySelector(mine)) el.style.setProperty('display', 'none', 'important');
    }
    function removeOldIndex() {
      document.querySelectorAll('table:not(.bi-table)').forEach(function (t) {
        if (/classification|التصنيف|generalities|المعارف العامة/i.test(t.textContent)) hideBox(t);
      });
      document.querySelectorAll('button, a').forEach(function (b) {
        if (!b.closest('#biTabs') && /^(\d{3}\s*-\s*\d{3}|92 and 920)$/i.test(b.textContent.trim())) hideBox(b.parentElement);
      });
    }
    removeOldIndex();
    window.addEventListener('load', removeOldIndex);
    new MutationObserver(removeOldIndex).observe(document.body, { childList: true, subtree: true });

    function drawIndex() {
      var data = getIndex();
      table.dir = tabs.dir = isAr() ? 'rtl' : 'ltr';
      if (active !== 'all' && !findRow(active)) active = 'all';
      table.innerHTML =
        '<div class="bi-title">' + tx('Library Index', 'فهرس المكتبة') + '</div>' +
        '<p class="bi-year">N.E.I.S · ' + esc(data.year) + '</p>' +
        '<div class="bi-scroll"><table class="bi-table"><thead><tr>' +
        '<th>' + tx('Number', 'الرقم') + '</th><th>' + tx('Subject', 'الموضوع') + '</th>' +
        '<th>' + tx('Big question', 'السؤال') + '</th><th>' + tx('What you find', 'ماذا ستجد') + '</th></tr></thead><tbody>' +
        data.rows.map(function (r) {
          return '<tr data-bi="' + esc(r.id) + '">' +
            '<td class="bi-num">' + esc(range(r)) + '</td><td class="bi-sub">' + esc(field(r, 'subject')) + '</td>' +
            '<td>' + esc(field(r, 'question')) + '</td><td>' + esc(field(r, 'examples')) + '</td></tr>';
        }).join('') + '</tbody></table></div>';

      tabs.innerHTML = '<button type="button" class="bi-tab' + (active === 'all' ? ' active' : '') + '" data-bi="all">' + tx('All', 'الكل') + '</button>' +
        data.rows.map(function (r) {
          return '<button type="button" class="bi-tab' + (active === r.id ? ' active' : '') + '" data-bi="' + esc(r.id) + '" title="' + esc(field(r, 'subject')) + '">' +
            tx('From ', 'من ') + '<bdi dir="ltr">' + esc(range(r)) + '</bdi></button>';
        }).join('');
    }

    function choose(e) {
      var el = e.target.closest('[data-bi]');
      if (!el) return;
      active = el.getAttribute('data-bi');
      drawIndex();
      window.renderStudentBooks();
      if (el.tagName === 'TR') tabs.scrollIntoView({ behavior: 'smooth' });
    }
    table.addEventListener('click', choose);
    tabs.addEventListener('click', choose);

    function message(text, ok) {
      var p = document.getElementById('bookingStatusMsg');
      if (!p) return;
      p.textContent = text;
      p.style.cssText = 'text-align:center;font-weight:700;color:' + (ok ? '#7ee2a8' : '#ffd166');
    }

    async function book(i) {
      var name = document.getElementById('studentNameInput');
      var parent = document.getElementById('parentNationalIdInput');
      var bad = [name, parent].filter(function (el) { return el && !el.checkValidity(); })[0];
      if (bad) {
        bad.scrollIntoView({ block: 'center' });
        bad.reportValidity();
        return;
      }
      var before = getRequests().length;
      await bookBookByIndex(i);
      if (getRequests().length > before) {
        message(tx('Your request was sent to the librarian.', 'تم إرسال طلبك إلى أمين المكتبة.'), true);
      } else {
        message(tx('You already have a book request.', 'لديك طلب كتاب بالفعل.'), false);
      }
      document.getElementById('bookingStatusMsg').scrollIntoView({ block: 'center' });
    }

    window.renderStudentBooks = function () {
      if (typeof ensureStudentGradeAndFromInputs === 'function') ensureStudentGradeAndFromInputs();
      var list = document.getElementById('studentBooksList');
      if (!list) {
        list = document.createElement('div');
        list.id = 'studentBooksList';
      }
      var grid = document.getElementById('studentBooksGrid');
      if (grid && list.parentElement !== grid.parentElement) grid.parentElement.insertBefore(list, grid);
      list.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:18px;margin-top:16px;width:100%';

      var books = getAvailableBooksWithIndices().filter(function (x) {
        return active === 'all' || x.book.indexId === active;
      });
      if (!books.length) {
        list.innerHTML = '<div style="background:#102a43;color:#fff;padding:12px 24px;border-radius:999px;font-weight:700">' +
          tx('No books available right now.', 'لا توجد كتب متاحة حاليًا.') + '</div>';
        return;
      }
      list.innerHTML = books.map(function (x) {
        var b = x.book;
        var r = findRow(b.indexId);
        return '<div style="background:#102a43;color:#fff;padding:14px 18px;border-radius:16px;width:320px;max-width:100%;display:flex;flex-direction:column;gap:10px;box-sizing:border-box;border-top:6px solid ' + esc(r ? r.color : '#bcccdc') + '">' +
          '<div style="display:flex;gap:12px;align-items:center;flex:1">' +
          (b.cover ? '<img src="' + esc(b.cover) + '" alt="" style="width:56px;height:76px;object-fit:cover;border-radius:8px">' : '') +
          '<div style="min-width:0;flex:1;overflow-wrap:anywhere"><strong>' + esc(b.title) + '</strong><br>' +
          '<small>' + tx('Index: ', 'الفهرس: ') + esc(indexText(b.indexId)) + '</small><br>' +
          '<small>' + tx('Barcode: ', 'الباركود: ') + esc(b.barcode) + '</small>' +
          (b.description ? '<br><small>' + esc(b.description) + '</small>' : '') + '</div></div>' +
          '<button type="button" data-bi-book="' + x.index + '" style="border:none;border-radius:10px;padding:8px;cursor:pointer;background:#fff;color:#102a43;font-weight:700;font-family:inherit">' +
          tx('Book', 'حجز') + '</button></div>';
      }).join('');
      list.querySelectorAll('[data-bi-book]').forEach(function (btn) {
        btn.addEventListener('click', function () { book(Number(btn.getAttribute('data-bi-book'))); });
      });
    };

    function redraw() { drawIndex(); window.renderStudentBooks(); }
    window.addEventListener('storage', function (e) { if (e.key === INDEX_KEY) redraw(); });
    window.addEventListener('load', redraw);
    onLanguageChange(redraw);
    redraw();
  }

  function librarianPage() {
    addStyle(
      '#bookTypeSelect,label[for="bookTypeSelect"]{display:none!important}' +
      '#biSelect{display:block;width:min(600px,90%);margin:6px auto;padding:8px;border-radius:999px;border:2px solid #102a43;font-family:inherit;font-weight:700;background:#fff;color:#102a43}' +
      '#biEditor{margin-top:30px}' +
      '#biEditor input,#biEditor textarea{font-family:inherit;font-size:14px;width:100%;box-sizing:border-box;margin:0;padding:7px 10px;border:1px solid #9fb3c8;border-radius:10px;background:#fff;color:#102a43;height:auto;position:static;display:block;text-align:start}' +
      '#biEditor label{display:block;font-size:12px;font-weight:700;margin:0 0 3px;text-align:start;color:#102a43;position:static}' +
      '.bi-row{display:grid;grid-template-columns:90px 90px 1fr 1fr 44px;gap:8px;padding:10px;border-radius:14px;margin-bottom:8px}' +
      '.bi-row .bi-wide{grid-column:1/-2}' +
      '@media(max-width:600px){.bi-row{grid-template-columns:1fr 1fr}.bi-row>*{grid-column:auto}.bi-row .bi-wide{grid-column:1/-1}}' +
      '.bi-btn{border:none;border-radius:999px;padding:10px 20px;font-family:inherit;font-weight:700;cursor:pointer;background:#102a43;color:#fff;position:static}'
    );

    var form = document.querySelector('.div1 form');
    var typeSelect = document.getElementById('bookTypeSelect');
    var picker = document.createElement('div');
    picker.innerHTML = '<label for="biSelect" id="biSelectLabel"></label><select id="biSelect" required></select><br><br>';
    typeSelect.insertAdjacentElement('afterend', picker);
    var select = picker.querySelector('select');

    function fillPicker() {
      var keep = select.value;
      document.getElementById('biSelectLabel').textContent = tx('Type of Index', 'نوع الفهرس');
      select.innerHTML = '<option value="">' + tx('-- Choose the type --', '-- اختر النوع --') + '</option>' +
        getIndex().rows.map(function (r) {
          return '<option value="' + esc(r.id) + '">' + esc(field(r, 'subject') + ' (' + range(r) + ')') + '</option>';
        }).join('');
      select.value = findRow(keep) ? keep : '';
    }

    function removeFromTo() {
      var found = Array.from(form.querySelectorAll('input')).filter(function (el) {
        var label = (el.labels && el.labels[0]) || el.previousElementSibling;
        return /^e\.g\.\s*(001|099)$/i.test(el.placeholder || '') ||
          (label && /^(index (from|to)|الفهرس (من|إلى))/i.test(label.textContent.trim()));
      });
      found.forEach(function (el) {
        var box = el.parentElement;
        var label = (el.labels && el.labels[0]) || el.previousElementSibling;
        el.required = false;
        el.dataset.biOld = /099|to|إلى/i.test(el.placeholder + ' ' + (label ? label.textContent : '')) ? 'to' : 'from';
        if (box !== form && box.querySelectorAll('input,select').length === 1) box.style.setProperty('display', 'none', 'important');
        else {
          el.style.setProperty('display', 'none', 'important');
          if (label && label.tagName === 'LABEL') label.style.setProperty('display', 'none', 'important');
        }
      });
    }
    removeFromTo();
    window.addEventListener('load', removeFromTo);
    new MutationObserver(removeFromTo).observe(form, { childList: true, subtree: true });
    document.addEventListener('submit', function (e) {
      var r = findRow(select.value);
      if (e.target !== form || !r) return;
      form.querySelectorAll('[data-bi-old]').forEach(function (el) {
        el.value = el.dataset.biOld === 'to' ? (r.to || r.from) : r.from;
      });
    }, true);

    var next = picker.nextElementSibling;
    while (next && next.tagName === 'BR') {
      next.style.display = 'none';
      next = next.nextElementSibling;
    }

    var blue = form.closest('.div1');
    var shelf = document.createElement('section');
    shelf.id = 'biShelf';
    shelf.style.cssText = 'width:100%;text-align:center;margin:30px 0;position:static;clear:both';
    addStyle('#biShelf h1,#biShelf h4{color:#102a43;position:static;text-align:center}' +
      '#biShelf #publishedBooksList{justify-content:center}');
    var shelfTitle, shelfEmpty;
    function moveShelf() {
      if (!blue) return;
      if (!shelf.parentElement) blue.insertAdjacentElement('afterend', shelf);
      shelfTitle = shelfTitle || Array.from(document.querySelectorAll('h1,h2')).filter(function (h) {
        return /^(published books|الكتب المنشورة)$/i.test(h.textContent.trim());
      })[0];
      shelfEmpty = shelfEmpty || Array.from(document.querySelectorAll('h4')).filter(function (h) {
        return /published books yet|لا توجد كتب منشورة/i.test(h.textContent);
      })[0];
      var order = [shelfTitle, shelfEmpty, document.getElementById('publishedBooksList')].filter(Boolean);
      var inPlace = order.every(function (el, i) { return shelf.children[i] === el; });
      if (!inPlace) order.forEach(function (el) { shelf.appendChild(el); });
    }

    var pending = '';
    form.addEventListener('submit', function () { pending = select.value; }, true);
    var oldSave = window.saveBooks;
    window.saveBooks = function (books) {
      var known = getBooks().map(function (b) { return b.id; });
      books.forEach(function (b) {
        if (pending && !b.indexId && known.indexOf(b.id) === -1) b.indexId = pending;
      });
      return oldSave(books);
    };

    var oldList = window.renderBooksList;
    window.renderBooksList = function () {
      oldList.apply(this, arguments);
      moveShelf();
      var books = getBooks();
      document.querySelectorAll('#publishedBooksList [data-delete-book]').forEach(function (btn) {
        var i = Number(btn.getAttribute('data-delete-book'));
        var line = Array.from(btn.parentElement.querySelectorAll('small')).filter(function (s) {
          return /^(Type:|النوع:)/.test(s.textContent.trim());
        })[0];
        if (!line || !books[i]) return;
        var pick = document.createElement('select');
        pick.style.cssText = 'max-width:100%;margin:4px 0;border-radius:8px;padding:3px;font-family:inherit';
        pick.innerHTML = '<option value="">' + tx('Index: not set', 'الفهرس: غير محدد') + '</option>' +
          getIndex().rows.map(function (r) {
            return '<option value="' + esc(r.id) + '">' + esc(indexText(r.id)) + '</option>';
          }).join('');
        pick.value = findRow(books[i].indexId) ? books[i].indexId : '';
        pick.addEventListener('change', function () {
          var all = getBooks();
          all[i].indexId = pick.value;
          oldSave(all);
          window.renderBooksList();
          window.renderRequests();
        });
        line.textContent = '';
        line.appendChild(pick);
      });
    };

    var oldRequests = window.renderRequests;
    window.renderRequests = function () {
      oldRequests.apply(this, arguments);
      var requests = getRequests();
      var books = getBooks();
      document.querySelectorAll('#bookingRequestsRenderBox [data-remove-req]').forEach(function (btn) {
        var req = requests[Number(btn.getAttribute('data-remove-req'))];
        if (!req) return;
        var found = books.filter(function (b) { return String(b.id) === String(req.bookId); })[0];
        btn.parentElement.querySelectorAll('strong').forEach(function (s) {
          if (s.textContent !== 'Type:' && s.textContent !== 'النوع:') return;
          s.textContent = tx('Index:', 'الفهرس:');
          if (s.nextSibling) s.nextSibling.textContent = ' ' + indexText(found && found.indexId);
        });
      });
    };

    addStyle(
      '#biEditor{max-width:1180px;width:calc(100% - 32px);margin:30px auto;background:#102a43;color:#fff;border-radius:22px;padding:26px 30px;box-sizing:border-box;box-shadow:0 14px 30px rgba(16,42,67,.25);text-align:start}' +
      '#biEditor .bi-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px}' +
      '#biEditor .bi-title{font-size:22px;font-weight:800}' +
      '#biEditor .bi-badge{background:#243b53;border-radius:999px;padding:12px 18px;font-weight:700}' +
      '#biEditor .bi-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-bottom:18px}' +
      '@media(max-width:700px){#biEditor .bi-grid{grid-template-columns:1fr}}' +
      '#biEditor .bi-grid label{font-size:19px;color:#fff;margin-bottom:8px}' +
      '#biEditor .bi-grid input,#biEditor .bi-grid select{height:50px;border:none;border-radius:12px;font-size:16px;font-weight:700;padding:0 15px;width:100%;margin:0;background:#fff;color:#102a43;box-sizing:border-box;font-family:inherit}' +
      '#biEditor .bi-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}' +
      '#biEditor .bi-chip{border-radius:10px;padding:6px 12px;font-weight:700;font-size:13px;color:#102a43}' +
      '#biEditor .bi-main{background:#fff;color:#102a43;border-radius:12px;padding:14px 22px;font-size:16px}' +
      '#biEditor .bi-foot{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-weight:700}' +
      '#biEditor .bi-chips,#biEditor details{display:none!important}' +
      '#biEditor details{margin-top:18px}#biEditor summary{cursor:pointer;font-weight:700;margin-bottom:12px}'
    );

    var editor = document.createElement('section');
    editor.id = 'biEditor';
    var draft, chosen = 'r000', note = '', open = false;

    function nextYear(y) {
      return String(y).replace(/\d{4}/g, function (n) { return Number(n) + 1; });
    }
    function num(v) { return /^\d+$/.test(String(v).trim()) ? Number(v) : null; }
    function pad(n) { return ('00' + n).slice(-Math.max(3, String(n).length)); }
    function numbered() {
      return draft.rows.filter(function (r) { return num(r.from) !== null && num(r.to) !== null; });
    }

    function changeSection(key, value) {
      var list = numbered();
      var i = list.map(function (r) { return r.id; }).indexOf(chosen);
      var n = num(value);
      if (i < 0 || n === null) return false;
      var r = list[i], prev = list[i - 1], delta;
      var last = list[list.length - 1], end = num(last.to);
      if (i < list.length - 1) {
        var move = n - num(r[key]);
        if (num(last.from) + move > end) return false;
      }
      if (key === 'from') {
        if (prev && n <= num(prev.from)) return false;
        delta = n - num(r.from);
        r.from = pad(n);
        r.to = pad(num(r.to) + delta);
        if (prev) prev.to = pad(n - 1);
      } else {
        if (n < num(r.from)) return false;
        delta = n - num(r.to);
        r.to = pad(n);
      }
      list.slice(i + 1).forEach(function (x) {
        x.from = pad(num(x.from) + delta);
        x.to = pad(num(x.to) + delta);
      });
      if (i < list.length - 1) last.to = pad(end);
      else if (key === 'from') r.to = pad(end);
      return true;
    }

    function changeAll(key, value) {
      var list = numbered();
      var n = num(value);
      if (!list.length || n === null) return false;
      var lo = num(list[0].from), hi = num(list[list.length - 1].to);
      var newLo = key === 'start' ? n : lo, newHi = key === 'end' ? n : hi;
      if (newHi - newLo + 1 < list.length) return false;
      var scale = (newHi - newLo + 1) / (hi - lo + 1);
      var starts = list.map(function (r) { return newLo + Math.round((num(r.from) - lo) * scale); });
      list.forEach(function (r, i) {
        r.from = pad(starts[i]);
        r.to = pad(i + 1 < list.length ? starts[i + 1] - 1 : newHi);
      });
      return true;
    }

    function removeOldUpdate() {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var node, found = [];
      while ((node = walker.nextNode())) {
        if (/annual index update|التحديث السنوي للفهرس/i.test(node.nodeValue) &&
            !/^(SCRIPT|STYLE)$/.test(node.parentElement.tagName) && !node.parentElement.closest('#biEditor')) {
          found.push(node.parentElement);
        }
      }
      found.forEach(function (el) {
        while (el && el !== document.body && el.querySelectorAll('input').length < 3) el = el.parentElement;
        if (!el || el === document.body || el.querySelector('#biEditor,.div1,#bookingRequestsRenderBox') ||
            el.closest('.div1') || el.style.display === 'none') return;
        el.style.setProperty('display', 'none', 'important');
      });
    }

    function place() {
      var box = document.getElementById('bookingRequestsRenderBox');
      if (box && box.parentElement === document.body) box.insertAdjacentElement('afterend', editor);
      else document.body.insertBefore(editor, document.querySelector('body > script'));
      removeOldUpdate();
      new MutationObserver(removeOldUpdate).observe(document.body, { childList: true, subtree: true });
    }

    function input(label, key, value, extra) {
      return '<div' + (extra || '') + '><label>' + label + '</label><input dir="auto" data-k="' + key + '" value="' + esc(value) + '"></div>';
    }

    function drawEditor() {
      var s = isAr() ? 'Ar' : '';
      editor.dir = isAr() ? 'rtl' : 'ltr';
      var list = numbered();
      if (!list.some(function (r) { return r.id === chosen; }) && list[0]) chosen = list[0].id;
      var cur = list.filter(function (r) { return r.id === chosen; })[0] || { from: '', to: '' };
      var saved = getIndex();
      editor.innerHTML =
        '<div class="bi-head"><div class="bi-title">' + tx('Index Update', 'تحديث الفهرس') + '</div>' +
        '<div class="bi-badge">' + tx('Active Year: ', 'العام الحالي: ') + '<bdi dir="ltr">' + esc(saved.year) + '</bdi></div></div>' +
        '<div class="bi-grid">' +
        input(tx('New Academic Year', 'العام الدراسي الجديد'), 'year', draft.year) +
        input(tx('Starting Index From', 'بداية الفهرس من'), 'start', list[0] ? list[0].from : '') +
        input(tx('Ending Index To', 'نهاية الفهرس إلى'), 'end', list.length ? list[list.length - 1].to : '') +
        '<div><label>' + tx('Type of Index', 'نوع الفهرس') + '</label><select data-pick>' +
        list.map(function (r) {
          return '<option value="' + esc(r.id) + '"' + (r.id === chosen ? ' selected' : '') + '>' + esc(field(r, 'subject') + ' (' + range(r) + ')') + '</option>';
        }).join('') + '</select></div>' +
        input(tx('This Type From', 'هذا النوع من'), 'from', cur.from) +
        input(tx('This Type To', 'هذا النوع إلى'), 'to', cur.to) +
        '</div>' +
        '<div class="bi-chips">' + draft.rows.map(function (r) {
          return '<span class="bi-chip" style="background:' + esc(r.color) + '"><bdi dir="ltr">' + esc(range(r)) + '</bdi> ' + esc(field(r, 'subject')) + '</span>';
        }).join('') + '</div>' +
        '<div class="bi-foot"><button type="button" class="bi-btn bi-main" data-act="save">' + tx('Update', 'تحديث') + '</button>' +
        '<span>' + (saved.updated ? tx('Last updated: ', 'آخر تحديث: ') + esc(saved.updated) : '') + '</span>' +
        '<span style="color:#ffd166">' + esc(note) + '</span></div>' +
        '<details' + (open ? ' open' : '') + '><summary>' + tx('Edit names and text', 'تعديل الأسماء والنصوص') + '</summary>' +
        draft.rows.map(function (r, n) {
          return '<div class="bi-row" data-n="' + n + '" style="background:' + esc(r.color) + '">' +
            input(tx('From', 'من'), 'from', r.from) + input(tx('To', 'إلى'), 'to', r.to) +
            input(tx('Subject', 'الموضوع'), 'subject' + s, r['subject' + s]) +
            input(tx('Big question', 'السؤال'), 'question' + s, r['question' + s]) +
            '<button type="button" class="bi-btn" data-act="remove" style="background:#e63946;padding:0;align-self:end;height:34px">✕</button>' +
            input(tx('What you find', 'ماذا ستجد'), 'examples' + s, r['examples' + s], ' class="bi-wide"') + '</div>';
        }).join('') +
        '<button type="button" class="bi-btn" data-act="add" style="background:#243b53">' + tx('+ Add row', '+ إضافة صف') + '</button> ' +
        '<button type="button" class="bi-btn" data-act="reset" style="background:#627d98">' + tx('Back to poster', 'الرجوع للملصق') + '</button></details>';
      editor.querySelector('details').addEventListener('toggle', function () { open = this.open; });
    }

    editor.addEventListener('change', function (e) {
      note = '';
      if (e.target.hasAttribute('data-pick')) {
        chosen = e.target.value;
      } else {
        var key = e.target.getAttribute('data-k');
        var holder = e.target.closest('[data-n]');
        var ok = true;
        if (holder) draft.rows[Number(holder.getAttribute('data-n'))][key] = e.target.value;
        else if (key === 'year') draft.year = e.target.value;
        else if (key === 'from' || key === 'to') ok = changeSection(key, e.target.value);
        else ok = changeAll(key, e.target.value);
        note = ok ? '' : tx('That number does not fit.', 'هذا الرقم غير مناسب.');
      }
      setTimeout(drawEditor, 150);
    });

    editor.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      note = '';
      if (act === 'add') {
        draft.rows.push(row('r' + Date.now(), '', '', '#d9e2ec', ['', '', ''], ['', '', '']));
      } else if (act === 'remove') {
        if (!confirm(tx('Remove this row from the index?', 'حذف هذا الصف من الفهرس؟'))) return;
        draft.rows.splice(Number(btn.closest('[data-n]').getAttribute('data-n')), 1);
      } else if (act === 'reset') {
        if (!confirm(tx('Replace your index with the poster one?', 'استبدال الفهرس بفهرس الملصق؟'))) return;
        localStorage.removeItem(INDEX_KEY);
        draft = getIndex();
        draft.year = nextYear(draft.year);
      } else if (act === 'save') {
        draft.updated = new Date().toLocaleDateString('en-US');
        localStorage.setItem(INDEX_KEY, JSON.stringify(draft));
        note = tx('Index updated.', 'تم تحديث الفهرس.');
      }
      if (act === 'save') draft.year = nextYear(draft.year);
      drawEditor();
      if (act === 'save' || act === 'reset') {
        fillPicker();
        window.renderBooksList();
        window.renderRequests();
      }
    });

    function start() {
      draft = getIndex();
      draft.year = nextYear(draft.year);
      fillPicker();
      drawEditor();
      window.renderBooksList();
      window.renderRequests();
      place();
    }
    onLanguageChange(function () {
      note = '';
      fillPicker();
      drawEditor();
      window.renderBooksList();
      window.renderRequests();
    });
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start);
  }

  function languagePart() {
    var AR = {
      'Home': 'الرئيسية', 'Student': 'الطالب', 'Librarian': 'أمين المكتبة', 'Achievements': 'الإنجازات',
      'Library Rules': 'قواعد المكتبة', 'Library Staff': 'فريق المكتبة', 'Student Portal': 'بوابة الطالب',
      'Librarian Portal': 'بوابة أمين المكتبة', 'Nile Library': 'مكتبة النيل', 'nile Library': 'مكتبة النيل',
      'Student Guest': 'طالب زائر', 'Browse & Book Library Books': 'تصفح واحجز كتب المكتبة',
      "Enter your name and your parent's national number to request a book directly to the librarian dashboard.": 'اكتب اسمك والرقم القومي لولي الأمر لطلب كتاب من أمين المكتبة.',
      'Student Booking Details': 'بيانات حجز الطالب', 'Student Full Name': 'اسم الطالب بالكامل',
      'Enter your full name': 'اكتب اسمك بالكامل', 'Parent National Number': 'الرقم القومي لولي الأمر',
      'Enter parent national number': 'اكتب الرقم القومي لولي الأمر', 'Grade Level': 'المرحلة الدراسية',
      'Section': 'الشعبة', 'Student Photo': 'صورة الطالب', 'Available Books': 'الكتب المتاحة',
      'Librarian Dashboard': 'لوحة أمين المكتبة',
      'Manage library books and view student booking requests': 'إدارة كتب المكتبة ومتابعة طلبات الحجز',
      'Add Or Manage Book': 'إضافة أو إدارة كتاب', 'Title Of The Book': 'عنوان الكتاب',
      'Click to upload cover image PNG, JPG,': 'اضغط لرفع صورة الغلاف PNG أو JPG', 'Barcode Number': 'رقم الباركود',
      'Description (optional)': 'الوصف (اختياري)', 'Save & Publish The Book': 'حفظ ونشر الكتاب',
      'Published Books': 'الكتب المنشورة', 'Student Book Requests': 'طلبات حجز الطلاب',
      'Student Booking Requests': 'طلبات حجز الطلاب', 'No Booking Requests Yet': 'لا توجد طلبات حجز حتى الآن',
      'Student Book Requests Students who clicked Book along with their full details': 'الطلاب الذين ضغطوا على حجز مع كامل بياناتهم'
    };

    function translate() {
      if (!isAr()) return;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var node;
      while ((node = walker.nextNode())) {
        var key = node.nodeValue.replace(/\s+/g, ' ').trim();
        if (Object.prototype.hasOwnProperty.call(AR, key)) node.nodeValue = AR[key];
      }
      document.querySelectorAll('input[placeholder]').forEach(function (el) {
        if (AR[el.placeholder]) el.placeholder = AR[el.placeholder];
      });
    }

    function addButton() {
      if (document.querySelector('#libLangBtn, #languageSwitcherBtn, #biLang')) return;
      var nav = document.querySelector('#sharedLibraryHeaderBar nav, .top-nav .nav-links, header nav');
      if (!nav) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'biLang';
      btn.textContent = isAr() ? 'English' : 'العربية';
      btn.style.cssText = 'border:none;border-radius:999px;padding:8px 18px;background:#243b53;color:#fff;font-family:inherit;font-weight:700;font-size:14px;cursor:pointer';
      btn.addEventListener('click', function () {
        localStorage.setItem('smartLibraryLang', isAr() ? 'en' : 'ar');
        location.reload();
      });
      nav.appendChild(btn);
    }

    function run() {
      if (isAr()) {
        document.documentElement.lang = 'ar';
        document.documentElement.dir = 'rtl';
      }
      addButton();
      translate();
      var waiting = false;
      new MutationObserver(function () {
        if (waiting) return;
        waiting = true;
        setTimeout(function () { waiting = false; addButton(); translate(); }, 60);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (document.readyState === 'complete') run();
    else window.addEventListener('load', run);
  }

  if (document.getElementById('studentBookingForm') || document.getElementById('bookTypeSelect')) languagePart();
  if (document.getElementById('studentBookingForm')) studentPage();
  else if (document.getElementById('bookTypeSelect')) librarianPage();
})();