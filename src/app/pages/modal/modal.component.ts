import { Component, EventEmitter, OnInit, Output, Pipe, PipeTransform } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HeaderComponent } from "../../Components/header/header.component";
import { MatCardModule } from "@angular/material/card";

// Pipe dans un fichier séparé
// Pipe défini dans le même fichier
@Pipe({
  name: 'stripHtml',
  standalone: true
})
export class StripHtmlPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }
}
// Interface pour typer l'article
interface Article {
  title: string;
  description: string;
  content: string;
  url: string;
  urlToImage: string;
  author: string;
  source: {
    name: string;
  };
  publishedAt: string;
}

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [
    HeaderComponent,
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatCardModule,
    StripHtmlPipe // Import du pipe
  ],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css'
})
export class ModalComponent implements OnInit {
  
  article: Article | null = null;
  isLoading = true;
  
  @Output() openArticle = new EventEmitter<string>();

  constructor(
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // Simuler un chargement
    setTimeout(() => {
      this.loadArticle();
    }, 300);
  }

  private loadArticle(): void {
    const articleFromStorage = localStorage.getItem('currentArticle');
    
    if (articleFromStorage) {
      try {
        this.article = JSON.parse(articleFromStorage);
      } catch (error) {
        console.error('Erreur parsing article:', error);
        this.showError('Erreur de chargement de l\'article');
        this.redirectToHome();
      }
    } else {
      console.error('Aucun article reçu');
      this.showError('Aucun article trouvé');
      this.redirectToHome();
    }
    
    this.isLoading = false;
  }

  ouvrirArticle(): void {
    if (this.article?.url) {
      window.open(this.article.url, '_blank');
      this.openArticle.emit(this.article.url);
    }
  }

  sauvegarder(): void {
    if (!this.article) return;

    let sauvegardes: Article[] = JSON.parse(localStorage.getItem('sauvegardes') || '[]');
    
    const dejaSauvegarde = sauvegardes.some((a: Article) => a.url === this.article!.url);
    
    if (!dejaSauvegarde) {
      sauvegardes.push(this.article);
      localStorage.setItem('sauvegardes', JSON.stringify(sauvegardes));
      this.showSuccess('✅ Article sauvegardé avec succès');
    } else {
      this.showWarning('⚠️ Cet article est déjà sauvegardé');
    }
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  private showWarning(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      panelClass: ['warning-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 5000,
      panelClass: ['error-snackbar']
    });
  }

  private redirectToHome(): void {
    setTimeout(() => {
      this.router.navigate(['/home']);
    }, 2000);
  }

  retour(): void {
    this.router.navigate(['/home']);
  }

  // Gestion des images manquantes
  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = '/assets/images/news-placeholder.jpg';
  }
}