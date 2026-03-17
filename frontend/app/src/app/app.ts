import { Component, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { NavigationComponent } from './navigation-component/navigation-component';
import { Auth } from './services/auth';
import { Recipes } from './services/recipes';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavigationComponent, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  title = 'CanCook';

  constructor(private router: Router, 
              private auth: Auth,
              private recipes: Recipes) { }

  async ngOnInit(): Promise<void> {
    const authenticated = await this.auth.isAuthenticated();
    this.auth.setLoggedIn(authenticated);

    // Fecth user data if authenticated
    if (authenticated) {
      await this.auth.getCurrentUser();
    }
    
    // await this.recipes.getPublicRecipes();
    await this.recipes.getPublicRecipes(); // Get all recipes
  }
}
