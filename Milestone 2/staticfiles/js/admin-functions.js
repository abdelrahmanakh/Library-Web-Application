document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname;

  const booksKey = "allBooks";

  function getBooks() {
    return JSON.parse(localStorage.getItem(booksKey) || "[]");
  }

  function saveBooks(books) {
    localStorage.setItem(booksKey, JSON.stringify(books));
  }

  // Admin Dashboard page
  if (path.includes("/admin-dashboard/")) {
    const tableBody = document.querySelector("#book-table tbody");
    const books = getBooks();

    function renderBooks() {
      const unavailable = JSON.parse(localStorage.getItem("unavailableBooks") || "[]");
      tableBody.innerHTML = "";
      if (books.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No books available.</td></tr>`;
        return;
      }

      books.forEach((book) => {
        const isUnavailable = unavailable.includes(book.title);
        const status = isUnavailable ? "Unavailable" : "Available";
        
        const row = document.createElement("tr");
        row.innerHTML = `
          <td><img src="${book.cover}" alt="Cover" style="width:50px;height:75px;"></td>
          <td>${book.title}</td>
          <td>${book.author}</td>
          <td>${book.category}</td>
          <td>${book.description}</td>
          <td><span class="${isUnavailable ? 'unavailable' : 'available'}">${status}</span></td>
          <td>
            <button class="cta-button edit-btn" data-id="${book.id}">Edit</button>
            <button class="cta-button delete-btn" data-id="${book.id}">Delete</button>
          </td>
        `;
        tableBody.appendChild(row);
      });

      setupActions();
    }

    function setupActions() {
      document.querySelectorAll(".edit-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const id = e.target.getAttribute("data-id");
          localStorage.setItem("editBookId", id);
          window.location.href = "/edit-book/";
        });
      });

      document.querySelectorAll(".delete-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          const id = e.target.getAttribute("data-id");
          const index = books.findIndex(b => b.id === id);
          if (index !== -1) {
            books.splice(index, 1);
            saveBooks(books);
            renderBooks();
          }
        });
      });
    }

    renderBooks();
  }

  
  // Add Book page
  if (path.includes("/add-book/")) {
    
    const form = document.querySelector(".signup-form");

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const id = document.getElementById("book-id").value.trim();
      const title = document.getElementById("book-title").value.trim();
      const author = document.getElementById("author").value.trim();
      const category = document.getElementById("category").value.trim();
      const cover = document.getElementById("book-cover").value.trim();
      const description = document.getElementById("description").value.trim();
      const status = "available";

      if (!id || !title || !author || !category || !cover || !description) {
        alert("Please fill all fields!");
        return;
      }

      const books = getBooks();

      if (books.some(b => b.id === id)) {
        alert("Book ID must be unique!");
        return;
      }
      
      books.push({ id, title, author, category, cover, description, status });
      saveBooks(books);
      console.log("Form submitted");
      window.location.href = "/admin-dashboard/";
    });
  }

  // Edit Book page
  if (path.includes("/edit-book/")) {
    const form = document.querySelector(".signup-form");
    const idField = document.getElementById("book-id");
    const titleField = document.getElementById("book-title");
    const authorField = document.getElementById("author");
    const categoryField = document.getElementById("category");
    const coverField = document.getElementById("book-cover");
    const descriptionField = document.getElementById("description");

    const books = getBooks();
    const editId = localStorage.getItem("editBookId");

    const book = books.find(b => b.id === editId);

    if (book) {
      idField.value = book.id;
      titleField.value = book.title;
      authorField.value = book.author;
      categoryField.value = book.category;
      coverField.value = book.cover;
      descriptionField.value = book.description;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const index = books.findIndex(b => b.id === editId);
      if (index !== -1) {
        books[index].title = titleField.value.trim();
        books[index].author = authorField.value.trim();
        books[index].category = categoryField.value.trim();
        books[index].cover = coverField.value.trim();
        books[index].description = descriptionField.value.trim();

        saveBooks(books);

        document.querySelector(".form-message.success").style.display = "block";

        setTimeout(() => {
          window.location.href = "/admin-dashboard/";
        }, 1500);
      }
    });
  }
});
