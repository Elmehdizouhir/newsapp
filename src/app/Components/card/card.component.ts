import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Article } from '../../services/news.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-card',
  imports: [CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
  RouterModule],
  templateUrl: './card.component.html',
  styleUrl: './card.component.css'
})
export class CardComponent {
  constructor(private router: Router) {}
@Input() articles: Article[] = [];
  @Output() openArticle = new EventEmitter<string>();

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
openModal(article: any) {
  localStorage.setItem('currentArticle', JSON.stringify(article));
  this.router.navigate(['/modal']);
}

  sauvegarder(article: any) {
    let sauvegardes = JSON.parse(localStorage.getItem('sauvegardes') || '[]');

    // Vérifier si l'article existe déjà (ex: basé sur le titre ou l'URL)
    const existe = sauvegardes.some((a: any) => a.url === article.url);

    if (!existe) {
      sauvegardes.push(article);
      localStorage.setItem('sauvegardes', JSON.stringify(sauvegardes));
      alert('✅ Article sauvegardé en local');
    } else {
      alert('⚠️ Article déjà sauvegardé');
    }
  }
}
