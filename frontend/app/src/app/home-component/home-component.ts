import { Component, OnInit, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Recipe, Recipes } from '../services/recipes';

@Component({
  selector: 'app-home-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home-component.html',
  styleUrls: ['./home-component.scss']
})
export class HomeComponent implements OnInit {
  private recipesService = inject(Recipes);
  recipesPublic: Recipe[] = [];

  constructor() {
    // Use effect to reactively update when publicRecipes signal changes
    effect(() => {
      this.recipesPublic = this.recipesService.publicRecipes();
      console.log('Recipes updated in home component:', this.recipesPublic);
    });
  }

  ngOnInit() {
    // Initial load
    this.recipesPublic = this.recipesService.publicRecipes();
    console.log('Initial recipes load:', this.recipesPublic);
  }

  reviews = [
    {
      name: 'Sarah M.',
      avatar: 'https://i.pravatar.cc/150?img=1',
      recipeName: 'Chicken Alfredo',
      text: 'This application has made cooking, so much easier and fun! I got the best recipe for Chicken Alfredo and it turned out amazing.',
      rating: 5
    },
    {
      name: 'John D.',
      avatar: 'https://i.pravatar.cc/150?img=12',
      recipeName: 'Tomato Basil Soup',
      text: 'This application has everything to manage my recipes and grocery lists. I love how easy it is to use and the variety of recipes available.',
      rating: 5
    },
    {
      name: 'Emily R.',
      avatar: 'https://i.pravatar.cc/150?img=5',
      recipeName: 'Margherita Pizza',
      text: 'As an avid cook, I was skeptical about trying a new recipe app, but this one exceeded my expectations.',
      rating: 5
    }
  ];
}