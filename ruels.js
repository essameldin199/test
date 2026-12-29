(() => {
  const RULES_LANG_KEY = 'smartLibraryLang';
  const RULES_ASSET_FOLDER = '';
  const RULES_PDF_FILE = 'CBC book bands guide update sep-20_1.pdf';

  const RULES_DATA = [
    {
      en: 'Keep voices low so everyone can read and focus.',
      ar: 'الحفاظ على هدوء الصوت ليتمكن الجميع من القراءة والتركيز.'
    },
    {
      en: 'Handle books and library materials with clean hands and care.',
      ar: 'المحافظة على الكتب ومقتنيات المكتبة والتعامل معها بعناية.'
    },
    {
      en: 'Return borrowed books on time and in good condition.',
      ar: 'إعادة الكتب المستعارة في الموعد المحدد وبحالة جيدة.'
    },
    {
      en: 'Place books back on shelves or designated tables after use.',
      ar: 'إعادة الكتب إلى الأرفف أو الطاولات المخصصة بعد الانتهاء منها.'
    },
    {
      en: 'No food, drinks, or messy snacks near books and computers.',
      ar: 'يمنع إدخال الطعام أو المشروبات بالقرب من الكتب والأجهزة.'
    },
    {
      en: 'Follow librarian instructions and respect library equipment.',
      ar: 'الالتزام بتعليمات أمين المكتبة واحترام تجهيزات المكتبة.'
    }
  ];

  // word rules: the capital letters spell SMART and LIBRARY
  const WORD_RULES = [
    {
      title: 'SMART',
      en: ['Stay focused while reading.', 'Move slowly in the library.', 'Arrange books in order.',
        'Respect others by whispering.', 'Turn in books on time.'],
      ar: ['حافظ على تركيزك أثناء القراءة.', 'تحرّك بهدوء في المكتبة.', 'رتّب الكتب بالترتيب.',
        'احترم الآخرين بالهمس.', 'أعد الكتب في موعدها.']
    },
    {
      title: 'LIBRARY',
      en: ['Listen to the librarian.', 'Inquire (ask) if you need help.', 'Be respectful of others.',
        'Read and talk quietly.', 'Always walk, never run.', 'Return books to their proper places.',
        'Your good manners are appreciated.'],
      ar: ['استمع إلى أمين المكتبة.', 'اسأل إذا احتجت إلى مساعدة.', 'احترم الآخرين.',
        'اقرأ وتحدث بهدوء.', 'امشِ دائمًا ولا تجرِ.', 'أعد الكتب إلى أماكنها الصحيحة.',
        'نقدّر حسن سلوكك.']
    }
  ];

  function getLang() {
    const saved = localStorage.getItem(RULES_LANG_KEY);
    if (saved === 'ar' || saved === 'en') return saved;
    return document.documentElement.dir === 'rtl' ? 'ar' : 'en';
  }

  function buildAssetSrc(fileName) {
    return RULES_ASSET_FOLDER + encodeURIComponent(fileName);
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
      rulesLink.className = 'active';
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
    if (brandSub) brandSub.textContent = isAr ? 'قواعد المكتبة' : 'Library Rules';
    if (navHome) navHome.textContent = isAr ? 'الرئيسية' : 'Home';
    if (navStudent) navStudent.textContent = isAr ? 'الطالب' : 'Student';
    if (navAchievements) navAchievements.textContent = isAr ? 'الإنجازات' : 'Achievements';

    syncNavLinks(isAr);
  }

  function renderRules() {
    const isAr = getLang() === 'ar';
    const main = document.getElementById('rulesMain');
    if (!main) return;

    const heading = isAr ? 'قواعد المكتبة' : 'Library Rules';
    const pdfHeading = isAr ? 'دليل مستويات الكتب (PDF)' : 'Book Bands Guide (PDF)';
    const pdfUrl = buildAssetSrc(RULES_PDF_FILE);

    const itemsHtml = RULES_DATA.map((rule) => {
      const text = isAr ? rule.ar : rule.en;
      return '<li class="rules-item">' + text + '</li>';
    }).join('');

    const wordsHtml = WORD_RULES.map((group) => {
      const lines = (isAr ? group.ar : group.en).map((line) => (
        isAr
          ? '<div>' + line + '</div>'
          : '<div><strong class="rules-letter">' + line.charAt(0) + '</strong>' + line.slice(1) + '</div>'
      )).join('');
      const title = group.title.split('').map((c) => '<strong class="rules-letter">' + c + '</strong>').join('');
      return '<div class="rules-word"><h3 class="rules-word-title" dir="ltr">' + title + '</h3>' + lines + '</div>';
    }).join('');

    main.innerHTML =
      '<section class="rules-card">' +
        '<h1 class="rules-pill">' + heading + '</h1>' +
        '<ul class="rules-list">' + itemsHtml + '</ul>' +
        '<div class="rules-words">' + wordsHtml + '</div>' +
      '</section>' +
      '<section class="rules-card">' +
        '<div class="rules-pdf-top">' +
          '<h2 class="rules-pill">' + pdfHeading + '</h2>' +
        '</div>' +
        '<iframe class="rules-pdf-frame" src="' + pdfUrl + '" title="' + pdfHeading + '"></iframe>' +
      '</section>';
  }

  function refreshPage() {
    const lang = getLang();
    applyLangUI(lang);
    renderRules();
  }

  window.addEventListener('storage', (e) => {
    if (e.key === RULES_LANG_KEY) {
      refreshPage();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target && e.target.closest('button, [data-lang]')) {
      setTimeout(() => applyLangUI(getLang()), 0);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', refreshPage);
  } else {
    refreshPage();
  }
})();