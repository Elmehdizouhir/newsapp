import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, catchError } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly TOKEN_KEY = 'news_api_token'; // Change to localStorage
  private readonly USER_KEY = 'news_api_user';
  constructor(private http: HttpClient) {}

   // Check API key on NewsAPI
  login(apiKey: string): Observable<boolean> {
    const url = `https://newsapi.org/v2/top-headlines?country=us&apiKey=${apiKey}`;

    return this.http.get(url).pipe(
      map((res: any) => {
        if (res.status === 'ok') {
          localStorage.setItem(this.TOKEN_KEY, apiKey); //store if valid
          // Simulate a username (adapt according to your logic)
          const userName = `User_${apiKey.substring(0, 8)}`;
          localStorage.setItem(this.USER_KEY, userName);
          return true;
        }
        return false;
      }),
      catchError(() => {
        console.error('API Error:', Error);
        return of(false); // if API error
      })
    );
  }

  // Logout: Clear API key
  logout(): void {
     localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  // Check if the user is registered
  isLoggedIn(): boolean {
    return !!localStorage.getItem(this.TOKEN_KEY);
  }

  // API key retrieval
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

getUserName(): string {
  // Recover depuis the localStorage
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
