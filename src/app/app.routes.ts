import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { HomeComponent } from './pages/home/home.component';
import { EverythingComponent } from './pages/everything/everything.component';
import { ModalComponent } from './pages/modal/modal.component';
import { backupComponent } from './pages/backup/backup.component';
import { AuthGuard } from './services/auth.guard';



export const routes: Routes = [
    {path :'', component: LoginComponent},
   
    {path:'home', component:HomeComponent, canActivate: [AuthGuard]},
    {path:'everything', component:EverythingComponent, canActivate: [AuthGuard]},
    {path:'modal', component:ModalComponent, canActivate: [AuthGuard]},
    {path:'sauvegarde', component:backupComponent, canActivate: [AuthGuard]}
];
