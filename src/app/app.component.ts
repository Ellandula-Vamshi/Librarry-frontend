import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Book } from './book.model';
import { BookService } from './book.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  books: Book[] = [];
  searchText = '';
  errorMessage = '';
  successMessage = '';

  bookForm: Book = {
    title: '',
    author: '',
    isbn: '',
    publishedYear: null
  };

  editingBookId: number | null = null;

  constructor(private bookService: BookService) {}

  ngOnInit(): void {
    this.loadBooks();
  }

  loadBooks(): void {
    this.bookService.getBooks(this.searchText).subscribe({
      next: books => this.books = books,
      error: () => this.errorMessage = 'Failed to load books'
    });
  }

  searchBooks(): void {
    this.loadBooks();
  }

  clearSearch(): void {
    this.searchText = '';
    this.loadBooks();
  }

  saveBook(): void {
    this.clearMessages();

    if (!this.bookForm.title.trim() || !this.bookForm.author.trim()) {
      this.errorMessage = 'Title and author are required';
      return;
    }

    if (this.editingBookId) {
      this.bookService.updateBook(this.editingBookId, this.bookForm).subscribe({
        next: () => {
          this.successMessage = 'Book updated successfully';
          this.resetForm();
          this.loadBooks();
        },
        error: () => this.errorMessage = 'Failed to update book'
      });
    } else {
      this.bookService.addBook(this.bookForm).subscribe({
        next: () => {
          this.successMessage = 'Book added successfully';
          this.resetForm();
          this.loadBooks();
        },
        error: () => this.errorMessage = 'Failed to add book'
      });
    }
  }

  editBook(book: Book): void {
    this.editingBookId = book.id ?? null;
    this.bookForm = { ...book };
    this.clearMessages();
  }

  deleteBook(id?: number): void {
    if (!id) return;

    const confirmed = confirm('Are you sure you want to delete this book?');
    if (!confirmed) return;

    this.bookService.deleteBook(id).subscribe({
      next: () => {
        this.successMessage = 'Book deleted successfully';
        this.loadBooks();
      },
      error: () => this.errorMessage = 'Failed to delete book'
    });
  }

  resetForm(): void {
    this.bookForm = {
      title: '',
      author: '',
      isbn: '',
      publishedYear: null
    };
    this.editingBookId = null;
  }

  private clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }
}
