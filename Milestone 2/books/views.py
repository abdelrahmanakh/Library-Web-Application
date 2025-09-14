from django.http import HttpResponse, JsonResponse
from django.shortcuts import render, redirect
from django.views.decorators.csrf import csrf_exempt
from .form import AddBookForm, SignUpForm, LoginForm, EditBookForm
from .models import Book
from django.db import models
from django.shortcuts import get_object_or_404
from django.contrib.auth import authenticate, login as auth_login
from django.contrib import messages
from django.contrib.auth.decorators import login_required
@login_required
def add_book(request):
    # Check if user is admin
    if request.user.user_type != "admin":
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            return JsonResponse({
                'success': False,
                'message': 'You do not have permission to add books'
            })
        return redirect('search-borrow')
    
    if request.method == 'POST':
        form = AddBookForm(request.POST)
        if form.is_valid():
            # Create a new book
            book = Book.objects.create(
                title=form.cleaned_data['title'],
                author=form.cleaned_data['author'],
                category=form.cleaned_data['category'],
                cover=form.cleaned_data['cover'],
                description=form.cleaned_data['description'],
                status='available'
            )
            
            # Check if this is an AJAX request
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                return JsonResponse({
                    'success': True,
                    'message': f'Book "{book.title}" has been added successfully!',
                    'book_id': book.id
                })
            else:
                # For regular form submissions, redirect as before
                return redirect('admin-dashboard')
        else:
            # Form validation errors
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                errors = {field: errors[0] for field, errors in form.errors.items()}
                return JsonResponse({
                    'success': False,
                    'message': 'Please correct the errors below.',
                    'errors': errors
                })
    else:
        form = AddBookForm()
    return render(request, 'add-book.html', {'form': form})

@login_required
def admin_dashboard(request):
    if request.user.user_type != "admin":
        return redirect('search-borrow')
    books = Book.objects.all()
    return render(request, 'admin-dashboard.html', {'books': books})

def book_details(request, book_id):
    book = get_object_or_404(Book, id=book_id)
    return render(request, 'book-details.html', {'book': book})

@login_required
def edit_book(request, book_id):
    if request.user.user_type != "admin":
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            return JsonResponse({
                'success': False,
                'message': 'You do not have permission to edit books'
            })
        return redirect('search-borrow')
    
    book = get_object_or_404(Book, id=book_id)
    old_status = book.status  # Store the original status for comparison
    
    if request.method == 'POST':
        form = EditBookForm(request.POST)
        if form.is_valid():
            # Update the book with form data
            book.title = form.cleaned_data['title']
            book.author = form.cleaned_data['author']
            book.category = form.cleaned_data['category']
            book.cover = form.cleaned_data['cover']
            book.description = form.cleaned_data['description']
            new_status = form.cleaned_data['status']
            
            # Check if status has changed to unavailable
            if  new_status == 'available':
                # Remove this book from all users' borrowed books
                from django.contrib.auth import get_user_model
                User = get_user_model()
                users_with_borrowed_books = User.objects.filter(borrowed_books=book)

                for user in users_with_borrowed_books:
                    user.borrowed_books.remove(book)
                    user.save()

                        
            book.status = new_status
            book.save()
            
            # Check if this is an AJAX request
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                return JsonResponse({
                    'success': True,
                    'message': f'Book "{book.title}" has been updated successfully!',
                    'book': {
                        'id': book.id,
                        'title': book.title,
                        'author': book.author,
                        'category': book.category,
                        'status': book.status,
                        'cover': book.cover,
                        'description': book.description
                    },
                    'status_changed': old_status != new_status
                })
            else:
                # For regular form submissions, redirect as before
                return redirect('admin-dashboard')
        else:
            # Form validation errors
            if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
                errors = {field: errors[0] for field, errors in form.errors.items()}
                return JsonResponse({
                    'success': False,
                    'message': 'Please correct the errors below.',
                    'errors': errors
                })
    else:
        # Initialize the form with the current book data
        form = EditBookForm(initial={
            'title': book.title,
            'author': book.author,
            'category': book.category,
            'cover': book.cover,
            'description': book.description,
            'status': book.status
        })
    
    return render(request, 'edit-book.html', {'form': form, 'book': book})


def index(request):
    return render(request, 'index.html')


def login(request):
    form = LoginForm(request.POST or None)
    if request.method == "POST":
        if form.is_valid():
            username_or_email = form.cleaned_data['username_or_email']
            password = form.cleaned_data['password']
            user = authenticate(request, username=username_or_email, password=password)
            if user is None:
                from .models import User
                try:
                    user_obj = User.objects.get(email=username_or_email)
                    user = authenticate(request, username=user_obj.username, password=password)
                except User.DoesNotExist:
                    user = None
            if user is not None:
                auth_login(request, user)
                if user.user_type == "admin":
                    return redirect('admin-dashboard')
                else:
                    return redirect('search-borrow')
            else:
                messages.error(request, "Invalid username/email or password")
                return render(request, 'login.html', {'form': form})
    return render(request, 'login.html', {'form': form})
@login_required
def search_borrow(request):
    if request.user.user_type == "admin":
        return redirect('admin-dashboard')
    
    query = request.GET.get('q', '')
    available_only = request.GET.get('available_only')
    is_ajax = request.headers.get('X-Requested-With') == 'XMLHttpRequest' or request.GET.get('ajax') == '1'
    
    books = Book.objects.all()
    if query:
        books = books.filter(
            models.Q(title__icontains=query) |
            models.Q(author__icontains=query) |
            models.Q(category__icontains=query)
        )
    if available_only:
        books = books.filter(status='available')
    
    if is_ajax:
        # Return JSON response for AJAX requests
        books_data = []
        for book in books:
            books_data.append({
                'id': book.id,
                'title': book.title,
                'author': book.author,
                'category': book.category,
                'cover': book.cover,
                'status': book.status,
                'description': book.description
            })
        return JsonResponse({'books': books_data})
    else:
        # Return normal HTML response for regular requests
        return render(request, 'search-borrow.html', {'books': books, 'query': query})
def signup(request):
    if request.method == "POST":
        form = SignUpForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.set_password(form.cleaned_data['password'])
            user.save()
            auth_login(request, user)
            if user.user_type == "user":
                return redirect('search-borrow')
            else:
                return redirect('admin-dashboard')
    else:
        form = SignUpForm()
    return render(request, 'signup.html', {'form': form})

@login_required
def user_borrowed(request):
    if request.user.user_type == "admin":
        return redirect('admin-dashboard')
    user = request.user
    borrowed_books = user.borrowed_books.all()  # Assuming a ManyToManyField named borrowed_books

    if request.method == "POST":
        book_id = request.POST.get("return_book_id")
        if book_id:
            book = Book.objects.get(id=book_id)
            user.borrowed_books.remove(book)
            book.status = "available"
            book.save()
            messages.success(request, f'You have returned "{book.title}".')
        return redirect('user-borrowed')

    return render(request, 'user-borrowed.html', {'borrowed_books': borrowed_books})

@login_required
def delete_book(request, book_id):
    # Check if user is admin
    if request.user.user_type != "admin":
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            return JsonResponse({
                'success': False,
                'message': 'You do not have permission to delete books'
            })
        return redirect('search-borrow')
    
    book = get_object_or_404(Book, id=book_id)
    book_title = book.title  # Save title before deletion
    
    try:
        book.delete()
        
        # Check if this is an AJAX request
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            return JsonResponse({
                'success': True,
                'message': f'Book "{book_title}" has been deleted successfully!'
            })
        else:
            # For regular requests, redirect as before
            return redirect('admin-dashboard')
            
    except Exception as e:
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            return JsonResponse({
                'success': False,
                'message': f'Error deleting book: {str(e)}'
            })
        
        # For non-AJAX requests, redirect with error
        return redirect('admin-dashboard')
@login_required
def borrow_book(request, book_id):
    if request.user.user_type == "admin":
        if request.headers.get('x-requested-with') == 'XMLHttpRequest':
            return JsonResponse({'success': False, 'message': 'Admins cannot borrow books.'}, status=403)
        return redirect('admin-dashboard')
    book = get_object_or_404(Book, id=book_id)
    user = request.user
    if book.status == 'available':
        book.status = 'unavailable'
        book.save()
        user.borrowed_books.add(book)
        user.save()
        if request.headers.get('x-requested-with') == 'XMLHttpRequest':
            return JsonResponse({'success': True, 'message': f'You have borrowed "{book.title}".'})
        messages.success(request, f'You have borrowed "{book.title}".')
    else:
        if request.headers.get('x-requested-with') == 'XMLHttpRequest':
            return JsonResponse({'success': False, 'message': 'This book is not available.'})
        messages.error(request, 'This book is not available.')
    return redirect('search-borrow')

@login_required
def return_book(request, book_id):
    if request.user.user_type == "admin":
        if request.headers.get('x-requested-with') == 'XMLHttpRequest':
            return JsonResponse({'success': False, 'message': 'Admins cannot return books.'}, status=403)
        return redirect('admin-dashboard')
    book = get_object_or_404(Book, id=book_id)
    user = request.user
    if book in user.borrowed_books.all():
        user.borrowed_books.remove(book)
        book.status = 'available'
        book.save()
        if request.headers.get('x-requested-with') == 'XMLHttpRequest':
            return JsonResponse({'success': True, 'message': f'You have returned "{book.title}".'})
        messages.success(request, f'You have returned "{book.title}".')
    else:
        if request.headers.get('x-requested-with') == 'XMLHttpRequest':
            return JsonResponse({'success': False, 'message': 'You have not borrowed this book.'})
        messages.error(request, 'You have not borrowed this book.')
    return redirect('user-borrowed')
