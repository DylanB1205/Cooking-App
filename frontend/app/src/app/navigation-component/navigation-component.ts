import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-navigation-component',
  imports: [CommonModule, RouterOutlet, RouterLink],
  standalone: true,
  templateUrl: './navigation-component.html',
  styleUrls: ['./navigation-component.scss'],
})

export class NavigationComponent {
  isLoggedIn = false; // palceholder
}
