// services/save-article.service.ts
import { Injectable } from '@angular/core';
import { Article } from './news.service';

@Injectable({
  providedIn: 'root'
})
export class SaveArticleService {
  private readonly SAVED_ARTICLES_KEY = 'saved_articles';

  saveArticle(article: Article): void {
    const savedArticles = this.getSavedArticles();
    
    // Vérifier si l'article est déjà sauvegardé
    const existingIndex = savedArticles.findIndex(a => a.url === article.url);
    
    if (existingIndex === -1) {
      savedArticles.unshift(article); // Ajouter au début
      localStorage.setItem(this.SAVED_ARTICLES_KEY, JSON.stringify(savedArticles));
    }
  }

  removeArticle(articleUrl: string): void {
    const savedArticles = this.getSavedArticles();
    const filteredArticles = savedArticles.filter(a => a.url !== articleUrl);
    localStorage.setItem(this.SAVED_ARTICLES_KEY, JSON.stringify(filteredArticles));
  }

  getSavedArticles(): Article[] {
    const saved = localStorage.getItem(this.SAVED_ARTICLES_KEY);
    return saved ? JSON.parse(saved) : [];
  }

  isArticleSaved(articleUrl: string): boolean {
    const savedArticles = this.getSavedArticles();
    return savedArticles.some(a => a.url === articleUrl);
  }
}