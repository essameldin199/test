if (localStorage.getItem('libraryUnlocked') !== 'true' && sessionStorage.getItem('libraryUnlocked') !== 'true') {
  window.location.href = 'libririan.html';
}

const ACHIEVEMENTS_PAGE_URL = 'achivements.html';
const BOOKS_KEY = 'smartLibraryBooks';
const REQUESTS_KEY = 'smartLibraryBookings';
const LANG_KEY = 'smartLibraryLang';

const BOOK_TYPES = [
  { value: 'fact', en: 'Fact', ar: 'واقعي / حقائق' },
  { value: 'fiction', en: 'Fiction', ar: 'خيال' },
  { value: 'information', en: 'Information', ar: 'معلومات' },
  { value: 'science', en: 'Science', ar: 'علوم' },
  { value: 'history', en: 'History', ar: 'تاريخ' },
  { value: 'adventure', en: 'Adventure', ar: 'مغامرات' },
  { value: 'biography', en: 'Biography', ar: 'سيرة ذاتية' },
  { value: 'other', en: 'Other', ar: 'أخرى' }
];

const bookForm = document.querySelector('.div1 form');
const titleInput = document.querySelector('.i1');
const coverInput = document.querySelector('.div1 input[type="file"]');
const barcodeInput = document.querySelector('.i3');
const descInput = document.querySelector('.i2');
const bookTypeSelect = document.getElementById('bookTypeSelect');

let isSyncingDashboardLang = false;

function isArLang() {
  if (typeof getCurrentLang === 'function') {
    const val = getCurrentLang();
    if (val === 'ar' || val === 'en') return val === 'ar';
  }
  const stored = localStorage.getItem(LANG_KEY);
  if (stored === 'ar' || stored === 'en') return stored === 'ar';
  return document.documentElement.dir === 'rtl' || (document.documentElement.lang || '').toLowerCase().startsWith('ar');
}

function getBookTypeLabel(typeValue, isAr = isArLang()) {
  const found = BOOK_TYPES.find((item) => item.value === typeValue);
  if (found) return isAr ? found.ar : found.en;
  return isAr ? 'معلومات' : 'Information';
}

function populateBookTypeSelect(isAr = isArLang()) {
  if (!bookTypeSelect) return;
  const currentVal = bookTypeSelect.value || 'fact';
  bookTypeSelect.innerHTML = BOOK_TYPES.map((item) => (
    `<option value="${item.value}">${isAr ? item.ar : item.en}</option>`
  )).join('');
  if (BOOK_TYPES.some((item) => item.value === currentVal)) {
    bookTypeSelect.value = currentVal;
  }
}

function getTr(key, fallbackAr, fallbackEn) {
  const ar = isArLang();
  if (typeof t === 'function') {
    const val = t(key);
    if (val && val !== key) {
      const looksArabic = /[\u0600-\u06FF]/.test(val);
      if (ar === looksArabic) return val;
    }
  }
  return ar ? fallbackAr : fallbackEn;
}

function setImportantStyle(el, prop, value) {
  if (el && el.style) {
    el.style.setProperty(prop, value, 'important');
  }
}

function fitTextInsideContainer(el) {
  if (!el) return;
  setImportantStyle(el, 'max-width', '100%');
  setImportantStyle(el, 'box-sizing', 'border-box');
  setImportantStyle(el, 'overflow-wrap', 'break-word');
  setImportantStyle(el, 'word-break', 'break-word');
  setImportantStyle(el, 'white-space', 'normal');
}

function lockHeadingInsidePill(el) {
  if (!el) return;
  setImportantStyle(el, 'position', 'relative');
  setImportantStyle(el, 'top', '0');
  setImportantStyle(el, 'bottom', '0');
  setImportantStyle(el, 'left', '0');
  setImportantStyle(el, 'right', 'auto');
  setImportantStyle(el, 'transform', 'none');
  setImportantStyle(el, 'align-self', 'flex-start');
  setImportantStyle(el, 'margin-top', '22px');
  setImportantStyle(el, 'margin-bottom', '18px');
  setImportantStyle(el, 'margin-left', '20px');
  setImportantStyle(el, 'margin-right', 'auto');
  setImportantStyle(el, 'margin-inline-start', '20px');
  setImportantStyle(el, 'margin-inline-end', 'auto');
  setImportantStyle(el, 'padding', '12px 24px');
  setImportantStyle(el, 'line-height', '1.35');
  setImportantStyle(el, 'height', 'auto');
  setImportantStyle(el, 'min-height', '0');
  setImportantStyle(el, 'width', 'fit-content');
  setImportantStyle(el, 'display', 'inline-flex');
  setImportantStyle(el, 'align-items', 'center');
  setImportantStyle(el, 'justify-content', 'center');
  setImportantStyle(el, 'text-align', 'left');
  setImportantStyle(el, 'max-width', 'calc(100% - 40px)');
  setImportantStyle(el, 'box-sizing', 'border-box');
  setImportantStyle(el, 'overflow', 'hidden');

  if (el.parentElement && el.parentElement !== document.body) {
    const p = el.parentElement;
    setImportantStyle(p, 'text-align', 'left');
    const pStyle = getComputedStyle(p);
    if (pStyle.display.includes('flex')) {
      setImportantStyle(p, 'flex-direction', 'column');
      setImportantStyle(p, 'align-items', 'flex-start');
      setImportantStyle(p, 'justify-content', 'flex-start');
    }
    const hasDarkBg =
      pStyle.backgroundColor.includes('16, 42, 67') ||
      pStyle.backgroundColor.includes('0, 0, 128') ||
      pStyle.backgroundColor.includes('10, 25, 47') ||
      p.className.toLowerCase().includes('pill') ||
      p.className.toLowerCase().includes('badge') ||
      p.className.toLowerCase().includes('header') ||
      p.className.toLowerCase().includes('title');
    if (hasDarkBg) {
      setImportantStyle(p, 'display', 'flex');
      setImportantStyle(p, 'flex-direction', 'column');
      setImportantStyle(p, 'align-items', 'flex-start');
      setImportantStyle(p, 'justify-content', 'flex-start');
      setImportantStyle(p, 'margin-top', '22px');
      setImportantStyle(p, 'margin-bottom', '18px');
      setImportantStyle(p, 'margin-left', '20px');
      setImportantStyle(p, 'margin-right', 'auto');
      setImportantStyle(p, 'margin-inline-start', '20px');
      setImportantStyle(p, 'margin-inline-end', 'auto');
      setImportantStyle(p, 'height', 'auto');
      setImportantStyle(p, 'min-height', '44px');
      setImportantStyle(p, 'padding', '10px 24px');
      setImportantStyle(p, 'overflow', 'hidden');
      setImportantStyle(p, 'box-sizing', 'border-box');
    }
  }
}

function applyEmptyPillStyle(el) {
  if (!el) return;
  setImportantStyle(el, 'background-color', '#102a43');
  setImportantStyle(el, 'color', '#ffffff');
  setImportantStyle(el, 'padding', '14px 28px');
  setImportantStyle(el, 'line-height', '1.4');
  setImportantStyle(el, 'border-radius', '30px');
  setImportantStyle(el, 'display', 'table');
  setImportantStyle(el, 'width', 'fit-content');
  setImportantStyle(el, 'max-width', 'calc(100% - 24px)');
  setImportantStyle(el, 'box-sizing', 'border-box');
  setImportantStyle(el, 'position', 'static');
  setImportantStyle(el, 'float', 'none');
  setImportantStyle(el, 'transform', 'none');
  setImportantStyle(el, 'margin-top', '12px');
  setImportantStyle(el, 'margin-bottom', '12px');
  setImportantStyle(el, 'margin-left', 'auto');
  setImportantStyle(el, 'margin-right', 'auto');
  setImportantStyle(el, 'margin-inline-start', 'auto');
  setImportantStyle(el, 'margin-inline-end', 'auto');
  setImportantStyle(el, 'text-align', 'center');
  setImportantStyle(el, 'vertical-align', 'middle');
  setImportantStyle(el, 'font-weight', '700');
  setImportantStyle(el, 'white-space', 'normal');

  if (el.parentElement) {
    setImportantStyle(el.parentElement, 'text-align', 'center');
    if (getComputedStyle(el.parentElement).display.includes('flex')) {
      setImportantStyle(el.parentElement, 'justify-content', 'center');
      setImportantStyle(el.parentElement, 'align-items', 'center');
    }
  }
}

function hideElementForced(el) {
  if (!el) return;
  setImportantStyle(el, 'display', 'none');
}

function removeDashboardLanguageSwitcher() {
  const byId = document.getElementById('languageSwitcherBtn');
  if (byId) {
    byId.remove();
  }

  const candidates = Array.from(document.querySelectorAll('button, a, div, span'));
  candidates.forEach((el) => {
    if (el.closest('#sharedLibraryHeaderBar')) return;
    if (el.children.length > 0) return;
    const txt = (el.textContent || '').trim().toLowerCase();
    if (txt === 'العربية' || txt === 'english' || txt === 'en' || txt === 'ar') {
      const target = el.closest('button, a') || el;
      target.remove();
    }
  });
}

function getLibrarianLogoSrc() {
  const existingImg = document.querySelector('#sharedLibraryHeaderBar ~ * img, img');
  if (existingImg && existingImg.src) return existingImg.src;
  return '';
}

function renderLibrarianSharedHeader() {
  const ar = isArLang();
  let bar = document.getElementById('sharedLibraryHeaderBar');
  if (!bar) {
    bar = document.createElement('header');
    bar.id = 'sharedLibraryHeaderBar';
  }

  if (document.body.firstElementChild !== bar) {
    document.body.prepend(bar);
  }

  bar.setAttribute('dir', ar ? 'rtl' : 'ltr');
  bar.style.cssText = [
    'background:#102a43',
    'color:#ffffff',
    'border-radius:999px',
    'padding:10px 22px',
    'margin:14px auto 20px auto',
    'max-width:1180px',
    'width:calc(100% - 24px)',
    'display:flex',
    'align-items:center',
    'justify-content:space-between',
    'gap:14px',
    'flex-wrap:wrap',
    'box-sizing:border-box',
    'box-shadow:0 10px 24px rgba(16,42,67,0.22)',
    'position:relative',
    'z-index:50'
  ].join(';');

  const brandTitle = ar ? 'مكتبة النيل' : 'Nile Library';
  const brandSub = ar ? 'لوحة أمين المكتبة' : 'Librarian Portal';
  const homeText = ar ? 'الرئيسية' : 'Home';
  const studentText = ar ? 'الطالب' : 'Student';
  const achievementsText = ar ? 'الإنجازات' : 'Achievements';
  const rulesText = ar ? 'قواعد المكتبة' : 'Library Rules';
  const staffText = ar ? 'طاقم المكتبة' : 'Library Staff';
  const logoSrc = getLibrarianLogoSrc();

  bar.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;flex:1 1 200px;min-width:0;justify-content:flex-start;">
      <div style="width:46px;height:46px;border-radius:14px;background:#ffffff;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;">
        ${logoSrc ? `<img src="${logoSrc}" alt="${brandTitle}" style="width:36px;height:36px;object-fit:contain;">` : `<span style="color:#102a43;font-weight:800;font-size:14px;">NL</span>`}
      </div>
      <div style="text-align:${ar ? 'right' : 'left'};line-height:1.25;">
        <div style="font-weight:800;font-size:16px;">${brandTitle}</div>
        <div style="font-size:12px;color:#cbd5e1;">${brandSub}</div>
      </div>
    </div>

    <nav style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;flex:1 1 auto;">
      <a href="index.html" style="text-decoration:none;background:#243b53;color:#ffffff;padding:8px 18px;border-radius:999px;font-weight:700;font-size:14px;">${homeText}</a>
      <a href="student1.html" style="text-decoration:none;background:#243b53;color:#ffffff;padding:8px 18px;border-radius:999px;font-weight:700;font-size:14px;">${studentText}</a>
      <a href="${ACHIEVEMENTS_PAGE_URL}" style="text-decoration:none;background:#243b53;color:#ffffff;padding:8px 18px;border-radius:999px;font-weight:700;font-size:14px;">${achievementsText}</a>
      <a href="ruels.html" style="text-decoration:none;background:#243b53;color:#ffffff;padding:8px 18px;border-radius:999px;font-weight:700;font-size:14px;">${rulesText}</a>
      <button type="button" id="navLangBtn" style="border:2px solid #ffffff;background:transparent;color:#ffffff;padding:6px 18px;border-radius:999px;font-weight:700;font-size:14px;cursor:pointer;">${ar ? 'English' : 'العربية'}</button>
    </nav>

    <div style="flex:1 1 200px;display:flex;justify-content:flex-end;align-items:center;min-width:0;">
      <span style="color:#ffffff;font-weight:700;font-size:14px;white-space:nowrap;">${staffText}</span>
    </div>
  `;

  bar.querySelector('#navLangBtn').onclick = () => {
    localStorage.setItem(LANG_KEY, ar ? 'en' : 'ar');
  };
}

function getBooks() {
  try {
    const parsed = JSON.parse(localStorage.getItem(BOOKS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveBooks(books) {
  localStorage.setItem(BOOKS_KEY, JSON.stringify(books));
}

function getRequests() {
  try {
    const parsed = JSON.parse(localStorage.getItem(REQUESTS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveRequests(requests) {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
  window.dispatchEvent(new Event('smartLibraryBookingsUpdated'));
}

function getPublishedBooksHeadingAnchor() {
  const candidates = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div, label'));
  return candidates.find((el) => {
    if (
      el.id === 'publishedBooksList' ||
      el.id === 'noPublishedBooksHeading' ||
      el.id === 'bookingRequestsRenderBox' ||
      el.id === 'noBookingRequestsHeading' ||
      el.id === 'bookingHintText'
    ) {
      return false;
    }
    if (el.children.length > 0) return false;
    const txt = (el.textContent || '').trim().toLowerCase();
    return (
      txt === 'published books' ||
      txt.startsWith('published books') ||
      txt === 'الكتب المنشورة' ||
      txt === 'الكتب المنشوره' ||
      txt.startsWith('الكتب المنشورة') ||
      txt.startsWith('الكتب المنشوره')
    );
  }) || null;
}

function getStudentRequestsSectionAnchor() {
  const candidates = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div, section'));
  return candidates.find((el) => {
    if (
      el.id === 'publishedBooksList' ||
      el.id === 'noPublishedBooksHeading' ||
      el.id === 'bookingRequestsRenderBox' ||
      el.id === 'noBookingRequestsHeading' ||
      el.id === 'bookingHintText'
    ) {
      return false;
    }
    const txt = (el.textContent || '').trim().toLowerCase();
    return txt.startsWith('student book requests') || txt.startsWith('طلبات حجز الطلاب');
  }) || null;
}

function placeBooksListBeforeRequests(listEl) {
  if (!listEl) return;
  const div1 = document.querySelector('.div1');
  const pubHeading = getPublishedBooksHeadingAnchor();

  if (pubHeading) {
    fitTextInsideContainer(pubHeading);
    if (div1 && div1.contains(pubHeading) && div1.parentElement) {
      div1.parentElement.insertBefore(pubHeading, div1.nextSibling);
    }
    if (pubHeading.nextElementSibling !== listEl) {
      pubHeading.insertAdjacentElement('afterend', listEl);
    }
    return;
  }

  if (div1 && div1.contains(listEl) && div1.parentElement) {
    div1.parentElement.insertBefore(listEl, div1.nextSibling);
    return;
  }

  const reqSection = getStudentRequestsSectionAnchor();
  if (reqSection && reqSection.parentElement && listEl.parentElement !== reqSection.parentElement) {
    reqSection.parentElement.insertBefore(listEl, reqSection);
  } else if (reqSection && reqSection.parentElement && reqSection.previousElementSibling !== listEl) {
    reqSection.parentElement.insertBefore(listEl, reqSection);
  } else if (div1 && div1.parentElement && listEl.parentElement !== div1.parentElement) {
    div1.insertAdjacentElement('afterend', listEl);
  }
}

function styleBooksContainerFlow(listEl, hasBooks) {
  if (!listEl) return;
  setImportantStyle(listEl, 'position', 'static');
  setImportantStyle(listEl, 'float', 'none');
  setImportantStyle(listEl, 'clear', 'both');
  setImportantStyle(listEl, 'transform', 'none');
  setImportantStyle(listEl, 'width', '100%');
  setImportantStyle(listEl, 'max-width', '1140px');
  setImportantStyle(listEl, 'height', 'auto');
  setImportantStyle(listEl, 'min-height', '0');
  setImportantStyle(listEl, 'overflow', 'visible');
  setImportantStyle(listEl, 'box-sizing', 'border-box');

  if (hasBooks) {
    setImportantStyle(listEl, 'display', 'flex');
    setImportantStyle(listEl, 'flex-wrap', 'wrap');
    setImportantStyle(listEl, 'justify-content', 'center');
    setImportantStyle(listEl, 'align-items', 'stretch');
    setImportantStyle(listEl, 'gap', '14px');
    setImportantStyle(listEl, 'margin', '20px auto 32px auto');
    setImportantStyle(listEl, 'padding', '8px 16px');
  } else {
    setImportantStyle(listEl, 'display', 'block');
    setImportantStyle(listEl, 'margin', '20px auto');
    setImportantStyle(listEl, 'padding', '0');
  }
}

function getPublishedEmptyHeading() {
  let heading = document.getElementById('noPublishedBooksHeading');
  if (!heading) {
    const headings = Array.from(document.querySelectorAll('h4'));
    heading = headings.find((el) => {
      const txt = el.textContent.trim().toLowerCase();
      return txt.includes('no published books') || txt.includes('لا توجد كتب منشورة');
    });
  }
  if (!heading) {
    heading = document.createElement('h4');
    heading.id = 'noPublishedBooksHeading';
    heading.textContent = getTr('noPublishedBooks', 'لا توجد كتب منشورة بعد', 'No published books yet');
    const pubHeading = getPublishedBooksHeadingAnchor();
    const div1 = document.querySelector('.div1');
    if (pubHeading) {
      pubHeading.insertAdjacentElement('afterend', heading);
    } else if (div1) {
      div1.insertAdjacentElement('afterend', heading);
    }
  }
  return heading;
}

function getBookingEmptyHeading() {
  let heading = document.getElementById('noBookingRequestsHeading');
  if (heading) {
    return heading;
  }

  const candidates = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, p, span, div, button, a'));
  heading = candidates.find((el) => {
    if (el.id === 'languageSwitcherBtn' || el.id === 'bookingRequestsRenderBox') return false;
    if (el.children.length > 0) return false;
    const txt = el.textContent.trim().toLowerCase();
    return (
      txt === 'no booking requests yet' ||
      txt === 'لا توجد طلبات حجز حتى الآن' ||
      txt === 'student booking requests' ||
      txt === 'طلبات حجز الطلاب'
    );
  }) || null;

  if (heading) {
    heading.id = 'noBookingRequestsHeading';
  }
  return heading;
}

function getBookingHintElement() {
  let hint = document.getElementById('bookingHintText');
  if (hint) return hint;

  const candidates = Array.from(document.querySelectorAll('p, span, small, div, h5, h6'));
  hint = candidates.find((el) => {
    if (el.children.length > 0) return false;
    const txt = el.textContent.trim().toLowerCase();
    return txt.includes('when a student clicks book') || txt.includes('عندما يضغط طالب على حجز');
  }) || null;

  if (hint) {
    hint.id = 'bookingHintText';
  }
  return hint;
}

function getRequestsRenderBox() {
  let box = document.getElementById('bookingRequestsRenderBox');
  if (box) return box;

  const emptyHeading = getBookingEmptyHeading();
  const hintEl = getBookingHintElement();
  const anchor = hintEl || emptyHeading || document.querySelector('.d');

  box = document.createElement('div');
  box.id = 'bookingRequestsRenderBox';
  box.style.width = '100%';
  box.style.marginTop = '16px';

  if (anchor && anchor.parentElement) {
    anchor.insertAdjacentElement('afterend', box);
  } else {
    document.body.appendChild(box);
  }
  return box;
}

function setBookingEmptyStateVisible(visible, emptyText, hintText) {
  const heading = getBookingEmptyHeading();
  const hint = getBookingHintElement();

  if (heading) {
    if (emptyText) {
      heading.textContent = emptyText;
      heading.dataset.origText = 'No Booking Requests Yet';
    }
    if (visible) {
      applyEmptyPillStyle(heading);
    } else {
      hideElementForced(heading);
    }
  }

  if (hint) {
    if (hintText) {
      hint.textContent = hintText;
      hint.dataset.origText = 'When a student clicks Book on any title, their details will appear here automatically.';
    }
    if (visible) {
      fitTextInsideContainer(hint);
      setImportantStyle(hint, 'display', 'block');
    } else {
      hideElementForced(hint);
    }
  }
}

function normalizePageTextBounds() {
  const headingsAndLabels = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, .div1 h1, .div1 h2, .div1 h3'));
  headingsAndLabels.forEach((el) => {
    if (el.children.length === 0) {
      fitTextInsideContainer(el);
      const txt = (el.textContent || '').trim().toLowerCase();
      if (txt.includes('add or manage book') || txt.includes('إضافة أو إدارة كتاب') || txt.includes('اضافة او ادارة كتاب')) {
        lockHeadingInsidePill(el);
      }
    }
  });
}

function configureFormRequiredFields() {
  if (titleInput) titleInput.required = true;
  if (coverInput) coverInput.required = true;
  if (barcodeInput) barcodeInput.required = true;
  if (bookTypeSelect) bookTypeSelect.required = true;
  if (descInput) descInput.required = false;
}

function validateRequiredBookFields() {
  const ar = isArLang();
  const title = titleInput ? titleInput.value.trim() : '';
  const barcode = barcodeInput ? barcodeInput.value.trim() : '';
  const bookType = bookTypeSelect ? bookTypeSelect.value.trim() : '';
  const hasCover = Boolean(coverInput && coverInput.files && coverInput.files[0]);

  if (!title) {
    if (titleInput) {
      titleInput.setCustomValidity(ar ? 'يرجى كتابة عنوان الكتاب.' : 'Please enter the book title.');
      titleInput.reportValidity();
      titleInput.focus();
    }
    return false;
  }
  if (titleInput) titleInput.setCustomValidity('');

  if (!hasCover) {
    if (coverInput) {
      coverInput.setCustomValidity(ar ? 'يرجى اختيار صورة غلاف الكتاب.' : 'Please choose a book cover image.');
      coverInput.reportValidity();
      coverInput.focus();
    }
    return false;
  }
  if (coverInput) coverInput.setCustomValidity('');

  if (!barcode) {
    if (barcodeInput) {
      barcodeInput.setCustomValidity(ar ? 'يرجى إدخال رقم الباركود.' : 'Please enter the barcode number.');
      barcodeInput.reportValidity();
      barcodeInput.focus();
    }
    return false;
  }
  if (barcodeInput) barcodeInput.setCustomValidity('');

  if (!bookType) {
    if (bookTypeSelect) {
      bookTypeSelect.setCustomValidity(ar ? 'يرجى اختيار نوع الكتاب.' : 'Please select a book type.');
      bookTypeSelect.reportValidity();
      bookTypeSelect.focus();
    }
    return false;
  }
  if (bookTypeSelect) bookTypeSelect.setCustomValidity('');

  return true;
}

const dashboardPairs = [
  ['Student Booking Requests', 'طلبات حجز الكتب'],
  ['Librarian Dashboard', 'لوحة تحكم أمين المكتبة'],
  ['Manage library books and view student booking requests', 'إدارة كتب المكتبة وعرض طلبات حجز الطلاب'],
  ['Click to upload a cover image (PNG, JPG)', 'اضغط لرفع صورة الغلاف (PNG, JPG)'],
  ['Barcode Number', 'رقم الباركود'],
  ['Description (optional)', 'الوصف (اختياري)'],
  ['Save & Publish The Book', 'حفظ ونشر الكتاب'],
  ['Students who clicked Book, with their full details', 'الطلاب الذين ضغطوا على حجز مع كامل بياناتهم']
];

function syncStaticTranslations() {
  const ar = isArLang();
  const leafNodes = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, small, label, div, button'));
  leafNodes.forEach((el) => {
    if (
      el.children.length > 0 ||
      el.id === 'languageSwitcherBtn' ||
      el.id === 'publishedBooksList' ||
      el.id === 'bookingRequestsRenderBox'
    ) {
      return;
    }
    const raw = (el.textContent || '').trim();
    const norm = raw.replace(/\s+/g, ' ').toLowerCase();

    if (
      norm === 'الطلاب الذين ضغطوا على حجز مع كامل بياناتهم' ||
      norm === 'الطلاب الذين ضغطوا علي حجز مع كامل بياناتهم' ||
      norm === 'students who clicked book with their full details'
    ) {
      el.textContent = ar
        ? 'الطلاب الذين ضغطوا على حجز مع كامل بياناتهم'
        : 'Students who clicked Book with their full details';
    } else if (dashboardPairs.some((p) => norm === p[0].toLowerCase() || norm === p[1])) {
      const pair = dashboardPairs.find((p) => norm === p[0].toLowerCase() || norm === p[1]);
      el.textContent = ar ? pair[1] : pair[0];
    } else if (
      norm === 'إضافة أو إدارة كتاب' ||
      norm === 'اضافة او ادارة كتاب' ||
      norm === 'add or manage book'
    ) {
      el.textContent = ar ? 'إضافة أو إدارة كتاب' : 'Add Or Manage Book';
    } else if (
      norm === 'الكتب المنشورة' ||
      norm === 'الكتب المنشوره' ||
      norm === 'published books'
    ) {
      el.textContent = ar ? 'الكتب المنشورة' : 'Published Books';
    } else if (
      norm === 'طلبات حجز الطلاب' ||
      norm === 'student book requests'
    ) {
      el.textContent = ar ? 'طلبات حجز الطلاب' : 'Student Book Requests';
    } else if (
      norm === 'عنوان الكتاب' ||
      norm === 'title of the book'
    ) {
      el.textContent = ar ? 'عنوان الكتاب' : 'Title Of The Book';
    } else if (
      norm === 'نوع الكتاب' ||
      norm === 'book type'
    ) {
      el.textContent = ar ? 'نوع الكتاب' : 'Book Type';
    } else if (
      norm === 'الباركود' ||
      norm === 'barcode'
    ) {
      el.textContent = ar ? 'الباركود' : 'Barcode';
    } else if (
      norm === 'الوصف' ||
      norm === 'description'
    ) {
      el.textContent = ar ? 'الوصف' : 'Description';
    } else if (
      norm === 'نشر الكتاب' ||
      norm === 'publish book'
    ) {
      el.textContent = ar ? 'نشر الكتاب' : 'Publish Book';
    }
  });
}

function renderBooksList() {
  let listEl = document.getElementById('publishedBooksList');
  const emptyBooksHeading = getPublishedEmptyHeading();

  if (!listEl) {
    listEl = document.createElement('div');
    listEl.id = 'publishedBooksList';
    listEl.style.marginTop = '20px';
    listEl.style.textAlign = 'center';
  }

  placeBooksListBeforeRequests(listEl);

  const books = getBooks();
  const ar = isArLang();
  const noBooksText = getTr('noPublishedBooks', 'لا توجد كتب منشورة بعد', 'No published books yet');
  const barcodeLabel = getTr('barcodePrefix', 'الباركود:', 'Barcode:').replace(':', '');
  const typeLabel = ar ? 'النوع:' : 'Type:';
  const deleteLabel = getTr('deleteBtn', 'حذف', 'Delete');

  if (emptyBooksHeading) {
    emptyBooksHeading.textContent = noBooksText;
    if (emptyBooksHeading.previousElementSibling !== listEl && listEl.parentElement) {
      listEl.parentElement.insertBefore(emptyBooksHeading, listEl);
    }
  }

  if (books.length === 0) {
    if (emptyBooksHeading) applyEmptyPillStyle(emptyBooksHeading);
    listEl.innerHTML = '';
    styleBooksContainerFlow(listEl, false);
    return;
  }

  if (emptyBooksHeading) hideElementForced(emptyBooksHeading);
  styleBooksContainerFlow(listEl, true);
  listEl.innerHTML = books.map((b, idx) => `
    <div style="display:inline-flex;align-items:center;gap:14px;background:#102a43;color:#fff;padding:12px 20px;border-radius:16px;margin:0;position:static;flex:0 1 320px;max-width:100%;height:auto;box-sizing:border-box;">
      ${b.cover ? `<img src="${b.cover}" alt="${b.title}" style="width:48px;height:64px;object-fit:cover;border-radius:8px;flex-shrink:0;">` : ''}
      <div style="text-align:${ar ? 'right' : 'left'};min-width:0;flex:1;overflow-wrap:break-word;word-break:break-word;">
        <strong>${b.title}</strong><br>
        <small>${typeLabel} ${getBookTypeLabel(b.bookType, ar)}</small><br>
        <small>${barcodeLabel}: ${b.barcode}</small>
        ${b.description ? `<br><small>${b.description}</small>` : ''}
      </div>
      <button type="button" data-delete-book="${idx}" style="border:none;border-radius:10px;padding:6px 12px;cursor:pointer;background:#e63946;color:#fff;flex-shrink:0;">${deleteLabel}</button>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-delete-book]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const i = Number(btn.getAttribute('data-delete-book'));
      const updated = getBooks().filter((_, index) => index !== i);
      saveBooks(updated);
      renderBooksList();
    });
  });
}

function renderRequests() {
  const requests = getRequests();
  const ar = isArLang();
  const emptyText = getTr('noBookingRequests', 'لا توجد طلبات حجز حتى الآن', 'No Booking Requests Yet');
  const hintText = getTr('bookingHint', 'عندما يضغط طالب على حجز لأي كتاب، ستظهر بياناته هنا تلقائياً.', 'When a student clicks Book on any title, their details will appear here automatically.');
  const doneLabel = getTr('doneBtn', 'تم', 'Done');
  const barcodeLabel = getTr('barcodePrefix', 'الباركود:', 'Barcode:').replace(':', '');
  const studentLabel = ar ? 'الطالب:' : 'Student:';
  const gradeLabel = ar ? 'الصف الدراسي:' : 'Grade / Class:';
  const fromLabel = ar ? 'الشعبة / الفصل:' : 'Section (From):';
  const parentIdLabel = ar ? 'الرقم القومي لولي الأمر:' : 'Parent National Number:';
  const bookLabel = ar ? 'الكتاب:' : 'Book:';
  const typeLabel = ar ? 'النوع:' : 'Type:';
  const studentFallback = ar ? 'طالب' : 'Student';
  const gradeFallback = ar ? 'غير محدد' : 'Not provided';
  const fromFallback = ar ? 'غير محدد' : 'Not provided';
  const parentFallback = ar ? 'غير متوفر' : 'Not provided';
  const renderBox = getRequestsRenderBox();

  if (requests.length === 0) {
    setBookingEmptyStateVisible(true, emptyText, hintText);
    if (renderBox) renderBox.innerHTML = '';
    return;
  }

  setBookingEmptyStateVisible(false, emptyText, hintText);
  if (!renderBox) return;

  setImportantStyle(renderBox, 'display', 'block');
  setImportantStyle(renderBox, 'position', 'static');
  setImportantStyle(renderBox, 'clear', 'both');
  renderBox.innerHTML = requests.map((req, i) => {
    const studentName = req.studentName || studentFallback;
    const studentGrade = req.studentGrade || gradeFallback;
    const studentFrom = req.studentFrom || fromFallback;
    const parentId = req.parentNationalId || parentFallback;
    const bookTitle = req.bookTitle || '';
    const barcodePart = req.barcode ? ` (${barcodeLabel} ${req.barcode})` : '';
    const typePart = req.bookType ? `<br><strong>${typeLabel}</strong> ${getBookTypeLabel(req.bookType, ar)}` : '';
    const photoHtml = req.studentPhoto
      ? `<img src="${req.studentPhoto}" alt="${studentName}" style="width:64px;height:64px;object-fit:cover;border-radius:12px;border:2px solid #ffffff;flex-shrink:0;">`
      : '';

    return `
      <div style="background:#102a43;color:#fff;padding:14px 22px;border-radius:16px;margin:10px auto;max-width:740px;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:14px;min-width:0;flex:1;">
          ${photoHtml}
          <div style="text-align:${ar ? 'right' : 'left'};min-width:0;flex:1;overflow-wrap:break-word;word-break:break-word;">
            <strong>${studentLabel}</strong> ${studentName}<br>
            <strong>${gradeLabel}</strong> ${studentGrade}<br>
            <strong>${fromLabel}</strong> ${studentFrom}<br>
            <strong>${parentIdLabel}</strong> ${parentId}<br>
            <strong>${bookLabel}</strong> ${bookTitle}${barcodePart}${typePart}
          </div>
        </div>
        <button type="button" data-remove-req="${i}" style="border:none;border-radius:10px;padding:8px 14px;cursor:pointer;background:#fff;color:#102a43;font-weight:bold;flex-shrink:0;">${doneLabel}</button>
      </div>
    `;
  }).join('');

  renderBox.querySelectorAll('[data-remove-req]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-remove-req'));
      const updated = getRequests().filter((_, index) => index !== idx);
      saveRequests(updated);
      renderRequests();
    });
  });
}

function refreshDashboardLanguage() {
  if (isSyncingDashboardLang) return;
  isSyncingDashboardLang = true;
  try {
    renderLibrarianSharedHeader();
    removeDashboardLanguageSwitcher();
    populateBookTypeSelect();
    syncStaticTranslations();
    normalizePageTextBounds();
    renderBooksList();
    renderRequests();
  } finally {
    isSyncingDashboardLang = false;
  }
}

const origLocalStorageSetItem = localStorage.setItem.bind(localStorage);
localStorage.setItem = function (key, value) {
  origLocalStorageSetItem(key, value);
  if (key === LANG_KEY) {
    refreshDashboardLanguage();
  } else if (key === BOOKS_KEY) {
    renderBooksList();
  } else if (key === REQUESTS_KEY) {
    renderRequests();
  }
};

const htmlAttrObserver = new MutationObserver(() => {
  if (!isSyncingDashboardLang) {
    refreshDashboardLanguage();
  }
});
htmlAttrObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['dir', 'lang']
});

if (titleInput) {
  titleInput.addEventListener('input', () => titleInput.setCustomValidity(''));
}
if (coverInput) {
  coverInput.addEventListener('change', () => coverInput.setCustomValidity(''));
}
if (barcodeInput) {
  barcodeInput.addEventListener('input', () => barcodeInput.setCustomValidity(''));
}
if (bookTypeSelect) {
  bookTypeSelect.addEventListener('change', () => bookTypeSelect.setCustomValidity(''));
}

if (bookForm) {
  bookForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateRequiredBookFields()) return;

    const title = titleInput ? titleInput.value.trim() : '';
    const barcode = barcodeInput ? barcodeInput.value.trim() : '';
    const description = descInput ? descInput.value.trim() : '';
    const bookType = bookTypeSelect ? bookTypeSelect.value : 'fact';
    const file = coverInput && coverInput.files && coverInput.files[0];

    const finishSave = (coverData) => {
      const books = getBooks();
      books.push({
        id: Date.now(),
        title,
        barcode,
        description,
        bookType,
        cover: coverData || ''
      });
      saveBooks(books);
      bookForm.reset();
      if (bookTypeSelect) bookTypeSelect.value = 'fact';
      renderBooksList();
    };

    if (file) {
      const reader = new FileReader();
      reader.onload = () => finishSave(reader.result);
      reader.readAsDataURL(file);
    } else {
      finishSave('');
    }
  });
}

window.addEventListener('storage', (e) => {
  if (e.key === REQUESTS_KEY) {
    renderRequests();
  } else if (e.key === BOOKS_KEY) {
    renderBooksList();
  } else if (e.key === LANG_KEY) {
    refreshDashboardLanguage();
  }
});

window.addEventListener('smartLibraryBookingsUpdated', () => {
  renderRequests();
});

window.addEventListener('smartLibraryLangChanged', () => {
  refreshDashboardLanguage();
});

document.addEventListener('DOMContentLoaded', () => {
  configureFormRequiredFields();
  refreshDashboardLanguage();
});

configureFormRequiredFields();
refreshDashboardLanguage();
function centerEmblemElement(el) {
  if (!el) return;
  el.style.setProperty('display', 'block', 'important');
  el.style.setProperty('position', 'relative', 'important');
  el.style.setProperty('left', 'auto', 'important');
  el.style.setProperty('right', 'auto', 'important');
  el.style.setProperty('float', 'none', 'important');
  el.style.setProperty('transform', 'none', 'important');
  el.style.setProperty('margin-left', 'auto', 'important');
  el.style.setProperty('margin-right', 'auto', 'important');
  el.style.setProperty('margin-inline-start', 'auto', 'important');
  el.style.setProperty('margin-inline-end', 'auto', 'important');
  el.style.setProperty('text-align', 'center', 'important');
  el.style.setProperty('max-width', '100%', 'important');

  if (el.parentElement && el.parentElement !== document.body) {
    const p = el.parentElement;
    p.style.setProperty('display', 'flex', 'important');
    p.style.setProperty('flex-direction', 'column', 'important');
    p.style.setProperty('align-items', 'center', 'important');
    p.style.setProperty('justify-content', 'center', 'important');
    p.style.setProperty('text-align', 'center', 'important');
  }
}

function centerSchoolEmblem() {
  const candidates = Array.from(document.querySelectorAll('img, svg, figure, .logo, .emblem'));
  candidates.forEach((el) => {
    if (el.closest('#sharedLibraryHeaderBar')) return;
    const alt = (el.getAttribute('alt') || '').toLowerCase();
    const src = (el.getAttribute('src') || '').toLowerCase();
    if (
      alt.includes('nile') ||
      alt.includes('logo') ||
      alt.includes('emblem') ||
      src.includes('logo') ||
      src.includes('nile') ||
      src.includes('neis')
    ) {
      centerEmblemElement(el);
    }
  });
}

document.addEventListener('DOMContentLoaded', centerSchoolEmblem);
centerSchoolEmblem();