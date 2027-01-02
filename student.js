const BOOKS_KEY = 'smartLibraryBooks';
const REQUESTS_KEY = 'smartLibraryBookings';

function getBooks() {
  return JSON.parse(localStorage.getItem(BOOKS_KEY) || '[]');
}

function getRequests() {
  return JSON.parse(localStorage.getItem(REQUESTS_KEY) || '[]');
}

function saveRequests(reqs) {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(reqs));
}

function renderStudentBooks() {
  let container = document.getElementById('studentBooksGrid');
  if (!container) {
    container = document.createElement('div');
    container.id = 'studentBooksGrid';
    container.style.display = 'flex';
    container.style.flexWrap = 'wrap';
    container.style.gap = '20px';
    container.style.justifyContent = 'center';
    container.style.padding = '24px';
    document.body.appendChild(container);
  }

  const books = getBooks();
  if (books.length === 0) {
    container.innerHTML = '<p>No books available right now.</p>';
    return;
  }

  container.innerHTML = books.map((book) => `
    <div style="width:240px;background:#102a43;color:#fff;border-radius:20px;padding:16px;text-align:center;">
      ${book.cover ? `<img src="${book.cover}" style="width:100%;height:180px;object-fit:cover;border-radius:12px;margin-bottom:10px;">` : ''}
      <h3>${book.title}</h3>
      <p style="color:#d9e2ec;font-size:14px;">Barcode: ${book.barcode}</p>
      ${book.description ? `<p style="color:#bcccdc;font-size:13px;">${book.description}</p>` : ''}
      <input type="text" placeholder="Your name & class" data-student-name="${book.id}" style="width:90%;padding:8px;border-radius:10px;border:none;margin-bottom:10px;">
      <button type="button" data-book-id="${book.id}" style="padding:8px 18px;border-radius:14px;border:none;cursor:pointer;background:#fff;color:#102a43;font-weight:bold;">Book</button>
    </div>
  `).join('');

  container.querySelectorAll('[data-book-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.getAttribute('data-book-id'));
      const book = books.find((b) => b.id === id);
      const nameInput = container.querySelector(`[data-student-name="${id}"]`);
      const studentName = nameInput ? nameInput.value.trim() : '';

      if (!studentName) {
        alert('Please enter your name first.');
        return;
      }

      const reqs = getRequests();
      reqs.push({
        id: Date.now(),
        bookId: book.id,
        bookTitle: book.title,
        barcode: book.barcode,
        studentName
      });
      saveRequests(reqs);
      nameInput.value = '';
      alert(`Booked "${book.title}"!`);
    });
  });
}

renderStudentBooks();