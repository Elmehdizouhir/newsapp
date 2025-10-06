import { Component } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatCardModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
apiKey: string = '';
isLoading: boolean = false;

  constructor(private auth: AuthService, private router: Router) {}

  onLogin() {
    if (!this.apiKey.trim()) {
      alert('Veuillez saisir une clé API');
      return;
    }
    this.isLoading = true;
    this.auth.login(this.apiKey).subscribe((isValid) => {
      this.isLoading = false;
      if (isValid) {
        localStorage.setItem('news_api_token', this.apiKey);
        this.router.navigate(['/home']);
        console.log("login success");
      } else {
        alert('Clé API invalide !');
        console.log("login failed");
      }
    });
}

}
