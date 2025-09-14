from django.urls import path
from . import views
from django.contrib.auth.views import LogoutView


urlpatterns = [
    path('', views.index, name='index'),
    path('add-book/', views.add_book, name='add-book'),
    path('admin-dashboard/', views.admin_dashboard, name='admin-dashboard'),
    path('book-details/<int:book_id>/', views.book_details, name='book-details'),    path('edit-book/<int:book_id>/', views.edit_book, name='edit-book'),
    path('login/', views.login, name='login'),
    path('signup/', views.signup, name='signup'),
    path('search-borrow/', views.search_borrow, name='search-borrow'),
    path('user-borrowed/', views.user_borrowed, name='user-borrowed'),
    path('delete-book/<int:book_id>/', views.delete_book, name='delete-book'),
    path('borrow/<int:book_id>/', views.borrow_book, name='borrow-book'),
    path('return/<int:book_id>/', views.return_book, name='return-book'),
    path('logout/', LogoutView.as_view(next_page='login'), name='logout'),
]
