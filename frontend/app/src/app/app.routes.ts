import { Routes } from '@angular/router';
import { AboutComponent } from './about-component/about-component';
import { HomeComponent } from './home-component/home-component';
import { LoginComponent } from './login-component/login-component';
import { DashboardComponent } from './dashboard-component/dashboard-component';
import { GroceryComponent } from './grocery-component/grocery-component';
import { RecipesComponent } from './recipes-component/recipes-component';
import { PantryComponent } from './pantry-component/pantry-component';
import { WeeklyReportComponent } from './weekly-report-component/weekly-report-component';

export const routes: Routes = [
    { path: '', component: HomeComponent},
    { path: 'about', component: AboutComponent},
    { path: 'login', component: LoginComponent},
    { path: 'dashboard', component: DashboardComponent},
    { path: 'grocery', component: GroceryComponent},
    { path: 'recipes', component: RecipesComponent},
    { path: 'pantry', component: PantryComponent},
    { path: 'weekly', component: WeeklyReportComponent}
];
