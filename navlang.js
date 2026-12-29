// language button at the end of the nav (achievements and rules pages)
(() => {
  const nav = document.getElementById('libNav');
  if (!nav) return;

  const isAr = localStorage.getItem('smartLibraryLang') === 'ar';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = isAr ? 'English' : 'العربية';
  btn.style.cssText = 'border:2px solid #ffffff;background:transparent;color:#ffffff;padding:8px 22px;border-radius:999px;font-family:inherit;font-weight:700;font-size:14px;cursor:pointer;';
  btn.addEventListener('click', () => {
    localStorage.setItem('smartLibraryLang', isAr ? 'en' : 'ar');
    location.reload();
  });
  nav.appendChild(btn);
})();
