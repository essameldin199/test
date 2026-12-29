const SmartLibraryStore = {
  read(key, fallback = []) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  goTo(page) {
    window.location.href = page;
  }
};
function applyResponsiveSizing() {
  const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
  const isPhone = vw <= 600;
  const isTablet = vw > 600 && vw <= 1024;

  document.documentElement.style.setProperty('overflow-x', 'hidden');
  document.body.style.setProperty('overflow-x', 'hidden');
  document.body.style.setProperty('max-width', '100%');

  const bookTypeSelect = document.getElementById('bookTypeSelect');
  if (bookTypeSelect) {
    const targetWidth = isPhone ? `${Math.max(240, vw - 36)}px` : isTablet ? 'min(520px, 90%)' : '600px';
    bookTypeSelect.style.setProperty('width', targetWidth, 'important');
    bookTypeSelect.style.setProperty('max-width', '100%', 'important');
    bookTypeSelect.style.setProperty('min-height', isPhone ? '36px' : '26px', 'important');
    bookTypeSelect.style.setProperty('height', isPhone ? '36px' : '26px', 'important');
  }

  const studentFields = [
    document.getElementById('studentGradeInput'),
    document.getElementById('studentFromSelect')
  ];
  studentFields.forEach((el) => {
    if (!el) return;
    el.style.setProperty('width', isPhone || el.closest('.booking-form') ? '100%' : 'min(420px, 92%)', 'important');
    el.style.setProperty('max-width', '100%', 'important');
    el.style.setProperty('min-height', '42px', 'important');
    el.style.setProperty('height', 'auto', 'important');
  });

  const containers = [
    document.getElementById('studentBooksList'),
    document.getElementById('publishedBooksList'),
    document.getElementById('bookingRequestsRenderBox')
  ];
  containers.forEach((box) => {
    if (!box) return;
    box.style.setProperty('max-width', '100%', 'important');
    box.style.setProperty('height', 'auto', 'important');
    box.style.setProperty('min-height', '0', 'important');
    box.style.setProperty('overflow', 'visible', 'important');
  });

  document.querySelectorAll('[data-book-type-section]').forEach((sec) => {
    sec.style.setProperty('flex', isPhone ? '1 1 100%' : isTablet ? '1 1 calc(50% - 16px)' : '0 1 340px', 'important');
    sec.style.setProperty('width', isPhone ? '100%' : 'auto', 'important');
    sec.style.setProperty('max-width', '100%', 'important');
  });
}

window.addEventListener('resize', applyResponsiveSizing);
window.addEventListener('orientationchange', applyResponsiveSizing);
document.addEventListener('DOMContentLoaded', applyResponsiveSizing);

const responsiveObserver = new MutationObserver(applyResponsiveSizing);
responsiveObserver.observe(document.documentElement, { childList: true, subtree: true });

applyResponsiveSizing();