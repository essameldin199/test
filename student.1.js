const BOOKS_KEY = 'smartLibraryBooks';
const REQUESTS_KEY = 'smartLibraryBookings';
const PROFILE_KEY = 'smartLibraryStudentProfile';
const LANG_KEY = 'smartLibraryLang';

const FROM_OPTIONS = ['A', 'B', 'C', 'D', 'E', 'F'];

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

function isArLang() {
  if (typeof getCurrentLang === 'function') {
    return getCurrentLang() === 'ar';
  }
  return document.documentElement.dir === 'rtl' || localStorage.getItem(LANG_KEY) === 'ar';
}

function getTr(key, fallbackAr, fallbackEn) {
  if (typeof t === 'function') {
    return t(key);
  }
  return isArLang() ? fallbackAr : fallbackEn;
}

function getBookTypeLabel(typeValue) {
  const ar = isArLang();
  const found = BOOK_TYPES.find((item) => item.value === typeValue);
  if (found) return ar ? found.ar : found.en;
  if (!typeValue) return ar ? 'غير محدد' : 'General';
  return typeValue;
}

function setImportantStyle(el, prop, value) {
  if (el && el.style) {
    el.style.setProperty(prop, value, 'important');
  }
}

function getBooks() {
  try {
    const parsed = JSON.parse(localStorage.getItem(BOOKS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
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

function getStudentProfile() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveStudentProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

function isBookBooked(book, index, requests) {
  const activeRequests = Array.isArray(requests) ? requests : getRequests();
  return activeRequests.some((req) => {
    if (!req) return false;
    if (book && book.id !== undefined && book.id !== null && req.bookId !== undefined && req.bookId !== null) {
      if (String(req.bookId) === String(book.id)) return true;
    }
    if (book && book.barcode && req.barcode && String(req.barcode).trim() === String(book.barcode).trim()) {
      return true;
    }
    if (book && book.title && req.bookTitle && String(req.bookTitle).trim() === String(book.title).trim()) {
      return true;
    }
    if (req.bookIndex !== undefined && Number(req.bookIndex) === Number(index)) {
      return true;
    }
    return false;
  });
}

function getAvailableBooksWithIndices() {
  const books = getBooks();
  const requests = getRequests();
  return books
    .map((book, index) => ({ book, index }))
    .filter(({ book, index }) => !isBookBooked(book, index, requests));
}

function findChooseBookSelect() {
  const byId =
    document.getElementById('chooseBook') ||
    document.getElementById('chooseBookSelect') ||
    document.getElementById('bookSelect') ||
    document.querySelector('select[name*="book" i], select[id*="book" i]');
  if (byId) return byId;

  const labels = Array.from(document.querySelectorAll('label, p, span, div, h4, h5, h6'));
  const targetLabel = labels.find((el) => {
    if (el.children.length > 0) return false;
    const txt = el.textContent.trim().toLowerCase();
    return txt === 'choose book' || txt.includes('choose book') || txt.includes('اختر كتاب') || txt.includes('اختيار كتاب');
  });

  if (targetLabel) {
    if (targetLabel.htmlFor) {
      const linked = document.getElementById(targetLabel.htmlFor);
      if (linked && linked.tagName === 'SELECT') return linked;
    }
    if (targetLabel.nextElementSibling && targetLabel.nextElementSibling.tagName === 'SELECT') {
      return targetLabel.nextElementSibling;
    }
    if (targetLabel.parentElement) {
      const nestedSelect = targetLabel.parentElement.querySelector('select');
      if (nestedSelect) return nestedSelect;
    }
  }

  return null;
}

function populateChooseBookSelect() {
  const selectEl = findChooseBookSelect();
  if (!selectEl) return null;

  const ar = isArLang();
  const available = getAvailableBooksWithIndices();
  const prevValue = selectEl.value;
  const placeholderText = available.length > 0
    ? (ar ? '-- اختر كتابًا --' : '-- Choose a book --')
    : getTr('noBooksAvailable', 'لا توجد كتب متاحة حاليًا.', 'No books available right now.');
  const barcodeLabel = getTr('barcodePrefix', 'الباركود:', 'Barcode:').replace(':', '');

  selectEl.innerHTML = '';

  const defaultOpt = document.createElement('option');
  defaultOpt.value = '';
  defaultOpt.textContent = placeholderText;
  selectEl.appendChild(defaultOpt);

  available.forEach(({ book, index }) => {
    const opt = document.createElement('option');
    const bookVal = book.id !== undefined && book.id !== null && String(book.id).trim() !== ''
      ? String(book.id)
      : String(index);
    opt.value = bookVal;
    opt.dataset.bookIndex = String(index);
    const titlePart = book.title || (ar ? 'كتاب بدون عنوان' : 'Untitled Book');
    const typePart = getBookTypeLabel(book.bookType);
    const codePart = book.barcode ? ` | ${barcodeLabel} ${book.barcode}` : '';
    opt.textContent = `${titlePart} (${typePart})${codePart}`;
    selectEl.appendChild(opt);
  });

  if (prevValue && Array.from(selectEl.options).some((o) => o.value === prevValue)) {
    selectEl.value = prevValue;
  } else {
    selectEl.value = '';
  }

  return selectEl;
}

function styleStudentField(el, isSelect) {
  if (!el) return;
  const sampleInput = document.querySelector('input[type="text"], input:not([type="file"]):not([type="submit"]):not([type="button"])');
  const cs = sampleInput ? getComputedStyle(sampleInput) : null;

  setImportantStyle(el, 'display', 'block');
  setImportantStyle(el, 'width', '100%');
  setImportantStyle(el, 'max-width', '100%');
  setImportantStyle(el, 'box-sizing', 'border-box');
  setImportantStyle(el, 'height', '42px');
  setImportantStyle(el, 'padding', '0 16px');
  setImportantStyle(el, 'margin', '0');
  setImportantStyle(el, 'border-radius', '999px');
  setImportantStyle(el, 'border', 'none');
  setImportantStyle(el, 'background-color', '#ffffff');
  setImportantStyle(el, 'color', '#102a43');
  setImportantStyle(el, 'font-weight', '700');
  setImportantStyle(el, 'outline', 'none');
  if (isSelect) {
    setImportantStyle(el, 'cursor', 'pointer');
  }
  if (cs && cs.fontFamily) setImportantStyle(el, 'font-family', cs.fontFamily);
  if (cs && cs.fontSize) setImportantStyle(el, 'font-size', cs.fontSize);
}

function styleStudentPhotoField(el) {
  if (!el) return;
  setImportantStyle(el, 'display', 'block');
  setImportantStyle(el, 'width', '100%');
  setImportantStyle(el, 'max-width', '100%');
  setImportantStyle(el, 'box-sizing', 'border-box');
  setImportantStyle(el, 'padding', '8px 14px');
  setImportantStyle(el, 'margin', '0');
  setImportantStyle(el, 'border-radius', '999px');
  setImportantStyle(el, 'border', 'none');
  setImportantStyle(el, 'background-color', '#ffffff');
  setImportantStyle(el, 'color', '#102a43');
  setImportantStyle(el, 'font-weight', '700');
  setImportantStyle(el, 'cursor', 'pointer');
}

function readPhotoFileAsDataUrl(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

function findStudentNameInput() {
  return (
    document.getElementById('studentName') ||
    document.querySelector('input[name*="student" i], input[placeholder*="name" i], input[placeholder*="الاسم" i]')
  );
}

function findParentIdInput() {
  return (
    document.getElementById('parentNationalId') ||
    document.querySelector('input[name*="parent" i], input[name*="national" i], input[placeholder*="parent" i], input[placeholder*="الرقم القومي" i]')
  );
}

function updateStudentBadgeLive(profile) {
  const ar = isArLang();
  const displayName = profile.studentName || (ar ? 'طالب زائر' : 'Student Guest');
  const displayParent = profile.parentNationalId || '--';
  const gradeText = profile.studentGrade ? `${ar ? 'الصف' : 'Grade'}: ${profile.studentGrade}` : '';
  const fromText = profile.studentFrom ? `${ar ? 'الشعبة' : 'Section'}: ${profile.studentFrom}` : '';
  const metaLine = [gradeText, fromText].filter(Boolean).join(' | ');

  const nameTargets = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div, strong, b')).filter((el) => {
    if (el.children.length > 0) return false;
    const txt = (el.textContent || '').trim().toLowerCase();
    return txt === 'student guest' || txt === 'طالب زائر' || el.dataset.liveStudentName === 'true';
  });

  nameTargets.forEach((el) => {
    el.dataset.liveStudentName = 'true';
    el.textContent = displayName;
  });

  const parentTargets = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div, small')).filter((el) => {
    if (el.children.length > 0) return false;
    const txt = (el.textContent || '').trim().toLowerCase();
    return txt.startsWith('parent id') || txt.startsWith('الرقم القومي') || el.dataset.liveParentId === 'true';
  });

  parentTargets.forEach((el) => {
    el.dataset.liveParentId = 'true';
    el.textContent = ar ? `الرقم القومي: ${displayParent}` : `Parent ID: ${displayParent}`;
  });

  const avatarTargets = Array.from(document.querySelectorAll('img')).filter((img) => {
    if (img.id === 'studentPhotoPreview') return false;
    const alt = (img.alt || '').toLowerCase();
    const cls = (img.className || '').toLowerCase();
    return alt.includes('student') || alt.includes('avatar') || alt.includes('profile') || cls.includes('avatar') || cls.includes('student') || img.dataset.liveStudentAvatar === 'true';
  });

  if (profile.studentPhoto) {
    avatarTargets.forEach((img) => {
      img.dataset.liveStudentAvatar = 'true';
      img.src = profile.studentPhoto;
      setImportantStyle(img, 'display', 'block');
      setImportantStyle(img, 'object-fit', 'cover');
    });
  }

  let liveMetaEl = document.getElementById('studentLiveClassBadge');
  const box = document.getElementById('studentGradeFromBox');
  if (metaLine && box) {
    if (!liveMetaEl) {
      liveMetaEl = document.createElement('div');
      liveMetaEl.id = 'studentLiveClassBadge';
      liveMetaEl.style.marginTop = '6px';
      liveMetaEl.style.fontWeight = '700';
      liveMetaEl.style.color = '#ffffff';
      box.appendChild(liveMetaEl);
    }
    liveMetaEl.textContent = metaLine;
    setImportantStyle(liveMetaEl, 'display', 'block');
  } else if (liveMetaEl) {
    hideElementInline(liveMetaEl);
  }
}

function syncFormValuesToProfile() {
  const current = getStudentProfile();
  const nameEl = findStudentNameInput();
  const parentEl = findParentIdInput();
  const gradeInput = document.getElementById('studentGradeInput');
  const fromSelect = document.getElementById('studentFromSelect');

  const updated = {
    ...current,
    studentName: nameEl ? nameEl.value.trim() : (current.studentName || ''),
    parentNationalId: parentEl ? parentEl.value.trim() : (current.parentNationalId || ''),
    studentGrade: gradeInput ? gradeInput.value.trim() : (current.studentGrade || ''),
    studentFrom: fromSelect ? fromSelect.value : (current.studentFrom || 'A')
  };

  saveStudentProfile(updated);
  updateStudentBadgeLive(updated);
  return updated;
}

// digits only (Arabic digits are converted), 14 at most
function cleanNationalId(el) {
  el.value = el.value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
    .replace(/[^0-9]/g, '')
    .slice(0, 14);
  el.setCustomValidity('');
}

function bindLiveFormListeners() {
  const nameEl = findStudentNameInput();
  const parentEl = findParentIdInput();

  if (nameEl && nameEl.dataset.liveBound !== 'true') {
    nameEl.dataset.liveBound = 'true';
    const existing = getStudentProfile();
    if (!nameEl.value && existing.studentName) {
      nameEl.value = existing.studentName;
    }
    nameEl.addEventListener('input', syncFormValuesToProfile);
    nameEl.addEventListener('change', syncFormValuesToProfile);
  }

  if (parentEl && parentEl.dataset.liveBound !== 'true') {
    parentEl.dataset.liveBound = 'true';
    parentEl.addEventListener('input', () => cleanNationalId(parentEl));
    parentEl.addEventListener('invalid', () => {
      if (parentEl.value.length !== 14) {
        parentEl.setCustomValidity(isArLang() ? 'الرقم القومي يجب أن يكون 14 رقمًا' : 'National number must be 14 digits');
      }
    });
    const existing = getStudentProfile();
    if (!parentEl.value && existing.parentNationalId) {
      parentEl.value = existing.parentNationalId;
      cleanNationalId(parentEl);
    }
    parentEl.addEventListener('input', syncFormValuesToProfile);
    parentEl.addEventListener('change', syncFormValuesToProfile);
  }
}

function ensureStudentGradeAndFromInputs() {
  const ar = isArLang();
  const profile = getStudentProfile();

  let container = document.getElementById('studentGradeFromBox');
  if (!container) {
    container = document.createElement('div');
    container.id = 'studentGradeFromBox';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '16px';

    const nameInput = findStudentNameInput();

    if (nameInput && nameInput.parentElement) {
      nameInput.parentElement.insertAdjacentElement('afterend', container);
    } else {
      const form = document.querySelector('form');
      if (form) {
        const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
        if (submitBtn) {
          submitBtn.insertAdjacentElement('beforebegin', container);
        } else {
          form.appendChild(container);
        }
      } else {
        document.body.appendChild(container);
      }
    }
  }

  let gradeInput = document.getElementById('studentGradeInput');
  if (!gradeInput) {
    gradeInput = document.createElement('input');
    gradeInput.type = 'text';
    gradeInput.id = 'studentGradeInput';
    gradeInput.name = 'studentGrade';
    gradeInput.value = profile.studentGrade || '';
    styleStudentField(gradeInput, false);
    container.appendChild(gradeInput);

    gradeInput.addEventListener('input', syncFormValuesToProfile);
    gradeInput.addEventListener('change', syncFormValuesToProfile);
  }
  gradeInput.placeholder = ar ? 'الصف الدراسي' : 'Grade';

  let fromSelect = document.getElementById('studentFromSelect');
  const prevFrom = fromSelect ? fromSelect.value : (profile.studentFrom || 'A');

  if (!fromSelect) {
    fromSelect = document.createElement('select');
    fromSelect.id = 'studentFromSelect';
    fromSelect.name = 'studentFrom';
    styleStudentField(fromSelect, true);
    container.appendChild(fromSelect);

    fromSelect.addEventListener('change', syncFormValuesToProfile);
  }

  fromSelect.innerHTML = FROM_OPTIONS.map((opt) => (
    `<option value="${opt}">${opt}</option>`
  )).join('');

  if (FROM_OPTIONS.includes(prevFrom)) {
    fromSelect.value = prevFrom;
  } else {
    fromSelect.value = 'A';
  }

  let photoLabel = document.getElementById('studentPhotoLabel');
  if (!photoLabel) {
    photoLabel = document.createElement('label');
    photoLabel.id = 'studentPhotoLabel';
    photoLabel.htmlFor = 'studentPhotoInput';
    photoLabel.style.display = 'block';
    photoLabel.style.marginTop = '8px';
    photoLabel.style.fontWeight = '700';
    photoLabel.style.color = '#ffffff';
    container.appendChild(photoLabel);
  }
  photoLabel.textContent = ar ? 'صورة الطالب' : 'Student Photo';

  let photoInput = document.getElementById('studentPhotoInput');
  if (!photoInput) {
    photoInput = document.createElement('input');
    photoInput.type = 'file';
    photoInput.id = 'studentPhotoInput';
    photoInput.name = 'studentPhoto';
    photoInput.accept = 'image/*';
    styleStudentPhotoField(photoInput);
    container.appendChild(photoInput);

    photoInput.addEventListener('change', async () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      const dataUrl = await readPhotoFileAsDataUrl(file);
      const current = getStudentProfile();
      current.studentPhoto = dataUrl;
      saveStudentProfile(current);
      renderStudentPhotoPreview();
      updateStudentBadgeLive(current);
    });
  }

  let previewImg = document.getElementById('studentPhotoPreview');
  if (!previewImg) {
    previewImg = document.createElement('img');
    previewImg.id = 'studentPhotoPreview';
    previewImg.style.width = '64px';
    previewImg.style.height = '64px';
    previewImg.style.objectFit = 'cover';
    previewImg.style.borderRadius = '50%';
    previewImg.style.border = '2px solid #102a43';
    previewImg.style.margin = '6px auto 0';
    container.appendChild(previewImg);
  }

  bindLiveFormListeners();
  renderStudentPhotoPreview();
  updateStudentBadgeLive(profile);

  return { gradeInput, fromSelect, photoInput };
}

function renderStudentPhotoPreview() {
  const previewImg = document.getElementById('studentPhotoPreview');
  if (!previewImg) return;
  const profile = getStudentProfile();
  const src = profile.studentPhoto || '';
  if (src) {
    previewImg.src = src;
    setImportantStyle(previewImg, 'display', 'block');
  } else {
    hideElementInline(previewImg);
  }
}

function hideElementInline(el) {
  if (!el) return;
  el.style.setProperty('display', 'none', 'important');
}

async function getStudentFieldValues() {
  const { gradeInput, fromSelect, photoInput } = ensureStudentGradeAndFromInputs();
  const profile = getStudentProfile();

  const nameEl = findStudentNameInput();
  const parentEl = findParentIdInput();

  const file = photoInput && photoInput.files && photoInput.files[0];
  const uploadedPhoto = file ? await readPhotoFileAsDataUrl(file) : '';

  const studentName = (nameEl && nameEl.value.trim()) || profile.studentName || '';
  const parentNationalId = (parentEl && parentEl.value.trim()) || profile.parentNationalId || '';
  const studentGrade = (gradeInput && gradeInput.value.trim()) || profile.studentGrade || '';
  const studentFrom = (fromSelect && fromSelect.value) || profile.studentFrom || 'A';
  const studentPhoto = uploadedPhoto || profile.studentPhoto || '';

  const nextProfile = {
    ...profile,
    studentName,
    parentNationalId,
    studentGrade,
    studentFrom,
    studentPhoto
  };

  saveStudentProfile(nextProfile);
  renderStudentPhotoPreview();
  updateStudentBadgeLive(nextProfile);

  return { studentName, parentNationalId, studentGrade, studentFrom, studentPhoto };
}

function getAvailableBooksHeading() {
  const candidates = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div, label'));
  return candidates.find((el) => {
    if (el.id === 'studentBooksList' || el.id === 'studentGradeFromBox') return false;
    if (el.children.length > 0) return false;
    const txt = el.textContent.trim().toLowerCase();
    return (
      txt === 'available books' ||
      txt === 'available book' ||
      txt.includes('available books') ||
      txt === 'الكتب المتاحة' ||
      txt === 'الكتب المتاحه' ||
      txt.includes('الكتب المتاحة') ||
      txt.includes('الكتب المتاحه')
    );
  }) || null;
}

function placeUnderAvailableBooks(listEl) {
  if (!listEl) return;
  const heading = getAvailableBooksHeading();
  if (heading) {
    const targetParent =
      (heading.parentElement && heading.parentElement.tagName === 'SECTION') ||
      (heading.parentElement && (heading.parentElement.className || '').toLowerCase().includes('book'))
        ? heading.parentElement
        : heading.parentElement;

    if (heading.nextElementSibling !== listEl) {
      heading.insertAdjacentElement('afterend', listEl);
    } else if (targetParent && listEl.parentElement !== targetParent) {
      targetParent.appendChild(listEl);
    }
    return;
  }

  const box = document.getElementById('studentGradeFromBox');
  if (box && box.parentElement && listEl.parentElement !== box.parentElement) {
    box.insertAdjacentElement('afterend', listEl);
  } else if (!listEl.parentElement) {
    document.body.appendChild(listEl);
  }
}

async function bookBookByIndex(index) {
  const books = getBooks();
  const book = books[index];
  if (!book) return;

  const requests = getRequests();
  if (isBookBooked(book, index, requests)) return;

  // the "Book" button on a card skips the form, so check the number here too
  const idInput = findParentIdInput();
  if (idInput && !idInput.reportValidity()) return;

  const studentData = await getStudentFieldValues();

  requests.push({
    id: Date.now(),
    bookId: book.id !== undefined && book.id !== null ? book.id : index,
    bookIndex: index,
    bookTitle: book.title || '',
    barcode: book.barcode || '',
    bookType: book.bookType || 'fact',
    studentName: studentData.studentName,
    parentNationalId: studentData.parentNationalId,
    studentGrade: studentData.studentGrade,
    studentFrom: studentData.studentFrom,
    studentPhoto: studentData.studentPhoto,
    createdAt: new Date().toISOString()
  });

  saveRequests(requests);
  renderStudentBooks();
}

window.bookBookByIndex = bookBookByIndex;

function bindStudentBookingForm() {
  const selectEl = findChooseBookSelect();
  const form = (selectEl && selectEl.closest('form')) || document.querySelector('form');
  if (!form || form.dataset.studentBookingBound === 'true') return;
  form.dataset.studentBookingBound = 'true';

  form.addEventListener('submit', async (e) => {
    const activeSelect = findChooseBookSelect();
    if (!activeSelect) return;

    const chosenVal = activeSelect.value;
    if (!chosenVal) {
      e.preventDefault();
      return;
    }

    e.preventDefault();
    const selectedOption = activeSelect.options[activeSelect.selectedIndex];
    const books = getBooks();
    const idx = selectedOption && selectedOption.dataset.bookIndex !== undefined
      ? Number(selectedOption.dataset.bookIndex)
      : books.findIndex((b, i) => String(b.id !== undefined && b.id !== null ? b.id : i) === String(chosenVal));

    if (idx >= 0 && books[idx]) {
      await bookBookByIndex(idx);
      activeSelect.value = '';
    }
  });
}

function groupAvailableBooksByType(availableBooks) {
  const groupsMap = new Map();

  BOOK_TYPES.forEach((t) => {
    groupsMap.set(t.value, {
      typeKey: t.value,
      label: getBookTypeLabel(t.value),
      items: []
    });
  });

  availableBooks.forEach(({ book, index }) => {
    const rawType = (book && book.bookType) ? String(book.bookType).trim() : 'other';
    const key = rawType || 'other';
    if (!groupsMap.has(key)) {
      groupsMap.set(key, {
        typeKey: key,
        label: getBookTypeLabel(key),
        items: []
      });
    }
    groupsMap.get(key).items.push({ book, index });
  });

  return Array.from(groupsMap.values()).filter((g) => g.items.length > 0);
}

function renderStudentBooks() {
  ensureStudentGradeAndFromInputs();
  populateChooseBookSelect();
  bindStudentBookingForm();

  let listEl = document.getElementById('studentBooksList');
  if (!listEl) {
    listEl = document.createElement('div');
    listEl.id = 'studentBooksList';
  }

  placeUnderAvailableBooks(listEl);

  listEl.style.display = 'flex';
  listEl.style.flexDirection = 'row';
  listEl.style.flexWrap = 'wrap';
  listEl.style.justifyContent = 'center';
  listEl.style.alignItems = 'flex-start';
  listEl.style.gap = '24px';
  listEl.style.marginTop = '16px';
  listEl.style.width = '100%';
  listEl.style.maxWidth = '1240px';
  listEl.style.marginLeft = 'auto';
  listEl.style.marginRight = 'auto';
  listEl.style.boxSizing = 'border-box';

  const availableBooks = getAvailableBooksWithIndices();
  const ar = isArLang();
  const barcodeLabel = getTr('barcodePrefix', 'الباركود:', 'Barcode:').replace(':', '');
  const typeLabel = ar ? 'النوع:' : 'Type:';
  const bookBtnLabel = getTr('bookBtn', 'حجز', 'Book');
  const emptyMsg = getTr('noBooksAvailable', 'لا توجد كتب متاحة حاليًا.', 'No books available right now.');

  if (availableBooks.length === 0) {
    listEl.innerHTML = `<div style="background:#102a43;color:#fff;padding:12px 24px;border-radius:999px;font-weight:700;text-align:center;">${emptyMsg}</div>`;
    return;
  }

  const sections = groupAvailableBooksByType(availableBooks);

  listEl.innerHTML = sections.map((sec) => `
    <div data-book-type-section="${sec.typeKey}" style="flex:0 1 340px;width:340px;max-width:100%;display:flex;flex-direction:column;align-items:center;gap:14px;box-sizing:border-box;">
      <div style="width:100%;padding:10px 18px;background:#102a43;color:#ffffff;border-radius:999px;font-weight:700;text-align:center;box-sizing:border-box;">${sec.label}</div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px;width:100%;">
        ${sec.items.map(({ book: b, index: idx }) => `
          <div style="background:#102a43;color:#fff;padding:14px 20px;border-radius:16px;width:100%;display:flex;flex-direction:column;justify-content:space-between;gap:10px;box-sizing:border-box;">
            <div style="display:flex;gap:12px;align-items:center;">
              ${b.cover ? `<img src="${b.cover}" style="width:48px;height:64px;object-fit:cover;border-radius:8px;flex-shrink:0;">` : ''}
              <div style="text-align:${ar ? 'right' : 'left'};min-width:0;flex:1;">
                <strong>${b.title}</strong><br>
                <small>${typeLabel} ${getBookTypeLabel(b.bookType)}</small><br>
                <small>${barcodeLabel}: ${b.barcode}</small>
                ${b.description ? `<br><small>${b.description}</small>` : ''}
              </div>
            </div>
            <button type="button" data-book-index="${idx}" style="border:none;border-radius:10px;padding:8px 14px;cursor:pointer;background:#ffffff;color:#102a43;font-weight:700;">${bookBtnLabel}</button>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  listEl.querySelectorAll('[data-book-index]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.getAttribute('data-book-index'));
      await bookBookByIndex(idx);
    });
  });
}

window.addEventListener('storage', (e) => {
  if (e.key === BOOKS_KEY || e.key === REQUESTS_KEY || e.key === LANG_KEY) {
    renderStudentBooks();
  } else if (e.key === PROFILE_KEY) {
    updateStudentBadgeLive(getStudentProfile());
  }
});

window.addEventListener('smartLibraryBookingsUpdated', () => {
  renderStudentBooks();
});

document.addEventListener('DOMContentLoaded', () => {
  ensureStudentGradeAndFromInputs();
  renderStudentBooks();
});

ensureStudentGradeAndFromInputs();
renderStudentBooks();
const ACHIEVEMENTS_PAGE_URL = 'achivements.html';

function isStudentArLang() {
  if (typeof getCurrentLang === 'function') {
    return getCurrentLang() === 'ar';
  }
  return document.documentElement.dir === 'rtl' || localStorage.getItem('smartLibraryLang') === 'ar';
}

function findStudentHeaderNavAnchor() {
  const buttons = Array.from(document.querySelectorAll('a, button'));
  return buttons.find((el) => {
    const txt = (el.textContent || '').trim().toLowerCase();
    return txt === 'librarian' || txt === 'أمين المكتبة' || txt === 'امين المكتبه';
  }) || null;
}

function wireExistingAchievementsElements() {
  const targets = Array.from(document.querySelectorAll('a, button'));
  targets.forEach((el) => {
    const txt = (el.textContent || '').trim().toLowerCase();
    const isAchText = txt === 'achievements' || txt === 'الإنجازات' || txt === 'الانجازات';
    const isAchHref = el.tagName === 'A' && (el.getAttribute('href') || '').toLowerCase().includes('achiv');
    if (el.id === 'studentAchievementsLink' || isAchText || isAchHref) {
      if (el.tagName === 'A') {
        el.setAttribute('href', ACHIEVEMENTS_PAGE_URL);
      } else {
        el.onclick = (e) => {
          e.preventDefault();
          window.location.href = ACHIEVEMENTS_PAGE_URL;
        };
      }
    }
  });
}

function ensureAchievementsNavLink() {
  wireExistingAchievementsElements();
  const anchor = findStudentHeaderNavAnchor();
  if (!anchor) return;

  let link = document.getElementById('studentAchievementsLink');
  const ar = isStudentArLang();
  const label = ar ? 'الإنجازات' : 'Achievements';

  if (!link) {
    link = document.createElement('a');
    link.id = 'studentAchievementsLink';
    link.href = ACHIEVEMENTS_PAGE_URL;
    link.style.cssText = [
      'text-decoration:none',
      'background:#243b53',
      'color:#ffffff',
      'padding:8px 18px',
      'border-radius:999px',
      'font-weight:700',
      'font-size:14px',
      'display:inline-flex',
      'align-items:center',
      'justify-content:center'
    ].join(';');
    anchor.insertAdjacentElement('afterend', link);
  }

  link.href = ACHIEVEMENTS_PAGE_URL;
  link.textContent = label;
}

document.addEventListener('DOMContentLoaded', ensureAchievementsNavLink);

window.addEventListener('storage', (e) => {
  if (e.key === 'smartLibraryLang') {
    ensureAchievementsNavLink();
  }
});

window.addEventListener('smartLibraryLangChanged', ensureAchievementsNavLink);

const studentLangSwitcherBtn = document.getElementById('languageSwitcherBtn');
if (studentLangSwitcherBtn) {
  studentLangSwitcherBtn.addEventListener('click', () => {
    setTimeout(ensureAchievementsNavLink, 0);
  });
}

ensureAchievementsNavLink();
const STUDENT_LANG_KEY = 'smartLibraryLang';

function ensureStudentNavLinks() {
  const nav = document.getElementById('libNav');
  if (!nav) return;

  if (!document.getElementById('navLibrarian')) {
    const librarianLink = document.createElement('a');
    librarianLink.href = 'auth.html';
    librarianLink.id = 'navLibrarian';
    nav.appendChild(librarianLink);
  }

  if (!document.getElementById('navRules')) {
    const rulesLink = document.createElement('a');
    rulesLink.href = 'ruels.html';
    rulesLink.id = 'navRules';
    nav.appendChild(rulesLink);
  }
}

function updateStudentExtraNavLabels() {
  ensureStudentNavLinks();
  const saved = localStorage.getItem(STUDENT_LANG_KEY);
  const isAr = saved === 'ar' || (!saved && document.documentElement.dir === 'rtl');

  const librarianEl = document.getElementById('navLibrarian');
  const rulesEl = document.getElementById('navRules');

  if (librarianEl) {
    librarianEl.textContent = isAr ? 'أمين المكتبة' : 'Librarian';
  }
  if (rulesEl) {
    rulesEl.textContent = isAr ? 'قواعد المكتبة' : 'Library Rules';
  }
}

updateStudentExtraNavLabels();

window.addEventListener('storage', (e) => {
  if (e.key === STUDENT_LANG_KEY) {
    updateStudentExtraNavLabels();
  }
});

document.addEventListener('click', (e) => {
  if (e.target && e.target.closest('button, [data-lang]')) {
    setTimeout(updateStudentExtraNavLabels, 0);
  }
});