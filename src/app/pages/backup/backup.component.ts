import { Component, OnInit, Pipe, PipeTransform } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { HeaderComponent } from "../../Components/header/header.component";
import { Subscription } from 'rxjs';
import { TranslateService } from '../../services/translate.service';


// Pipe definition in the same file
@Pipe({
  name: 'stripHtml',
  standalone: true
})
export class StripHtmlPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    // Removes HTML tags and cleans spaces
    return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }
}
interface Article {
  title: string;
  description: string;
  thrilled: string;
  url: string;
  urlToImage: string;
  author: string;
  source: {
    name: string;
  };
  publishedAt: string;
}

@Component({
  selector: 'app-sauvegardes',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatSnackBarModule,
    MatDividerModule,
    StripHtmlPipe,
    MatProgressSpinnerModule,
    HeaderComponent
],
  templateUrl: './backup.component.html',
  styleUrl: './backup.component.css'
})
export class backupComponent implements OnInit {
  translations$: any;
  private subscription: Subscription | undefined;
  backups: Article[] = [];
  isLoading = true;
  langueExcute:string='';
  constructor(
    private router: Router,
    private snackBar: MatSnackBar,
    public translate: TranslateService
  ) {}

  ngOnInit(): void {
    this.translations$ = this.translate.translations$; // initialise après injection
  this.langueExcute = this.translate.getLanguage()
  this.translate.setLanguage(this.langueExcute);
  this.subscription = this.translations$.subscribe();
    this.loadBackups();
  }

  loadBackups(): void {
    setTimeout(() => {
      try {
        const backupsStorage = localStorage.getItem('sauvegardes');
        this.backups = backupsStorage ? JSON.parse(backupsStorage) : [];
      } catch (error) {
        console.error('Erreur chargement sauvegardes:', error);
        this.backups = [];
      }
      this.isLoading = false;
    }, 500);
  }

  ouvrirArticle(article: Article): void {
    // Store item for detail modal
    localStorage.setItem('currentArticle', JSON.stringify(article));
    this.router.navigate(['/article']);
  }

  ouvrirLienExterne(url: string, event: Event): void {
    event.stopPropagation();
    window.open(url, '_blank');
  }

  deleteBackup(article: Article, event: Event): void {
    event.stopPropagation();
    
    this.backups = this.backups.filter(a => a.url !== article.url);
    localStorage.setItem('sauvegardes', JSON.stringify(this.backups));
    
    this.snackBar.open('🗑️ Article supprimé des sauvegardes', 'Fermer', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  emptyBackups(): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer toutes vos sauvegardes ?')) {
      this.backups = [];
      localStorage.setItem('sauvegardes', JSON.stringify([]));
      
      this.snackBar.open('🗑️ Toutes les sauvegardes ont été supprimées', 'Fermer', {
        duration: 3000,
        panelClass: ['success-snackbar']
      });
    }
  }

  onImageError(event: Event, article: Article): void {
    const img = event.target as HTMLImageElement;
    img.src = '/assets/images/news-placeholder.jpg';
  }

  get nombreSauvegardes(): number {
    return this.backups.length;
  }
  retour(): void {
    this.router.navigate(['/home']);
  }
}