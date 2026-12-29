const LANG_KEY = 'smartLibraryLang';
const STUDENT_LANG_KEY = 'smartLibraryLang';
const PHOTO_FOLDER = '';

const SECTIONS = [
  {
    id: 'reading-sessions',
    en: 'Library & Reading Sessions',
    ar: 'جلسات القراءة والمكتبة'
  },
  {
    id: 'book-activities',
    en: 'Book Activities',
    ar: 'أنشطة الكتب'
  },
  {
    id: 'meetings-highlights',
    en: 'Library Meetings & Highlights',
    ar: 'اجتماعات ولقطات المكتبة'
  },
  {
    id: 'quran',
    en: 'Quran',
    ar: 'القرآن الكريم'
  },
  {
    id: 'october-fight',
    en: 'October Fight',
    ar: 'حرب أكتوبر'
  },
  {
    id: 'chips',
    en: 'Chips',
    ar: 'رقائق'
  }
];

const PHOTOS = [
  { file: 'L1.jpg', section: 'reading-sessions' },
  { file: 'L2.jpg', section: 'reading-sessions' },
  { file: 'L3.jpg', section: 'reading-sessions' },
  { file: 'L4.jpg', section: 'reading-sessions' },
  { file: 'L5.jpg', section: 'reading-sessions' },
  { file: 'L6.jpg', section: 'reading-sessions' },
  { file: 'L7.jpg', section: 'reading-sessions' },
  { file: 'L8.jpg', section: 'reading-sessions' },
  { file: 'B1.jpg', section: 'book-activities' },
  { file: 'B2.jpg', section: 'book-activities' },
  { file: 'B3.jpg', section: 'book-activities' },
  { file: 'B4.jpg', section: 'book-activities' },
  { file: 'B5.jpg', section: 'book-activities' },
  { file: 'M1.jpg', section: 'meetings-highlights' },
  { file: 'M2.jpg', section: 'meetings-highlights' },
  { file: 'M3.jpg', section: 'meetings-highlights' },
  { file: 'M4.jpg', section: 'meetings-highlights' },
  { file: 'M5.jpg', section: 'meetings-highlights' },
  { file: 'M6.jpg', section: 'meetings-highlights' },
  { file: 'M7.jpg', section: 'meetings-highlights' },
  { file: 'M8.jpg', section: 'meetings-highlights' },
  { file: 'M9.jpg', section: 'meetings-highlights' },
  { file: 'M10.jpg', section: 'meetings-highlights' },
  { file: 'M11.jpg', section: 'meetings-highlights' },
  { file: 'M12.jpg', section: 'meetings-highlights' },
  { file: 'M13.jpg', section: 'meetings-highlights' },
  { file: 'M14.jpg', section: 'meetings-highlights' },
  { file: 'M15.jpg', section: 'meetings-highlights' },
  { file: 'M16.jpg', section: 'meetings-highlights' },
  { file: 'M17.jpg', section: 'meetings-highlights' },
  { file: 'M18.jpg', section: 'meetings-highlights' },
  { file: 'M19.jpg', section: 'meetings-highlights' },
  { file: 'Q1.jpg', section: 'quran' },
  { file: 'Q2.jpg', section: 'quran' },
  { file: 'Q3.jpg', section: 'quran' },
  { file: 'Q4.jpg', section: 'quran' },
  { file: 'O1.jpg', section: 'october-fight' },
  { file: 'O2.jpg', section: 'october-fight' },
  { file: 'O3.jpg', section: 'october-fight' },
  { file: 'C1.jpg', section: 'chips' },
  { file: 'C2.jpg', section: 'chips' },
  { file: 'C3.jpg', section: 'chips' },
  { file: 'C4.jpg', section: 'chips' },
  { file: 'C5.jpg', section: 'chips' }
];

let activeFilter = 'all';
let currentSlide = 0;

function getLang() {
  const saved = localStorage.getItem(LANG_KEY);
  if (saved === 'ar' || saved === 'en') return saved;
  return document.documentElement.dir === 'rtl' ? 'ar' : 'en';
}

function getSectionLabel(sectionId, isAr) {
  const found = SECTIONS.find((s) => s.id === sectionId);
  if (!found) return '';
  return isAr ? found.ar : found.en;
}

function getFilteredPhotos() {
  if (activeFilter === 'all') return PHOTOS;
  return PHOTOS.filter((p) => p.section === activeFilter);
}

function syncNavLinks(isAr) {
  const nav = document.getElementById('libNav');
  if (!nav) return;

  const librarianMatches = nav.querySelectorAll('#navLibrarian, #navDashboard, a[href="libririan.html"], a[href="auth.html"], a[href="dashboard.html"]');
  librarianMatches.forEach((link, index) => {
    if (index > 0) {
      link.remove();
    } else {
      link.id = 'navLibrarian';
      link.href = 'libririan.html';
      link.textContent = isAr ? 'أمين المكتبة' : 'Librarian';
    }
  });

  if (librarianMatches.length === 0) {
    const librarianLink = document.createElement('a');
    librarianLink.href = 'libririan.html';
    librarianLink.id = 'navLibrarian';
    librarianLink.textContent = isAr ? 'أمين المكتبة' : 'Librarian';
    nav.appendChild(librarianLink);
  }

  const rulesMatches = nav.querySelectorAll('#navRules, a[href="ruels.html"]');
  rulesMatches.forEach((link, index) => {
    if (index > 0) {
      link.remove();
    } else {
      link.id = 'navRules';
      link.href = 'ruels.html';
      link.textContent = isAr ? 'قواعد المكتبة' : 'Library Rules';
    }
  });

  if (rulesMatches.length === 0) {
    const rulesLink = document.createElement('a');
    rulesLink.href = 'ruels.html';
    rulesLink.id = 'navRules';
    rulesLink.textContent = isAr ? 'قواعد المكتبة' : 'Library Rules';
    nav.appendChild(rulesLink);
  }
}

function applyLangUI(lang) {
  const isAr = lang === 'ar';
  document.documentElement.lang = isAr ? 'ar' : 'en';
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  document.body.dir = isAr ? 'rtl' : 'ltr';

  const brandTitle = document.getElementById('brandTitle');
  const brandSub = document.getElementById('brandSub');
  const navHome = document.getElementById('navHome');
  const navStudent = document.getElementById('navStudent');
  const navAchievements = document.getElementById('navAchievements');

  if (brandTitle) brandTitle.textContent = isAr ? 'مكتبة النيل' : 'Nile Library';
  if (brandSub) brandSub.textContent = isAr ? 'لوحة الإنجازات' : 'Achievements Board';
  if (navHome) navHome.textContent = isAr ? 'الرئيسية' : 'Home';
  if (navStudent) navStudent.textContent = isAr ? 'الطالب' : 'Student';
  if (navAchievements) navAchievements.textContent = isAr ? 'الإنجازات' : 'Achievements';

  syncNavLinks(isAr);
}

function buildPhotoSrc(fileName) {
  return `${PHOTO_FOLDER}${encodeURIComponent(fileName)}`;
}

function attachBrokenImageCleanup() {
  document.querySelectorAll('img').forEach((img) => {
    if (img.dataset.cleanupBound) return;
    img.dataset.cleanupBound = '1';
    img.addEventListener('error', () => {
      const container = img.closest('.lib-ach-card, .lib-slide');
      if (container) container.remove();
    });
  });
}

function renderSlides() {
  const isAr = getLang() === 'ar';
  const track = document.getElementById('slidesTrack');
  if (!track) return;

  const list = getFilteredPhotos();
  if (!list.length) {
    track.innerHTML = '';
    track.style.transform = 'translateX(0%)';
    return;
  }

  if (currentSlide >= list.length) currentSlide = 0;
  if (currentSlide < 0) currentSlide = list.length - 1;

  track.innerHTML = list.map((p) => {
    const label = getSectionLabel(p.section, isAr);
    return `
      <div class="lib-slide">
        <img src="${buildPhotoSrc(p.file)}" alt="${label}" />
      </div>
    `;
  }).join('');

  const offset = isAr ? currentSlide * 100 : -currentSlide * 100;
  track.style.transform = `translateX(${offset}%)`;
}

function renderFilterTabs() {
  const isAr = getLang() === 'ar';
  const bar = document.getElementById('tabsBar');
  if (!bar) return;

  const allTab = `<button type="button" class="lib-tab-btn ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">${isAr ? 'الكل' : 'All'}</button>`;
  const secTabs = SECTIONS.map((s) => `
    <button type="button" class="lib-tab-btn ${activeFilter === s.id ? 'active' : ''}" data-filter="${s.id}">
      ${isAr ? s.ar : s.en}
    </button>
  `).join('');

  bar.innerHTML = allTab + secTabs;

  bar.querySelectorAll('.lib-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter');
      currentSlide = 0;
      renderFilterTabs();
      renderSlides();
      renderSections();
      attachBrokenImageCleanup();
    });
  });
}

function renderSections() {
  const isAr = getLang() === 'ar';
  const main = document.getElementById('sectionsMain');
  if (!main) return;

  const visible = activeFilter === 'all'
    ? SECTIONS.filter((s) => PHOTOS.some((p) => p.section === s.id))
    : SECTIONS.filter((s) => s.id === activeFilter);

  main.innerHTML = visible.map((sec) => {
    const secTitle = isAr ? sec.ar : sec.en;
    const items = PHOTOS.filter((p) => p.section === sec.id);
    const cards = items.map((p) => `
      <article class="lib-ach-card">
        <img src="${buildPhotoSrc(p.file)}" alt="${secTitle}" loading="eager" />
      </article>
    `).join('');

    return `
      <section class="lib-section-card" id="sec-${sec.id}">
        <div class="lib-section-top">
          <h2 class="lib-section-pill">${secTitle}</h2>
        </div>
        <div class="lib-cards-grid">${cards}</div>
      </section>
    `;
  }).join('');
}

function refreshPage() {
  const lang = getLang();
  applyLangUI(lang);
  renderSlides();
  renderFilterTabs();
  renderSections();
  attachBrokenImageCleanup();
}

const prevBtn = document.getElementById('prevSlideBtn');
const nextBtn = document.getElementById('nextSlideBtn');

if (prevBtn) {
  prevBtn.addEventListener('click', () => {
    currentSlide -= 1;
    renderSlides();
    attachBrokenImageCleanup();
  });
}

if (nextBtn) {
  nextBtn.addEventListener('click', () => {
    currentSlide += 1;
    renderSlides();
    attachBrokenImageCleanup();
  });
}

setInterval(() => {
  currentSlide += 1;
  renderSlides();
  attachBrokenImageCleanup();
}, 4000);

window.addEventListener('storage', (e) => {
  if (e.key === LANG_KEY || e.key === STUDENT_LANG_KEY) {
    refreshPage();
  }
});

document.addEventListener('click', (e) => {
  if (e.target && e.target.closest('button, [data-lang]')) {
    setTimeout(() => applyLangUI(getLang()), 0);
  }
});

refreshPage();