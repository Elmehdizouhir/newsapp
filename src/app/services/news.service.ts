import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export interface Article {
  source: {
    id: string | null;
    name: string;
  };
  author: string | null;
  title: string;
  description: string;
  url: string;
  urlToImage: string;
  publishedAt: string;
  content: string;
}
export interface EverythingParams {
  q: string;
  from?: string;
  to?: string;
  language?: string;
  sortBy?: string;
  page?: number;
  source?: string | string[];
  pageSize?: number;
}

export interface NewsResponse {
  status: string;
  totalResults: number;
  articles: Article[];
}

@Injectable({ providedIn: 'root' })
export class NewsService {
  private baseUrl = `https://newsapi.org/v2`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  getTopHeadlines(
    country: string = 'fr', 
    category: string = 'general', 
    page: number = 1,
    pageSize: number = 12
  ): Observable<NewsResponse> {
    const apiKey = this.auth.getToken();
    
    let params = new HttpParams()
      .set('q', country)
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('apiKey', apiKey || '');

    if (category && category !== 'general') {
      params = params.set('category', category);
    }
    if (country && country !== 'fr') {
      params = params.set('q', country);
    }

    return this.http.get<NewsResponse>(`${this.baseUrl}/top-headlines`, { params });
  }
getEverything(params: EverythingParams): Observable<NewsResponse> {
    const apiKey = this.auth.getToken();
    
    let httpParams = new HttpParams()
      .set('apiKey', apiKey || '')
      .set('q', params.q)
      .set('page', (params.page || 1).toString())
      .set('pageSize', (params.pageSize || 12).toString());

    if (params.from) {
      httpParams = httpParams.set('from', params.from);
    }
    if (params.to) {
      httpParams = httpParams.set('to', params.to);
    }
    if (params.language) {
      httpParams = httpParams.set('language', params.language);
    }
    if (params.sortBy) {
      httpParams = httpParams.set('sortBy', params.sortBy);
    }
  

    return this.http.get<NewsResponse>(`${this.baseUrl}/everything`, { 
      params: httpParams 
    });
  }
  // / Méthode pour /top-headlines/sources
// / Méthode pour /top-headlines/sources 
getTopHeadlinesSources(
  params: { sources?: string | string[],page?: number, pageSize?: number }
): Observable<NewsResponse> { 
  const apiKey = this.auth.getToken(); 
  if (!apiKey) 
    { return throwError(() => new Error('API key is required')); }
   let httpParams = new HttpParams().set('apiKey', apiKey); 
   if (params.sources) 
    { const sources = Array.isArray(params.sources) ? params.sources.join(',') : params.sources; 
    httpParams = httpParams.set('sources', sources); } 
  if (params.page) { httpParams = httpParams.set('page', params.page); } 
  if (params.pageSize) { httpParams = httpParams.set('pageSize', params.pageSize); } 
  return this.http.get<NewsResponse>(`${this.baseUrl}/top-headlines`, { params: httpParams }); 
}}
