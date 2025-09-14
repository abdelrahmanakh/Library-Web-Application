// Login form handling
if (document.getElementById('login-form')) {
  const loginForm = document.getElementById('login-form');
  const messageDiv = document.getElementById('message');
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const identifier = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    messageDiv.textContent = '';
    messageDiv.className = '';

    if (!identifier || !password) {
      messageDiv.textContent = 'Please enter both username/email and password.';
      messageDiv.className = 'error';
      return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u =>
      (u.email === identifier || u.username === identifier) && u.password === password
    );

    if (user) {
      messageDiv.textContent = 'Login successful! Redirecting...';
      messageDiv.className = 'success';
      localStorage.setItem('currentUser', user.username);
      const redirectUrl = user.userType === 'admin' ? 'admin-dashboard.html' : 'user-borrowed.html';
      setTimeout(() => window.location.href = redirectUrl, 1000);
    } else {
      messageDiv.textContent = 'Invalid username/email or password.';
      messageDiv.className = 'error';
    }
  });
}

// Registration form handling
if (document.getElementById('signup-form')) {
  const signupForm = document.getElementById('signup-form');
  const messageDiv = document.getElementById('message');
  const emailRegex = /^\S+@\S+\.\S+$/;

  signupForm.addEventListener('submit', e => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPwd = document.getElementById('confirm-password').value;
    const userType = document.getElementById('user-type').value;
    messageDiv.textContent = '';
    messageDiv.className = '';

    if (!username || !email || !password || !confirmPwd || !userType) {
      messageDiv.textContent = 'Please fill in all fields.';
      messageDiv.className = 'error';
      return;
    }
    if (!emailRegex.test(email)) {
      messageDiv.textContent = 'Please enter a valid email address.';
      messageDiv.className = 'error';
      return;
    }
    if (password.length < 6) {
      messageDiv.textContent = 'Password must be at least 6 characters.';
      messageDiv.className = 'error';
      return;
    }
    if (password !== confirmPwd) {
      messageDiv.textContent = 'Passwords do not match.';
      messageDiv.className = 'error';
      return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.find(u => u.username === username)) {
      messageDiv.textContent = 'Username is already taken.';
      messageDiv.className = 'error';
      return;
    }
    if (users.find(u => u.email === email)) {
      messageDiv.textContent = 'Email is already registered.';
      messageDiv.className = 'error';
      return;
    }

    users.push({ username, email, password, userType });
    localStorage.setItem('users', JSON.stringify(users));

    messageDiv.textContent = 'Registration successful! Redirecting to login...';
    messageDiv.className = 'success';
    setTimeout(() => window.location.href = 'login.html', 1500);
  });
}

// Enhanced script.js: all changes tracked in localStorage
document.addEventListener("DOMContentLoaded", () => {
  injectSearchDropdown();
  setupSearchAndFilter();
  setupBorrowButtons();
  showBorrowedBooksIfNeeded();
  applyAvailabilityFromStorage();
});

document.addEventListener("DOMContentLoaded", () => {
  // Helper to get books from localStorage
  function getBooks() {
    return JSON.parse(localStorage.getItem("allBooks") || "[]");
  }

  // Helper to render books into the page
  function renderBooks(filteredBooks) {
    const resultsContainer = document.querySelector(".search-results");
    if (!resultsContainer) return;
  
    resultsContainer.innerHTML = "";
  
    if (filteredBooks.length === 0) return;
  
    // Get the list of unavailable books from localStorage
    const unavailable = JSON.parse(localStorage.getItem("unavailableBooks") || "[]");
  
    filteredBooks.forEach(book => {
      const card = document.createElement("div");
      card.className = "book-card";
  
      // Check if the book is unavailable
      const isUnavailable = unavailable.includes(book.title);
  
      card.innerHTML = `
        <img src="${book.cover}" alt="Book Cover" style="width:100px;height:150px;object-fit:cover;">
        <div class="card-content">
          <h3>${book.title}</h3>
          <p><strong>Author:</strong> ${book.author}</p>
          <p><strong>Category:</strong> ${book.category}</p>
          <p><strong>Status:</strong> <span class="${isUnavailable ? 'unavailable' : 'available'}">${isUnavailable ? 'Unavailable' : 'Available'}</span></p>
          
          <!-- Borrow Button -->
          <button class="cta-button" ${isUnavailable ? 'disabled' : ''}>${isUnavailable ? 'Unavailable' : 'Borrow'}</button>
          
          <!-- More Details Icon Button -->
          <button class="details-button">🔍</button>
        </div>
      `;
  
      // Add event listener for the details button
      const detailsButton = card.querySelector(".details-button");
      detailsButton.addEventListener("click", () => {
        // Redirect to book-details.html and pass the book's id
        console.log(book.id); // Add this for debugging
        window.location.href = `book-details.html?id=${encodeURIComponent(book.id)}`;
      });
  
      resultsContainer.appendChild(card);
    });
  }
  

  // --- Now, when the page loads ---
  if (location.pathname.includes("search-borrow.html")) {
    const books = getBooks();
    renderBooks(books); // ← Load all books at first!

    // Handle search submit
    const searchForm = document.querySelector(".search-form");
    const searchInput = searchForm.querySelector("input");

    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const searchTerm = searchInput.value.trim().toLowerCase();

      const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(searchTerm) ||
        book.author.toLowerCase().includes(searchTerm) ||
        book.category.toLowerCase().includes(searchTerm)
      );

      renderBooks(filteredBooks);
    });
  }
});



function injectSearchDropdown() {
  const form = document.querySelector(".search-form");
  if (!form) return;

  const dropdown = document.createElement("select");
  dropdown.id = "search-type";
  dropdown.className = "styled-dropdown";
  dropdown.innerHTML = `
    <option value="title">Search by Title</option>
    <option value="author">Search by Author</option>
    <option value="category">Search by Category</option>
  `;

  const checkboxWrapper = document.createElement("div");
  checkboxWrapper.className = "checkbox-wrapper";
  checkboxWrapper.innerHTML = `
    <input type="checkbox" id="filter-available">
    <label for="filter-available" id="filter-label">Show only available books</label>
  `;

  form.insertBefore(dropdown, form.querySelector("input"));
  form.appendChild(checkboxWrapper);

  const noResult = document.createElement("p");
  noResult.id = "no-results";
  noResult.className = "no-results";
  noResult.style.display = "none";
  noResult.textContent = "📚 No books found!";
  form.parentElement.appendChild(noResult);

  const checkbox = document.getElementById("filter-available");
  const label = document.getElementById("filter-label");

  applyAvailabilityFromStorage();

  checkbox.addEventListener("change", () => {
    label.classList.toggle("checked", checkbox.checked);
    applyAvailabilityFromStorage();
  });
}

function setupSearchAndFilter() {
  const form = document.querySelector(".search-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    searchAndFilterBooks();
  });
}

function searchAndFilterBooks() {
  const form = document.querySelector(".search-form");
  const query = form.querySelector("input").value.toLowerCase();
  const type = document.getElementById("search-type").value;
  const availableOnly = document.getElementById("filter-available").checked;
  const unavailable = JSON.parse(localStorage.getItem("unavailableBooks") || "[]");

  let visibleCount = 0;

  document.querySelectorAll(".book-card").forEach((card) => {
    const title = card.querySelector("h3")?.innerText.toLowerCase() || "";
    const text = card.innerText.toLowerCase();
    const isUnavailable = unavailable.includes(card.querySelector("h3")?.innerText.trim());

    let match = false;
    switch (type) {
      case "title": match = title.includes(query); break;
      case "author": match = text.includes("author:") && text.includes(query); break;
      case "category": match = text.includes("category:") && text.includes(query); break;
    }

    const shouldShow = match && (!availableOnly || !isUnavailable);

    card.style.display = shouldShow ? "block" : "none";
    if (shouldShow) visibleCount++;
  });

  document.getElementById("no-results").style.display = visibleCount === 0 ? "block" : "none";
}

function setupBorrowButtons() {
  const resultsContainer = document.querySelector(".search-results");
  if (!resultsContainer) return;

  // Attach event listener to the parent container (resultsContainer)
  resultsContainer.addEventListener("click", (e) => {
    // Check if the clicked element is a "borrow" button
    if (e.target.classList.contains("cta-button") && e.target.textContent.toLowerCase().includes("borrow")) {
      const currentUser = localStorage.getItem('currentUser');
      if (!currentUser) {
        alert('Please login to borrow books.');
        window.location.href = 'login.html';
        return;
      }

      const card = e.target.closest(".book-card");
      if (!card) return;

      const title = card.querySelector("h3")?.innerText.trim();
      const cover = card.querySelector("img")?.getAttribute("src");
      const authorText = [...card.querySelectorAll("p")].find(p => p.innerText.toLowerCase().includes("author:"));
      const author = authorText ? authorText.innerText.replace("Author:", "").trim() : "Unknown";
      const categoryText = [...card.querySelectorAll("p")].find(p => p.innerText.toLowerCase().includes("category:"));
      const category = categoryText ? categoryText.innerText.replace("Category:", "").trim() : "";

      let users = JSON.parse(localStorage.getItem('users')) || [];
      const userIndex = users.findIndex(u => u.username === currentUser);
      if (userIndex === -1) {
        alert('User not found.');
        return;
      }

      if (!users[userIndex].borrowedBooks) {
        users[userIndex].borrowedBooks = [];
      }

      if (users[userIndex].borrowedBooks.some(b => b.title === title)) {
        alert('You have already borrowed this book.');
        return;
      }

      users[userIndex].borrowedBooks.push({cover, title, author, category, date: new Date().toISOString() });
      localStorage.setItem('users', JSON.stringify(users));

      let unavailable = JSON.parse(localStorage.getItem("unavailableBooks") || "[]");
      if (!unavailable.includes(title)) {
        unavailable.push(title);
        localStorage.setItem("unavailableBooks", JSON.stringify(unavailable));
      }

      applyAvailabilityFromStorage();
      searchAndFilterBooks();
    }
  });
}


function showBorrowedBooksIfNeeded() {
  if (!window.location.pathname.includes("user-borrowed.html")) return;

  const currentUser = localStorage.getItem('currentUser');
  if (!currentUser) {
    document.querySelector(".borrowed-list").innerHTML = `<p>Please login to see your borrowed books.</p>`;
    return;
  }

  const users = JSON.parse(localStorage.getItem('users')) || [];
  const user = users.find(u => u.username === currentUser);
  if (!user || !user.borrowedBooks) {
    document.querySelector(".borrowed-list").innerHTML = `<p>You have not borrowed any books yet.</p>`;
    return;
  }

  const borrowed = user.borrowedBooks;
  console.log(borrowed);
  const list = document.querySelector(".borrowed-list");
  if (!list) return;

  list.innerHTML = "";
  if (borrowed.length === 0) {
    list.innerHTML = `<p>You have not borrowed any books yet.</p>`;
    return;
  }

  borrowed.forEach((book) => {
    const div = document.createElement("div");
    div.className = "book-card horizontal";
    console.log(book.cover);
    div.innerHTML = `
      <img src="${book.cover}" class="book-cover" />
      <div class="card-content">
        <h3>${book.title}</h3>
        <p><strong>Author:</strong> ${book.author}</p>
        <p><strong>Category:</strong> ${book.category}</p>
        <p><strong>Due Date:</strong> ${new Date(book.date).toLocaleDateString()}</p>
        <button class="cta-button return-btn">Return Book</button>
      </div>
    `;
    list.appendChild(div);
  });

  setupReturnButtons();
}

function setupReturnButtons() {
  document.querySelectorAll(".return-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const currentUser = localStorage.getItem('currentUser');
      if (!currentUser) {
        alert('Please login to return books.');
        window.location.href = 'login.html';
        return;
      }

      const card = e.target.closest(".book-card");
      const title = card.querySelector("h3")?.innerText.trim();

      let users = JSON.parse(localStorage.getItem('users')) || [];
      const userIndex = users.findIndex(u => u.username === currentUser);
      if (userIndex === -1) {
        alert('User not found.');
        return;
      }

      if (users[userIndex].borrowedBooks) {
        users[userIndex].borrowedBooks = users[userIndex].borrowedBooks.filter(b => b.title !== title);
      }

      localStorage.setItem('users', JSON.stringify(users));

      let unavailable = JSON.parse(localStorage.getItem("unavailableBooks") || "[]");
      unavailable = unavailable.filter(t => t !== title);
      localStorage.setItem("unavailableBooks", JSON.stringify(unavailable));

      card.remove();
      applyAvailabilityFromStorage();
    });
  });
}

function applyAvailabilityFromStorage() {
  const unavailable = JSON.parse(localStorage.getItem("unavailableBooks") || "[]");
  const availableOnly = document.getElementById("filter-available")?.checked || false;

  document.querySelectorAll(".book-card").forEach((card) => {
    const title = card.querySelector("h3")?.innerText.trim();
    const btn = card.querySelector(".cta-button");
    const statusSpan = card.querySelector("span");

    // If the book is unavailable
    if (unavailable.includes(title)) {
      if (availableOnly) {
        // Hide the book if "Show only available books" is checked
        card.style.display = "none";
      } else {
        // Show the book if the checkbox is unchecked
        card.style.display = "";
        
        if (statusSpan) {
          statusSpan.textContent = "Unavailable";
          statusSpan.classList.remove("available");
          statusSpan.classList.add("unavailable");
        }
        if (btn && btn.textContent.toLowerCase().includes("borrow")) {
          btn.textContent = "Unavailable";
          btn.disabled = true;
        }
      }
    } else {
      // For available books, ensure they are shown
      card.style.display = "";

      if (btn && btn.textContent.toLowerCase().includes("unavailable")) {
        btn.textContent = "Borrow Book";
        btn.disabled = false;
      }
    }
  });
}


// Handle book-details.html borrowing


// Logout handling
document.querySelectorAll('.logout').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
  });
});

