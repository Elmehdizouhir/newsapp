import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TranslateService {
  private translations: any = {};
  private translationsSubject = new BehaviorSubject<any>(null);
  translations$ = this.translationsSubject.asObservable();
  private currentLang : string="fr";

  constructor(private http: HttpClient) {}

  // Charge la langue et notifie les abonnés
  setLanguage(lang: string) {
    this.currentLang = lang;
    this.http.get(`/assets/i18n/${lang}.json`).subscribe(res => {
      this.translations = res;
      this.translationsSubject.next(res);
    });
  }

  translate(key: string): string {
    const keys = key.split('.');
    let result = this.translations;
    for (let k of keys) {
      if (result[k] !== undefined) result = result[k];
      else return key; // retourne la clé si pas trouvée
    }
    return result;
  }
  getLanguage(): string {
    return this.currentLang;
  }
}
