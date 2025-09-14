document.addEventListener("DOMContentLoaded", () => {
    // Get the book ID from the URL
    const urlParams = new URLSearchParams(window.location.search);
    const bookId = urlParams.get("id");
  
    if (!bookId) {
      alert("Book ID is missing.");
      window.location.href = "search-book.html"; // Redirect to the search page if no ID is found
      return;
    }
  
    // Get books from localStorage (or any other source you use for your data)
    const books = JSON.parse(localStorage.getItem("allBooks") || "[]");
    const book = books.find(b => b.id === bookId);
    console.log(book); // Check the book object structure
  
    if (!book) {
      alert("Book not found.");
      window.location.href = "search-borrow.html"; // Redirect to the search page if book is not found
      return;
    }
  
    // Populate the book details on the page using IDs from the HTML
    const bookCover = document.querySelector("#detail-cover");
    const bookTitle = document.querySelector("#detail-title");
    const bookAuthor = document.querySelector("#detail-author");
    const bookCategory = document.querySelector("#detail-category");
    const bookDescription = document.querySelector("#detail-description");
    const bookStatus = document.querySelector("#detail-status");
  
    // Set the book details in the HTML elements
    bookCover.src = book.cover;
    bookCover.alt = `${book.title} Cover`;
    bookTitle.innerText = book.title;
    bookAuthor.innerText = book.author;
    bookCategory.innerText = book.category;
    bookDescription.innerText = book.description;
  
    // Optionally, you can add the status information here as well
    const unavailable = JSON.parse(localStorage.getItem("unavailableBooks") || "[]");
    const isUnavailable = unavailable.includes(book.title);
    bookStatus.innerHTML = isUnavailable
      ? "<span class='unavailable'>Unavailable</span>"
      : "<span class='available'>Available</span>";
  });
  