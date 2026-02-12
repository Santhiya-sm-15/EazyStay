import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule,ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '@features/auth/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { AppService } from 'app/app.service';

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user";
}

@Component({
  selector: 'app-login',
  imports: [CommonModule,FormsModule,ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  loginForm!: FormGroup;
  errorMsg:string='';

  constructor(private fb: FormBuilder, private authService: AuthService, private toast: ToastService,private appService:AppService) {
    this.loginForm = this.fb.group({
      email: [''],
      password: ['']
    });
  }

  //login to valid user account
  loginSubmit() {
    const email = this.loginForm.value.email;
    const password = this.loginForm.value.password;
    if (!email || !password) {
      this.toast.showToast("error", "Email and Password required");
      return;
    }

    this.authService.login(email, password).subscribe({
      next: (res) => {
        document.getElementById("login-modal")?.classList.add("hidden");
        this.authService.fetchAndSetUser().subscribe({
          next: (user) => {
            this.toast.showToast('success',"Login success!");
          },
          error: (err) => console.error("Failed to fetch profile", err)
        });
      },
      error: (err) => {
        if (err.status === 422) {
          this.errorMsg = "Invalid input format.";
        } else if (err.status === 401) {
          this.errorMsg = "Incorrect email or password.";
        } else if (err.error?.detail) {
          this.errorMsg = err.error.detail; 
        } else {
          this.errorMsg = "Login failed";
        }
        this.toast.showToast('error', this.errorMsg);
      }
    });
  }

  closeLogin() {
    this.loginForm.reset();
    document.getElementById("login-modal")?.classList.add("hidden");
  }

  openSignup() {
    document.getElementById("signup-modal")?.classList.remove("hidden");
    this.closeLogin();
  }

  openForgetPassword() {
    document.getElementById("forget-modal")?.classList.remove("hidden");
    this.closeLogin()
  }
}