import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly TOKEN_KEY = 'news_api_token'; // المفتاح في localStorage
  private readonly USER_KEY = 'news_api_user';
  constructor(private http: HttpClient) {}

   // Vérifie la clé API sur NewsAPI
  login(apiKey: string): Observable<boolean> {
    const url = `https://newsapi.org/v2/top-headlines?country=us&apiKey=${apiKey}`;

    return this.http.get(url).pipe(
      map((res: any) => {
        if (res.status === 'ok') {
          localStorage.setItem(this.TOKEN_KEY, apiKey); // stocker si valide
          // Simuler un nom d'utilisateur (à adapter selon votre logique)
          const userName = `User_${apiKey.substring(0, 8)}`;
          localStorage.setItem(this.USER_KEY, userName);
          return true;
        }
        return false;
      }),
      catchError(() => {
        console.error('API Error:', Error);
        return of(false); // si erreur API
      })
    );
  }

  // تسجيل الخروج: مسح clé API
  logout(): void {
     localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  // تحقق واش المستخدم مسجل
  isLoggedIn(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  // استرجاع clé API
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

getUserName(): string {
  // Récupérer depuis le localStorage
  const userData = localStorage.getItem('userData');
  if (userData) {
    try {
      const user = JSON.parse(userData);
      return user.name || user.username || 'Utilisateur';
    } catch {
      return 'Utilisateur';
    }
  }
  return 'Utilisateur';
}

}
