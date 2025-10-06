import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';
import { NewsService, Article, NewsResponse } from '../../services/news.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { HeaderComponent } from "../../Components/header/header.component";
import { CardComponent } from "../../Components/card/card.component";
import { TranslateService } from '../../services/translate.service';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    HttpClientModule,
    MatSnackBarModule, HeaderComponent, CardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit, OnDestroy {
  articles: Article[] = [];
  isLoading: boolean = false;
  currentPage: number = 1;
  totalResults: number = 0;
  pageSize: number = 12;
  
  currentCountry: string = 'fr';
  currentCategory: string = 'general';
  translations$: any;
  langueExcute:string='';
  private subscription: Subscription | undefined;
  private newsSubscription: Subscription | undefined;

  constructor(
    private newsService: NewsService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private router: Router
    ,public translate: TranslateService
    
  ) {this.translations$ = this.translate.translations$;}

  ngOnInit() {
    this.translations$ = this.translate.translations$; // initialise après injection
     this.langueExcute = this.translate.getLanguage()
  this.translate.setLanguage(this.langueExcute);
  if (!this.authService.isLoggedIn()) {
    this.router.navigate(['']);
    return;
  }
  
    // tu peux t'abonner si besoin
    this.subscription = this.translations$.subscribe();
    this.loadArticles();
 
}


  loadArticles() {
    if (!this.authService.isLoggedIn()) {
      this.snackBar.open('Veuillez vous connecter pour voir les actualités', 'Fermer', {
        duration: 3000
      });
      return;
    }

    this.isLoading = true;
    this.articles = [];

    this.newsSubscription = this.newsService.getTopHeadlines(
      this.currentCountry,
      this.currentCategory,
      this.currentPage,
      this.pageSize
    ).subscribe({
      next: (response: NewsResponse) => {
        this.isLoading = false;
        if (response.status === 'ok') {
          this.articles = response.articles;
          this.totalResults = response.totalResults;
        } else {
          this.showError('Erreur lors du chargement des articles');
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error loading articles:', error);
        this.showError('Erreur de chargement des actualités');
      }
    });
  }

  onCountryChanged(country: string){
    this.currentCountry = country;
    this.loadArticles();
  }

  onCategoryChanged(category: string) {
    this.currentCategory = category;
    this.loadArticles();
  }

  onRefreshClicked() {
    this.loadArticles();
  }

  nextPage() {
    if (this.hasNextPage()) {
      this.currentPage++;
      this.loadArticles();
      this.scrollToTop();
    }
  }

  previousPage() {
    if (this.hasPreviousPage()) {
      this.currentPage--;
      this.loadArticles();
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

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  openArticle(url: string) {
    window.open(url, '_blank');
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

  ngOnDestroy() {
    if (this.newsSubscription) {
      this.newsSubscription.unsubscribe();
    }
    if (this.subscription) this.subscription.unsubscribe();
  }
}

