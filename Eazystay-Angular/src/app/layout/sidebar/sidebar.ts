import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { Router, RouterLink } from "@angular/router";
import { AuthService } from '@features/auth/services/auth.service';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  isSidebar:boolean=false;
  notificationCount:number=0;

  constructor(private authService:AuthService,private router:Router) {}

  toggleSide() {
    this.isSidebar=!this.isSidebar;
  }
  
  logout() {
    this.authService.logout().subscribe({
      next: (res) => {
        this.authService.clearUser();
        this.router.navigate(['']);
      },
      error: (err) => {
        console.error('Logout failed', err);
      }
    });
  }
}
