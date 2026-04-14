import { Component, signal } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { NavigationComponent } from './navigation-component/navigation-component';
import { Auth } from './services/auth';
import { Recipes } from './services/recipes';
import { filter } from 'rxjs/operators';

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
    // Initial auth check
    await this.checkAuthAndLoadData();

    // Re-check auth on every navigation
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(async () => {
      await this.checkAuthAndLoadData();
    });
  }

  private async checkAuthAndLoadData(): Promise<void> {
    const authenticated = await this.auth.isAuthenticated();
    this.auth.setLoggedIn(authenticated);

    // Fetch user data if authenticated
    if (authenticated) {
      await this.auth.getCurrentUser();
      await this.recipes.getPublicRecipesWithSavedStatus();
    } else {
      // Clear user data if not authenticated
      this.auth.setCurrentUser(null);
      await this.recipes.getPublicRecipes();
    }
  }
}