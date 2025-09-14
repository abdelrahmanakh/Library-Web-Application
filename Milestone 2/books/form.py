from django import forms
from .models import User, Book

class SignUpForm(forms.ModelForm):
    password = forms.CharField(
        widget=forms.PasswordInput(attrs={'placeholder': 'At least 8 characters'}),
        min_length=8
    )
    confirm_password = forms.CharField(
        widget=forms.PasswordInput(attrs={'placeholder': 'Re-enter your password'}),
        label="Confirm Password"
    )
    username = forms.CharField(
        widget=forms.TextInput(attrs={'placeholder': 'e.g. totoro_fan'})
    )
    email = forms.EmailField(
        widget=forms.EmailInput(attrs={'placeholder': 'e.g. totoro@example.com'})
    )

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'confirm_password', 'user_type']

    def clean(self):
        cleaned_data = super().clean()
        password = cleaned_data.get("password")
        confirm_password = cleaned_data.get("confirm_password")
        if password and confirm_password and password != confirm_password:
            self.add_error('confirm_password', "Passwords do not match.")
        return cleaned_data

class AddBookForm(forms.Form):
    title = forms.CharField(
        max_length=200,
        label="Book Title",
        widget=forms.TextInput(attrs={'placeholder': 'e.g. Spirited Away'})
    )
    author = forms.CharField(
        max_length=200,
        widget=forms.TextInput(attrs={'placeholder': 'e.g. Hayao Miyazaki'})
    )
    category = forms.CharField(
        max_length=100,
        widget=forms.TextInput(attrs={'placeholder': 'e.g. Fantasy'})
    )
    cover = forms.CharField(
        label="Cover URI",
        required=True,
        widget=forms.TextInput(attrs={'placeholder': 'http://www.example.com/example.jpg'})
    )
    description = forms.CharField(
        widget=forms.Textarea(attrs={'placeholder': 'Write a short description...'})
    )

class LoginForm(forms.Form):
    username_or_email = forms.CharField(
        label="Username or Email",
        widget=forms.TextInput(attrs={
            'placeholder': 'Enter your username or email',
            'id': 'login-username'
        })
    )
    password = forms.CharField(
        label="Password",
        widget=forms.PasswordInput(attrs={
            'placeholder': 'Enter your password',
            'id': 'login-password'
        })
    )

class EditBookForm(forms.Form):
    title = forms.CharField(
        max_length=200,
        label="Book Title",
        widget=forms.TextInput(attrs={'placeholder': 'e.g. Spirited Away'})
    )
    author = forms.CharField(
        max_length=200,
        widget=forms.TextInput(attrs={'placeholder': 'e.g. Hayao Miyazaki'})
    )
    category = forms.CharField(
        max_length=100,
        widget=forms.TextInput(attrs={'placeholder': 'e.g. Fantasy'})
    )
    cover = forms.CharField(
        label="Cover URI",
        required=True,
        widget=forms.TextInput(attrs={'placeholder': 'http://www.example.com/example.jpg'})
    )
    description = forms.CharField(
        widget=forms.Textarea(attrs={'placeholder': 'Write a short description...'})
    )
    status = forms.ChoiceField(
        choices=Book.STATUS_CHOICES,
        widget=forms.Select()
    )