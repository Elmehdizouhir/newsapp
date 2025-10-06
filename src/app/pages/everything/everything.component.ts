// pages/everything/everything.component.ts
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CardComponent } from '../../Components/card/card.component';
import { NewsService, EverythingParams, Article } from '../../services/news.service';
import { AuthService } from '../../services/auth.service';
import { HeaderComponent } from "../../Components/header/header.component";
import { MatChipsModule } from '@angular/material/chips';
import { TranslateService } from '../../services/translate.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-everything',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatChipsModule,
    CardComponent,
    HeaderComponent,
    
    
],
schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './everything.component.html',
  styleUrls: ['./everything.component.css']
})
export class EverythingComponent implements OnInit {
  
  fromDate: Date | null = null;
  toDate: Date | null = null;
  selectedLanguage: string = 'fr';
  selectedSource: string[] = [];
  sourceChips: { id: string; name: string }[] = [];
  searchQuery: string = '';
  selectedSortBy: string = 'publishedAt';
  
  articles: Article[] = [];
  isLoading: boolean = false;
  currentPage: number = 1;
  totalResults: number = 0;
  pageSize: number = 12;
  hasSearched: boolean = false;
  langueExcute : string='';
  translations$: any;
  private subscription: Subscription | undefined;
  
  languages = [
    { value: 'fr', label: 'Français' },
    { value: 'en', label: 'English' },
    { value: 'de', label: 'Deutsch' },
    { value: 'es', label: 'Español' },
    { value: 'it', label: 'Italiano' },
    { value: 'pt', label: 'Português' },
    { value: 'ru', label: 'Русский' },
    { value: 'ar', label: 'العربية' },
    { value: 'zh', label: '中文' },
    { value: 'ja', label: '日本語' }
  ];
  // List of available sources (example)
  sources = [
    { id: 'bbc-news', name: 'BBC News' },
    { id: 'cnn', name: 'CNN' },
    { id: 'le-monde', name: 'Le Monde' },
    { id: 'techcrunch', name: 'TechCrunch' },
    { id: 'ign', name: 'IGN' },
    { id: 'polygon', name: 'Polygon' },
    { id: 'cnbc', name: 'CNBC' }
  ];

  sortOptions = [
    { value: 'relevancy', label: 'Pertinence' },
    { value: 'popularity', label: 'Popularité' },
    { value: 'publishedAt', label: 'Date de publication' }
  ];

  constructor(
    private newsService: NewsService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    public translate: TranslateService
  ) {}

  ngOnInit() {
    // Optional: Load default items on load
    this.translations$ = this.translate.translations$; // initialise après injection
    this.langueExcute = this.translate.getLanguage()
  this.translate.setLanguage(this.langueExcute);
  this.subscription = this.translations$.subscribe();
  }

  onSearch() {
  // if (!this.searchQuery.trim() && this.selectedSource.length === 0) {
  //   this.snackBar.open('Veuillez saisir un terme de recherche ou sélectionner une source', 'Fermer', { duration: 3000 });
  //   return;
  // }

  if (!this.authService.isLoggedIn()) {
    this.snackBar.open('Veuillez vous connecter pour effectuer une recherche', 'Fermer', { duration: 3000 });
    return;
  }

  this.currentPage = 1;
  this.hasSearched = true;
 this.onSourceChange(); // ✅ Update chips
  if (this.searchQuery.trim() && this.selectedSource.length > 0) {
    // If both are present, you can decide: merge or prioritize search
    this.performSearch(); // priority to research
  } else if (this.searchQuery.trim()) {
    this.performSearch();
  } else if (this.selectedSource.length) {
    this.onGetHeadlinesBySource();
  }
}

onGetHeadlinesBySource() {
  this.isLoading = true;
  this.articles = [];
  const params = {
    sources: this.selectedSource,
    page: this.currentPage,
    pageSize: this.pageSize
  };
  this.newsService.getTopHeadlinesSources(params).subscribe({
    next: (response) => {
      this.isLoading = false;
      if (response.status === 'ok') {
        this.articles = response.articles;
        this.totalResults = response.totalResults;
      }
    },
    error: (err) => {
      this.isLoading = false;
      console.error('Erreur:', err);
      this.snackBar.open('Erreur lors du chargement des actualités', 'Fermer', { duration: 3000 });
    }
  });
}



  performSearch() {
    this.isLoading = true;
    this.articles = [];
    this.hasSearched = true;

    const params: EverythingParams = {
      q: this.searchQuery,
      page: this.currentPage,
      pageSize: this.pageSize,
      language: this.selectedLanguage,
      source: this.selectedSource.length ? this.selectedSource : undefined,
      sortBy: this.selectedSortBy
    };

    // Format dates
    if (this.fromDate) {
      params.from = this.formatDateForAPI(this.fromDate);
    }
    if (this.toDate) {
      params.to = this.formatDateForAPI(this.toDate);
    }

    this.newsService.getEverything(params).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.status === 'ok') {
          this.articles = response.articles;
          this.totalResults = response.totalResults;
        } else {
          this.showError('Erreur lors de la recherche');
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Search error:', error);
        this.showError('Erreur de recherche: ' + error.message);
      }
    });
  }

  onOpenArticle(url: string) {
    window.open(url, '_blank');
  }
  

private fetchArticles() {
  if (this.searchQuery.trim()) {
    this.performSearch();
  } else if (this.selectedSource.length) {
    this.onGetHeadlinesBySource();
  }
}

nextPage() {
  if (this.hasNextPage()) {
    this.currentPage++;
    this.fetchArticles();
    this.scrollToTop();
  }
}

previousPage() {
  if (this.hasPreviousPage()) {
    this.currentPage--;
    this.fetchArticles();
    this.scrollToTop();
  }
}



  hasNextPage(): boolean {
    return this.currentPage * this.pageSize < this.totalResults;
  }

  hasPreviousPage(): boolean {
    return this.currentPage > 1;
  }

  getTotalPages(): number {
    return Math.ceil(this.totalResults / this.pageSize);
  }

  onClearFilters() {
    this.searchQuery = '';
    this.fromDate = null;
    this.toDate = null;
    this.selectedLanguage = 'fr';
    this.selectedSortBy = 'publishedAt';
    this.articles = [];
    this.hasSearched = false;
    this.totalResults = 0;
    this.currentPage = 1;
    this.sourceChips = []; // ✅ Reset chips
    this.selectedSource=[]
  }

  private formatDateForAPI(date: Date): string {
    return date.toISOString().split('T')[0]; // Format YYYY-MM-DD
  }

  private showError(message: string) {
    this.snackBar.open(message, 'Fermer', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }

  private scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Validation of dates
  get minToDate(): Date | null {
    return this.fromDate ? new Date(this.fromDate) : null;
  }

  get maxFromDate(): Date | null {
    return this.toDate ? new Date(this.toDate) : null;
  }
  
  removeSource(id: string) {
  this.selectedSource = this.selectedSource.filter(s => s !== id);
  this.onSourceChange();
}
onSourceChange() {
  this.sourceChips = this.sources.filter(s => this.selectedSource.includes(s.id));
}

}