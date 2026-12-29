const form = document.getElementById('loginForm') || document.querySelector('form');
const passwordInput = document.getElementById('libPassword') || document.querySelector('input[type="password"]');
const errorText = document.getElementById('passwordError');

if (errorText) {
  errorText.style.color = 'red';
  errorText.style.fontSize = '14px';
  errorText.style.margin = '4px 0 8px 0';
}

if (form && passwordInput) {
  passwordInput.addEventListener('input', function () {
    if (errorText) {
      errorText.textContent = '';
    }
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (passwordInput.value.trim() === 'nies') {
      if (errorText) {
        errorText.textContent = '';
      }
      sessionStorage.setItem('libraryUnlocked', 'true');
      localStorage.setItem('libraryUnlocked', 'true');
      window.location.href = 'dashboard.html';
    } else {
      if (errorText) {
        errorText.textContent = typeof t === 'function' ? t('wrongPassword') : 'Wrong password';
      }
      passwordInput.value = '';
      passwordInput.focus();
    }
  });
}