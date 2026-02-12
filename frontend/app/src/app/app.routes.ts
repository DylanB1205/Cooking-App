import { Routes } from '@angular/router';
import { AboutComponent } from './about-component/about-component';
import { HomeComponent } from './home-component/home-component';

export const routes: Routes = [
    { path: '', component: HomeComponent},
    { path: 'about', component: AboutComponent}
];
