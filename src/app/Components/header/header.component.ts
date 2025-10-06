import { Component, EventEmitter, HostListener, OnDestroy, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../services/auth.service';
import { Subscription } from 'rxjs';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { TranslateService } from '../../services/translate.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    FormsModule,
    MatDividerModule
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit, OnDestroy {
  selectedCountry: string = 'fr';
  selectedCategory: string = 'general';
  userName: string = 'Utilisateur';
  isLoggedIn: boolean = false;
  isMobile = false;
  showMobileMenu = false;
  private breakpointSubscription!: Subscription;
  translations$: any;
  selectedLanguage: string;
  private subscription: Subscription | undefined;
  langueExcute:string='';
  // Événements pour communiquer avec le composant parent
  @Output() countryChanged = new EventEmitter<string>();
  @Output() categoryChanged = new EventEmitter<string>();
  @Output() refreshClicked = new EventEmitter<void>();

  countries = [
  { value: 'ma', labelKey: 'HEADER.COUNTRIES.MA', flag: '🇲🇦' },
  { value: 'fr', labelKey: 'HEADER.COUNTRIES.FR', flag: '🇫🇷' },
  { value: 'us', labelKey: 'HEADER.COUNTRIES.US', flag: '🇺🇸' },
  { value: 'gb', labelKey: 'HEADER.COUNTRIES.GB', flag: '🇬🇧' },
  { value: 'de', labelKey: 'HEADER.COUNTRIES.DE', flag: '🇩🇪' },
  { value: 'jp', labelKey: 'HEADER.COUNTRIES.JP', flag: '🇯🇵' }
];

categories = [
  { value: 'general', labelKey: 'HEADER.CATEGORIES.GENERAL' },
  { value: 'business', labelKey: 'HEADER.CATEGORIES.BUSINESS' },
  { value: 'technology', labelKey: 'HEADER.CATEGORIES.TECHNOLOGY' },
  { value: 'sports', labelKey: 'HEADER.CATEGORIES.SPORTS' },
  { value: 'health', labelKey: 'HEADER.CATEGORIES.HEALTH' },
  { value: 'science', labelKey: 'HEADER.CATEGORIES.SCIENCE' },
  { value: 'entertainment', labelKey: 'HEADER.CATEGORIES.ENTERTAINMENT' }
];


  constructor(
    private authService: AuthService,
    private router: Router,
    private breakpointObserver: BreakpointObserver
    ,public translate: TranslateService

  ) {this.selectedLanguage = this.translate.getLanguage();}

  ngOnInit() {
    this.translations$ = this.translate.translations$; // initialise après injection
     this.langueExcute = this.translate.getLanguage()
  this.translate.setLanguage(this.langueExcute);
    this.checkAuthentication();
    
    // Mobile breakpoint detection
    this.breakpointSubscription = this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
      .subscribe(result => {
        this.isMobile = result.matches;
        // Close the mobile menu when switching to desktop
        if (!this.isMobile) {
          this.showMobileMenu = false;
          document.body.style.overflow = '';
        }
      });
      this.subscription = this.translations$.subscribe();
  }
  
  onLanguageChange(lang: string) {
  this.translate.setLanguage(lang);
  this.selectedLanguage = lang;
}
  toggleMobileMenu(): void {
    this.showMobileMenu = !this.showMobileMenu;
    // Prevent body scrolling when menu is open
    if (this.showMobileMenu) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  closeMobileMenu(): void {
    this.showMobileMenu = false;
    document.body.style.overflow = '';
  }

  @HostListener('window:resize')
  onResize() {
    this.checkScreenSize();
  }

  checkScreenSize() {
    // This method is now handled by BreakpointObserver
    // But you can use it for additional checks
    const isMobile = window.innerWidth <= 768;
    if (isMobile !== this.isMobile) {
      this.isMobile = isMobile;
      if (!this.isMobile) {
        this.closeMobileMenu();
      }
    }
  }

  checkAuthentication() {
    this.isLoggedIn = this.authService.isLoggedIn();
    // You can retrieve the username from the authentication service
    if (this.isLoggedIn) {
      this.userName = this.authService.getUserName() ;
    }
  }

  onLogout() {
    this.authService.logout();
    this.isLoggedIn = false;
    this.closeMobileMenu();
    this.router.navigate(['']);
    console.log('Déconnexion réussie');
  }

  onCountryChange() {
    console.log('Pays sélectionné:', this.selectedCountry);
    this.countryChanged.emit(this.selectedCountry);
    if (this.isMobile) {
      this.closeMobileMenu();
    }
  }

  onCategoryChange() {
    console.log('Catégorie sélectionnée:', this.selectedCategory);
    this.categoryChanged.emit(this.selectedCategory);
    if (this.isMobile) {
      this.closeMobileMenu();
    }
  }

  onRefresh() {
    console.log('Rafraîchissement des actualités');
    this.refreshClicked.emit();
    if (this.isMobile) {
      this.closeMobileMenu();
    }
  }

  navigateTo(route: string) {
    this.router.navigate([route]);
    this.closeMobileMenu();
  }

  ngOnDestroy() {
    this.breakpointSubscription?.unsubscribe();
    document.body.style.overflow = ''; // Nettoyer
    if (this.subscription) this.subscription.unsubscribe();
  }
}