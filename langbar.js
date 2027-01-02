(() => {
    const KEY = 'smartLibraryLang';
    const FONT = "'Gill Sans', 'Gill Sans MT', Calibri, 'Trebuchet MS', sans-serif";
    const ar = localStorage.getItem(KEY) === 'ar';
    const isChooser = !!document.getElementById('chooseAr');

    const style = document.createElement('style');
    style.textContent = `
        *, *::before, *::after, input::placeholder { font-family: ${FONT} !important; }
        html, body { background: linear-gradient(135deg, #e2e8f0 0%, #f0f4f8 50%, #dbeafe 100%) fixed !important; min-height: 100vh; }
        /* texts that were white on the old blue background */
        .p1, .p2, body > h1, body > p { color: #102a43 !important; }
        nav a.lib-current { background: #ffffff !important; color: #0b2239 !important; }
        #libLangBtn {
            all: unset; box-sizing: border-box; display: inline-block; cursor: pointer;
            background: #102a43 !important; color: #ffffff !important; border: 2px solid #ffffff !important;
            border-radius: 999px !important; padding: 7px 22px !important; margin: 0 !important;
            width: auto !important; height: auto !important; min-width: 0 !important;
            font-size: 15px !important; font-weight: 700 !important; line-height: 1.4 !important;
        }
        #libLangBtn.floating { position: fixed; top: 14px; right: 14px; z-index: 9999; }
        #languageSwitcherBtn, #navLangBtn, .old-lang-btn { display: none !important; }
    `;
    document.head.appendChild(style);

    const words = {
        'home': 'الرئيسية', 'student': 'الطالب', 'librarian': 'أمين المكتبة', 'libririan': 'أمين المكتبة',
        'achievements': 'الإنجازات', 'achievements board': 'لوحة الإنجازات', 'library rules': 'قواعد المكتبة',
        'nile library': 'مكتبة النيل', 'my school library': 'مكتبتي المدرسية', 'student portal': 'بوابة الطالب',
        'student guest': 'طالب زائر', 'browse & book library books': 'تصفح واحجز كتب المكتبة',
        "enter your name and your parent's national number to request a book directly to the librarian dashboard.": 'أدخل اسمك والرقم القومي لولي الأمر لحجز كتاب وإرسال الطلب مباشرة إلى لوحة التحكم.',
        'student booking details': 'بيانات حجز الطالب', 'student full name': 'اسم الطالب الكامل',
        'parent national number': 'الرقم القومي لولي الأمر', 'choose book': 'اختر كتابًا',
        'confirm book request': 'تأكيد طلب الحجز', 'available books': 'الكتب المتاحة',
        'enter your full name': 'أدخل اسمك الكامل', 'enter parent national number': 'أدخل الرقم القومي لولي الأمر',
        'grade': 'الصف', 'grade level': 'المرحلة الدراسية', 'section': 'الشعبة', 'student photo': 'صورة الطالب',
        '-- choose a book --': '-- اختر كتابًا --', 'no books available right now.': 'لا توجد كتب متاحة حاليًا.',
        'book': 'حجز', 'fact': 'واقعي / حقائق', 'fiction': 'خيال', 'information': 'معلومات', 'science': 'علوم',
        'history': 'تاريخ', 'adventure': 'مغامرات', 'biography': 'سيرة ذاتية', 'other': 'أخرى',
        'librarian dashboard': 'لوحة تحكم أمين المكتبة', 'library staff': 'فريق المكتبة',
        'unlock dashboard': 'فتح لوحة التحكم', 'library check': 'التحقق من المكتبة',
        'manage library books and view student booking requests': 'إدارة كتب المكتبة وعرض طلبات حجز الطلاب',
        'add or manage book': 'إضافة أو إدارة كتاب', 'save & publish the book': 'حفظ ونشر الكتاب',
        'student booking requests': 'طلبات حجز الكتب', 'student book requests': 'طلبات حجز الطلاب',
        'library friends': 'أصدقاء المكتبة',
        'click to upload cover image png, jpg,': 'اضغط لرفع صورة الغلاف (PNG, JPG)', 'barcode number': 'رقم الباركود',
        'description (optional)': 'الوصف (اختياري)', 'students who clicked book, with their full details': 'الطلاب الذين ضغطوا على حجز مع كامل بياناتهم',
        'student book requests students who clicked book along with their full details': 'الطلاب الذين ضغطوا على حجز مع كامل بياناتهم',
        'see library friends, and send a request for joining': 'تعرّف على أصدقاء المكتبة وأرسل طلب انضمام',
        'meet the library friends and send a request to join': 'تعرّف على أصدقاء المكتبة وأرسل طلب انضمام'
    };
    const prefixes = { 'type:': 'النوع:', 'barcode:': 'الباركود:', 'parent id:': 'الرقم القومي:' };

    function translate(text) {
        const clean = text.replace(/\s+/g, ' ').trim();
        const low = clean.toLowerCase();
        if (words[low]) return text.replace(text.trim(), words[low]);
        const p = Object.keys(prefixes).find((k) => low.startsWith(k));
        return p ? prefixes[p] + clean.slice(p.length) : text;
    }

    function translatePage() {
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
            if (node.parentElement.closest('script, style, #libLangBtn')) continue;
            const next = translate(node.nodeValue);
            if (next !== node.nodeValue) node.nodeValue = next;
        }
        document.querySelectorAll('[placeholder]').forEach((el) => {
            const next = translate(el.placeholder);
            if (next !== el.placeholder) el.placeholder = next;
        });
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'libLangBtn';
    btn.textContent = ar ? 'English' : 'العربية';
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        localStorage.setItem(KEY, ar ? 'en' : 'ar');
        location.reload();
    });

    const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

    function group(file) {
        const name = String(file || '').split(/[?#]/)[0].split('/').pop().toLowerCase();
        if (['libririan.html', 'dashboard.html', 'auth.html'].includes(name)) return 'librarian';
        if (['student.html', 'student1.html'].includes(name)) return 'student';
        return name;
    }

    function markCurrent(nav) {
        const current = group(page);
        const links = Array.from(nav.querySelectorAll('a[href]'));
        let match = links.find((a) => group(a.getAttribute('href')) === current);
        const missing = { librarian: ['Librarian', 'libririan.html'], student: ['Student', 'student1.html'] }[current];

        if (!match && missing && links.length) {
            match = links[0].cloneNode(false);
            match.removeAttribute('id');
            match.href = missing[1];
            match.textContent = missing[0];
            links[0].after(match);
        }
        links.concat(match || []).forEach((a) => a.classList.toggle('lib-current', a === match));
    }

    function update() {
        const nav = document.querySelector('nav');
        const home = nav || document.body;
        if (btn.parentElement !== home) {
            btn.classList.toggle('floating', !nav);
            home.appendChild(btn);
        }
        if (nav) markCurrent(nav);
        document.querySelectorAll('nav button:not(#libLangBtn)').forEach((other) => {
            const label = other.textContent.trim();
            if (label === 'English' || label === 'العربية') other.classList.add('old-lang-btn');
        });
        if (!isChooser) {
            const root = document.documentElement;
            const lang = ar ? 'ar' : 'en';
            const dir = ar ? 'rtl' : 'ltr';
            if (root.lang !== lang) root.lang = lang;
            if (root.dir !== dir) root.dir = dir;
            if (ar) translatePage();
        }
    }

    update();
    new MutationObserver(update).observe(document.body, { childList: true, subtree: true, characterData: true });
    window.addEventListener('load', update);
})();