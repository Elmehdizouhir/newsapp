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


// Définition du pipe dans le même fichier
@Pipe({
  name: 'stripHtml',
  standalone: true
})
export class StripHtmlPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    // Supprime les balises HTML et nettoie les espaces
    return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }
}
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
  templateUrl: './sauvegarde.component.html',
  styleUrl: './sauvegarde.component.css'
})
export class SauvegardeComponent implements OnInit {
  
  sauvegardes: Article[] = [];
  isLoading = true;

  constructor(
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.chargerSauvegardes();
  }

  chargerSauvegardes(): void {
    setTimeout(() => {
      try {
        const sauvegardesStorage = localStorage.getItem('sauvegardes');
        this.sauvegardes = sauvegardesStorage ? JSON.parse(sauvegardesStorage) : [];
      } catch (error) {
        console.error('Erreur chargement sauvegardes:', error);
        this.sauvegardes = [];
      }
      this.isLoading = false;
    }, 500);
  }

  ouvrirArticle(article: Article): void {
    // Stocker l'article pour le modal de détail
    localStorage.setItem('currentArticle', JSON.stringify(article));
    this.router.navigate(['/article']);
  }

  ouvrirLienExterne(url: string, event: Event): void {
    event.stopPropagation();
    window.open(url, '_blank');
  }

  supprimerSauvegarde(article: Article, event: Event): void {
    event.stopPropagation();
    
    this.sauvegardes = this.sauvegardes.filter(a => a.url !== article.url);
    localStorage.setItem('sauvegardes', JSON.stringify(this.sauvegardes));
    
    this.snackBar.open('🗑️ Article supprimé des sauvegardes', 'Fermer', {
      duration: 3000,
      panelClass: ['success-snackbar']
    });
  }

  viderSauvegardes(): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer toutes vos sauvegardes ?')) {
      this.sauvegardes = [];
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
    return this.sauvegardes.length;
  }
  retour(): void {
    this.router.navigate(['/home']);
  }
}