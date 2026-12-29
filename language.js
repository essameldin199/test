const I18N_LANG_KEY = 'smartLibraryLang';

const LIBRARY_TRANSLATIONS = {
  en: {
    langToggle: 'العربية',
    smartLibrary: 'Nile Library',
    mySchoolLibrary: 'My School Library',
    studentPortal: 'Student Portal',
    home: 'Home',
    student: 'Student',
    librarian: 'Librarian',
    libraryCheck: 'Library Check',
    unlockDashboard: 'Unlock Dashboard',
    wrongPassword: 'Wrong password',
    librarianDashboard: 'Librarian Dashboard',
    dashboardSubtitle: 'Manage library books and view student booking requests',
    addOrManageBook: 'Add Or Manage Book',
    publishedBooks: 'Published Books',
    bookTitleLabel: 'Title Of The Book',
    coverImageLabel: 'Click to upload a cover image (PNG, JPG)',
    barcodeLabel: 'Barcode Number',
    descriptionLabel: 'Description (optional)',
    savePublishBook: 'Save & Publish The Book',
    noPublishedBooks: 'No published books yet',
    studentBookRequests: 'Student Book Requests',
    studentBookRequestsDesc: 'Students who clicked Book along with their full details',
    studentBookingRequests: 'Student Booking Requests',
    noBookingRequests: 'No Booking Requests Yet',
    bookingHint: 'When a student clicks Book on any title, their details will appear here automatically.',
    browseAndBook: 'Browse & Book Library Books',
    browseAndBookDesc: "Enter your name and your parent's national number to request a book directly to the librarian dashboard.",
    studentBookingDetails: 'Student Booking Details',
    studentFullName: 'Student Full Name',
    parentNationalNumber: 'Parent National Number',
    chooseBook: 'Choose Book',
    confirmBookRequest: 'Confirm Book Request',
    availableBooks: 'Available Books',
    noBooksAvailable: 'No books available right now.',
    barcodePrefix: 'Barcode:',
    bookBtn: 'Book',
    bookThisBook: 'Book This Book',
    deleteBtn: 'Delete',
    doneBtn: 'Done',
    studentPrefix: 'Student:',
    parentIdPrefix: 'Parent National Number:',
    bookPrefix: 'Book:',
    enterNameFirst: 'Please enter your name first.',
    enterParentIdFirst: 'Please enter parent national number.',
    bookedSuccess: 'Booked',
    achievements: 'Achievements',
    libraryRules: 'Library Rules',
    libraryFriends: 'Library Friends',
    friendsDesc: 'Meet the Library Friends and send a request to join',
    enterFullName: 'Enter your full name',
    enterParentNumber: 'Enter parent national number'
  },
  ar: {
    langToggle: 'English',
    smartLibrary: 'مكتبة النيل',
    mySchoolLibrary: 'مكتبتي المدرسية',
    studentPortal: 'بوابة الطالب',
    home: 'الرئيسية',
    student: 'الطالب',
    librarian: 'أمين المكتبة',
    libraryCheck: 'التحقق من المكتبة',
    unlockDashboard: 'فتح لوحة التحكم',
    wrongPassword: 'كلمة المرور غير صحيحة',
    librarianDashboard: 'لوحة تحكم أمين المكتبة',
    dashboardSubtitle: 'إدارة كتب المكتبة وعرض طلبات حجز الطلاب',
    addOrManageBook: 'إضافة أو إدارة كتاب',
    publishedBooks: 'الكتب المنشورة',
    bookTitleLabel: 'عنوان الكتاب',
    coverImageLabel: 'اضغط لرفع صورة الغلاف (PNG, JPG)',
    barcodeLabel: 'رقم الباركود',
    descriptionLabel: 'الوصف (اختياري)',
    savePublishBook: 'حفظ ونشر الكتاب',
    noPublishedBooks: 'لا توجد كتب منشورة بعد',
    studentBookRequests: 'طلبات حجز الكتب للطلاب',
    studentBookRequestsDesc: 'الطلاب الذين ضغطوا على حجز مع كامل بياناتهم',
    studentBookingRequests: 'طلبات حجز الطلاب',
    noBookingRequests: 'لا توجد طلبات حجز حتى الآن',
    bookingHint: 'عندما يضغط طالب على حجز لأي كتاب، ستظهر بياناته هنا تلقائياً.',
    browseAndBook: 'تصفح واحجز كتب المكتبة',
    browseAndBookDesc: 'أدخل اسمك والرقم القومي لولي الأمر لحجز كتاب وإرسال الطلب مباشرة إلى لوحة التحكم.',
    studentBookingDetails: 'بيانات حجز الطالب',
    studentFullName: 'اسم الطالب الكامل',
    parentNationalNumber: 'الرقم القومي لولي الأمر',
    chooseBook: 'اختر الكتاب',
    confirmBookRequest: 'تأكيد طلب الحجز',
    availableBooks: 'الكتب المتاحة',
    noBooksAvailable: 'لا توجد كتب متاحة حالياً.',
    barcodePrefix: 'الباركود:',
    bookBtn: 'حجز',
    bookThisBook: 'احجز هذا الكتاب',
    deleteBtn: 'حذف',
    doneBtn: 'تم',
    studentPrefix: 'الطالب:',
    parentIdPrefix: 'الرقم القومي لولي الأمر:',
    bookPrefix: 'الكتاب:',
    enterNameFirst: 'من فضلك أدخل اسمك أولاً.',
    enterParentIdFirst: 'من فضلك أدخل الرقم القومي لولي الأمر.',
    bookedSuccess: 'تم الحجز',
    achievements: 'الإنجازات',
    libraryRules: 'قواعد المكتبة',
    libraryFriends: 'أصدقاء المكتبة',
    friendsDesc: 'تعرّف على أصدقاء المكتبة وأرسل طلب انضمام',
    enterFullName: 'أدخل اسمك الكامل',
    enterParentNumber: 'أدخل الرقم القومي لولي الأمر'
  }
};

function getCurrentLang() {
  return localStorage.getItem(I18N_LANG_KEY) === 'ar' ? 'ar' : 'en';
}

function t(key) {
  const lang = getCurrentLang();
  return (LIBRARY_TRANSLATIONS[lang] && LIBRARY_TRANSLATIONS[lang][key]) || LIBRARY_TRANSLATIONS.en[key] || key;
}

function lockLogoCentered() {
  // pages with a top bar lay out their own images
  if (document.querySelector('.top-nav')) return;
  document.querySelectorAll('img').forEach((img) => {
    if (img.id === 'languageSwitcherBtn') return;
    img.style.display = 'block';
    img.style.marginLeft = 'auto';
    img.style.marginRight = 'auto';
  });
}

function applyLanguageDirection(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
  lockLogoCentered();
}

function normalizeLookupText(str) {
  return str
    .replace(/\s+/g, ' ')
    .replace(/\u2019/g, "'")
    .replace(/^[.\s]+|[.\s]+$/g, '')
    .trim()
    .toLowerCase();
}

function translateStaticPage() {
  const lang = getCurrentLang();
  applyLanguageDirection(lang);

  const exactMap = {
    'nile library': t('smartLibrary'),
    'smart library': t('smartLibrary'),
    'my school library': t('mySchoolLibrary'),
    'student portal': t('studentPortal'),
    'home': t('home'),
    'student': t('student'),
    'librarian': t('librarian'),
    'libririan': t('librarian'),
    'library check': t('libraryCheck'),
    'unlock dashboard': t('unlockDashboard'),
    'librarian dashboard': t('librarianDashboard'),
    'manage library books and view student booking requests': t('dashboardSubtitle'),
    'add or manage book': t('addOrManageBook'),
    'published books': t('publishedBooks'),
    'title of the book': t('bookTitleLabel'),
    'click to upload a cover image (png, jpg)': t('coverImageLabel'),
    'barcode number': t('barcodeLabel'),
    'description (optional)': t('descriptionLabel'),
    'save & publish the book': t('savePublishBook'),
    'no published books yet': t('noPublishedBooks'),
    'student book requests': t('studentBookRequests'),
    'student book requests students who clicked book along with their full details': t('studentBookRequestsDesc'),
    'student booking requests': t('studentBookingRequests'),
    'no booking requests yet': t('noBookingRequests'),
    'when a student clicks book on any title, their details will appear here automatically': t('bookingHint'),
    'browse & book library books': t('browseAndBook'),
    "enter your name and your parent's national number to request a book directly to the librarian dashboard": t('browseAndBookDesc'),
    'student booking details': t('studentBookingDetails'),
    'student full name': t('studentFullName'),
    'parent national number': t('parentNationalNumber'),
    'choose book': t('chooseBook'),
    'confirm book request': t('confirmBookRequest'),
    'available books': t('availableBooks'),
    'no books available right now': t('noBooksAvailable'),
    'book': t('bookBtn'),
    'book this book': t('bookThisBook'),
    'delete': t('deleteBtn'),
    'done': t('doneBtn'),
    'achievements': t('achievements'),
    'library rules': t('libraryRules'),
    'library friends': t('libraryFriends'),
    'meet the library friends and send a request to join': t('friendsDesc'),
    'students who clicked book, with their full details': t('studentBookRequestsDesc')
  };

  const originalMap = {
    'nile library': 'Nile Library',
    'smart library': 'Smart Library',
    'my school library': 'My School Library',
    'student portal': 'Student Portal',
    'home': 'Home',
    'student': 'Student',
    'librarian': 'Librarian',
    'libririan': 'Librarian',
    'library check': 'Library Check',
    'unlock dashboard': 'Unlock Dashboard',
    'librarian dashboard': 'Librarian Dashboard',
    'manage library books and view student booking requests': 'Manage library books and view student booking requests',
    'add or manage book': 'Add Or Manage Book',
    'published books': 'Published Books',
    'title of the book': 'Title Of The Book',
    'click to upload a cover image (png, jpg)': 'Click to upload a cover image (PNG, JPG)',
    'barcode number': 'Barcode Number',
    'description (optional)': 'Description (optional)',
    'save & publish the book': 'Save & Publish The Book',
    'no published books yet': 'No published books yet',
    'student book requests': 'Student Book Requests',
    'student booking requests': 'Student Booking Requests',
    'no booking requests yet': 'No Booking Requests Yet',
    'when a student clicks book on any title, their details will appear here automatically': 'When a student clicks Book on any title, their details will appear here automatically.',
    'browse & book library books': 'Browse & Book Library Books',
    "enter your name and your parent's national number to request a book directly to the librarian dashboard": "Enter your name and your parent's national number to request a book directly to the librarian dashboard.",
    'student booking details': 'Student Booking Details',
    'student full name': 'Student Full Name',
    'parent national number': 'Parent National Number',
    'choose book': 'Choose Book',
    'confirm book request': 'Confirm Book Request',
    'available books': 'Available Books',
    'book': 'Book',
    'book this book': 'Book This Book',
    'delete': 'Delete',
    'done': 'Done',
    'achievements': 'Achievements',
    'library rules': 'Library Rules',
    'library friends': 'Library Friends',
    'meet the library friends and send a request to join': 'Meet the Library Friends and send a request to join'
  };

  document.querySelectorAll('a, button, label, h1, h2, h3, h4, p, span, div').forEach((el) => {
    if (el.id === 'languageSwitcherBtn' || el.id === 'chooseAr' || el.id === 'chooseEn') return;
    if (el.children.length === 0) {
      const normalized = normalizeLookupText(el.textContent);
      if (!el.dataset.origText && normalized) {
        el.dataset.origText = normalized;
      }
      if (lang === 'ar') {
        const key = el.dataset.origText || normalized;
        if (exactMap[key]) {
          el.textContent = exactMap[key];
        }
      } else if (el.dataset.origText) {
        const rawOrig = el.dataset.origText;
        if (rawOrig === 'no books available right now') {
          el.textContent = t('noBooksAvailable');
        } else if (originalMap[rawOrig]) {
          el.textContent = originalMap[rawOrig];
        }
      }
    }
  });

  [['studentNameInput', 'enterFullName'], ['parentNationalIdInput', 'enterParentNumber']].forEach(([id, key]) => {
    const input = document.getElementById(id);
    if (input) input.placeholder = t(key);
  });

  const toggleBtn = document.getElementById('languageSwitcherBtn');
  if (toggleBtn) {
    toggleBtn.textContent = t('langToggle');
  }

  if (typeof syncEmptyRequestsVisibility === 'function') {
    try {
      const list = JSON.parse(localStorage.getItem('smartLibraryBookings') || '[]');
      syncEmptyRequestsVisibility(Array.isArray(list) && list.length > 0);
    } catch (e) {
      syncEmptyRequestsVisibility(false);
    }
  }
}

function wrapRenderersForLanguage() {
  ['renderBooksList', 'renderRequests', 'renderStudentBooks', 'renderBooksAndSelect'].forEach((fnName) => {
    const fn = window[fnName];
    if (typeof fn === 'function' && !fn._langWrapped) {
      const wrapped = function (...args) {
        const res = fn.apply(this, args);
        translateStaticPage();
        return res;
      };
      wrapped._langWrapped = true;
      window[fnName] = wrapped;
    }
  });
}

function mountLanguageSwitcher() {
  wrapRenderersForLanguage();

  if (document.getElementById('languageSwitcherBtn')) {
    translateStaticPage();
    return;
  }

  const btn = document.createElement('button');
  btn.id = 'languageSwitcherBtn';
  btn.type = 'button';
  btn.textContent = t('langToggle');
  btn.style.position = 'fixed';
  btn.style.top = '14px';
  btn.style.right = '14px';
  btn.style.zIndex = '9999';
  btn.style.padding = '8px 16px';
  btn.style.borderRadius = '20px';
  btn.style.border = '2px solid #ffffff';
  btn.style.backgroundColor = '#102a43';
  btn.style.color = '#ffffff';
  btn.style.fontWeight = '700';
  btn.style.cursor = 'pointer';

  btn.addEventListener('click', () => {
    const nextLang = getCurrentLang() === 'en' ? 'ar' : 'en';
    localStorage.setItem(I18N_LANG_KEY, nextLang);
    wrapRenderersForLanguage();
    translateStaticPage();
    if (typeof renderBooksList === 'function') renderBooksList();
    if (typeof renderRequests === 'function') renderRequests();
    if (typeof renderStudentBooks === 'function') renderStudentBooks();
    if (typeof renderBooksAndSelect === 'function') renderBooksAndSelect();
    const passErr = document.getElementById('passwordError');
    if (passErr && passErr.textContent) {
      passErr.textContent = t('wrongPassword');
    }
  });

  const navBar = document.querySelector('.top-nav .nav-links');
  if (navBar) {
    btn.style.position = 'static';
    navBar.appendChild(btn);
  } else {
    document.body.appendChild(btn);
  }
  translateStaticPage();
}

document.addEventListener('DOMContentLoaded', () => {
  mountLanguageSwitcher();
  setTimeout(translateStaticPage, 0);
});
