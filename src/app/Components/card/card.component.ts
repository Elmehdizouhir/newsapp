import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Article } from '../../services/news.service';
import { Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { TranslateService } from '../../services/translate.service';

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
  translations$: any;
  langueExcute:string='';
  private subscription: Subscription | undefined;
  constructor(private router: Router,public translate: TranslateService) {}
@Input() articles: Article[] = [];
  @Output() openArticle = new EventEmitter<string>();

  ngOnInit() {
    this.translations$ = this.translate.translations$; // initialise après injection
    this.langueExcute = this.translate.getLanguage()
  this.translate.setLanguage(this.langueExcute);
    
     this.subscription = this.translations$.subscribe();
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
openModal(article: any) {
  localStorage.setItem('currentArticle', JSON.stringify(article));
  this.router.navigate(['/modal']);
}

  toSafeguard(article: any) {
    let sauvegardes = JSON.parse(localStorage.getItem('sauvegardes') || '[]');

    // Check if the article already exists (eg based on title or URL)
    const existe = sauvegardes.some((a: any) => a.url === article.url);

    if (!existe) {
      sauvegardes.push(article);
      localStorage.setItem('sauvegardes', JSON.stringify(sauvegardes));
      alert('✅ Article sauvegardé en local');
    } else {
      alert('⚠️ Article déjà sauvegardé');
    }
  }

  ngOnDestroy() {
    
    if (this.subscription) this.subscription.unsubscribe();
  }
}
