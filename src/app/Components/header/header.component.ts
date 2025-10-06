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

  // Événements pour communiquer avec le composant parent
  @Output() countryChanged = new EventEmitter<string>();
  @Output() categoryChanged = new EventEmitter<string>();
  @Output() refreshClicked = new EventEmitter<void>();

  countries = [
    { value: 'ma', label: 'Maroc', flag: '🇲🇦' },
    { value: 'fr', label: 'France', flag: '🇫🇷' },
    { value: 'us', label: 'USA', flag: '🇺🇸' },
    { value: 'gb', label: 'UK', flag: '🇬🇧' },
    { value: 'de', label: 'Germany', flag: '🇩🇪' },
    { value: 'jp', label: 'Japan', flag: '🇯🇵' }
  ];

  categories = [
    { value: 'general', label: 'Général' },
    { value: 'business', label: 'Business' },
    { value: 'technology', label: 'Technologie' },
    { value: 'sports', label: 'Sports' },
    { value: 'health', label: 'Santé' },
    { value: 'science', label: 'Science' },
    { value: 'entertainment', label: 'Divertissement' }
  ];

  constructor(
    private authService: AuthService,
    private router: Router,
    private breakpointObserver: BreakpointObserver
  ) {}

  ngOnInit() {
    this.checkAuthentication();
    
    // Détection du breakpoint mobile
    this.breakpointSubscription = this.breakpointObserver
      .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
      .subscribe(result => {
        this.isMobile = result.matches;
        // Fermer le menu mobile quand on passe en desktop
        if (!this.isMobile) {
          this.showMobileMenu = false;
          document.body.style.overflow = '';
        }
      });
  }

  toggleMobileMenu(): void {
    this.showMobileMenu = !this.showMobileMenu;
    // Empêcher le scroll du body quand le menu est ouvert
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
    // Cette méthode est maintenant gérée par BreakpointObserver
    // Mais vous pouvez l'utiliser pour des vérifications supplémentaires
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
    // Vous pouvez récupérer le nom d'utilisateur depuis le service d'authentification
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
  }
}