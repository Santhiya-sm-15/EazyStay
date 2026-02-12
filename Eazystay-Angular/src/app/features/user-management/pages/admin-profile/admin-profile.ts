import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@features/auth/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { UserService } from '@features/user-management/services/user.service';
import { switchMap } from 'rxjs';
import { Sidebar } from "@layout/sidebar/sidebar";

@Component({
  selector: 'app-admin-profile',
  imports: [CommonModule, FormsModule, Sidebar],
  templateUrl: './admin-profile.html',
  styleUrl: './admin-profile.css',
})
export class AdminProfile {
  profile: any={};
  isEditing: boolean = false;
  originalProfile: any = {};

  constructor(private userService:UserService,private authService:AuthService,private toast:ToastService) {}

  ngOnInit() {
    this.authService.restoreLoginState().subscribe(user => {
      this.profile= user;
    });
  }

  handleImageUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.profile.image =file;
  }

  handleRemoveImage() {
    this.profile.image = null;
  }

  getInitials(name: string): string {
    if (!name) return '?';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
  }

  handleEditProfile() {
      this.originalProfile = { ...this.profile };
      this.isEditing = true;
    }
  
    handleSaveProfile() {
      this.isEditing = false;
  
      this.userService.updateUser(this.profile.id,this.profile.name,this.profile.mobile_number,this.profile.date_of_birth).pipe(
        switchMap(() => this.userService.updateProfileImage(this.profile.id, this.profile.image)),
        switchMap(() => this.authService.fetchAndSetUser())
      )
      .subscribe({
        next: (updatedUser) => {
          if (updatedUser) {
            this.profile = updatedUser;
          }
          this.toast.showToast('success', "Profile updated!");
        },
        error: (err) => {
          this.toast.showToast('error', "Profile update failed!");
          this.profile = { ...this.originalProfile };
        }
      });
    }
  
    handleCancelEdit() {
      this.profile = { ...this.originalProfile };
      this.isEditing = false;
    }
  
    handleResetPassword() {
      this.authService.sendResetPasswordMail(this.profile.email).subscribe({
        next:(data)=>{
          this.toast.showToast('info',"Password resetting link will be sent to your mail");
        },
        error: (err)=>{
          this.toast.showToast('error',"Oops! Something went wrong.");
        }
      })
    }
}
