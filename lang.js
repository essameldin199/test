const LANG_KEY = 'smartLibraryLang';

        function selectLanguage(lang) {
            localStorage.setItem(LANG_KEY, lang);
            document.documentElement.lang = lang;
            document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
            window.location.href = 'index.html';
        }

        const arBtn = document.getElementById('chooseAr');
        const enBtn = document.getElementById('chooseEn');

        if (arBtn) {
            arBtn.addEventListener('click', function () {
                selectLanguage('ar');
            });
        }

        if (enBtn) {
            enBtn.addEventListener('click', function () {
                selectLanguage('en');
            });
        }
        