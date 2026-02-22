import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home-component.html',
  styleUrls: ['./home-component.scss']
})
export class HomeComponent {
  recipes = [
    {
      id: 1,
      title: 'Shrimp something',
      description: 'Food.',
      imageUrl: 'https://surreycricketers.com/wp-content/uploads/2019/07/plated-dish.jpg'
    },
    {
      id: 2,
      title: 'Some kind of soup',
      description: 'Food.',
      imageUrl: 'https://www.acedarspoon.com/wp-content/uploads/2025/02/placeholder.jpg'
    },
    {
      id: 3,
      title: 'Roasted Broccoli?',
      description: 'Food.',
      imageUrl: 'https://www.foodandwine.com/thmb/33Fcl0PjEM_0Qz6NrylKkWO8_24=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/roasted-broccoli-steaks-tomato-butter-and-tapenade-FT-RECIPE0920-4394c6dd719a4aa69080bfabf8640034.jpg'
    },
    {
      id: 4,
      title: 'Chicken Alfredo',
      description: 'Food.',
      imageUrl: 'https://assets.epicurious.com/photos/5988e3458e3ab375fe3c0caf/1:1/w_2560%2Cc_limit/How-to-Make-Chicken-Alfredo-Pasta-hero-02082017.jpg'
    },
    {
      id: 5,
      title: 'Pizza',
      description: 'Food.',
      imageUrl: 'https://www.simplyrecipes.com/thmb/KRw_r32s4gQeOX-d07NWY1OlOFk=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/Simply-Recipes-Homemade-Pizza-Dough-Lead-Shot-1c-c2b1885d27d4481c9cfe6f6286a64342.jpg'
    },
    {
      id: 6,
      title: 'idk what this is either',
      description: 'Food.',
      imageUrl: 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Zm9vZCUyMHJlY2lwZXxlbnwwfHwwfHx8MA%3D%3D'
    }
  ];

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