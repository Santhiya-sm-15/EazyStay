import { Component, Input } from '@angular/core';
import { AppService } from 'app/app.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '@features/auth/services/auth.service';
import { ClickOutsideDirective } from '@core/directives/click-outside.directive';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule,RouterLink,ClickOutsideDirective],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  @Input() mode: 'home' | 'view' = 'home';
  
  currentUser:any;
  homeData: any = {};
  isSidebarOpen = false;
  isDropdownOpen = false;

  constructor(private appService:AppService,private authService:AuthService){}

  ngOnInit() {
    this.loadData();
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isDropdownOpen=false;
    });
  }

  loadData() {
    this.appService.getHome().subscribe((data) => {
      this.homeData = data;
    });
  }

  openLogin() {
    document.getElementById("login-modal")?.classList.remove("hidden");
  }

  toggleSide() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  logout() {
    this.authService.logout().subscribe({
      next: (res) => {
        this.authService.clearUser();
        this.isDropdownOpen=false;
      },
      error: (err) => {
        console.error('Logout failed', err);
      }
    });
  }
}