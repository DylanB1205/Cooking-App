import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-about-component',
  imports: [CommonModule],
  templateUrl: './about-component.html',
  styleUrls: ['./about-component.scss'],
})

export class AboutComponent {
  teamMembers = [
    { name: 'Dylan', bio: 'TODO: bio.' },
    { name: 'Aidan', bio: 'TODO: bio.' },
    { name: 'Grant', bio: 'TODO: bio.' },
    { name: 'Nick', bio: 'TODO: bio.' }
  ];
}
