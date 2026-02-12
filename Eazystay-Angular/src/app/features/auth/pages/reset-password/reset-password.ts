import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '@features/auth/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { CommonModule } from '@angular/common';

//validates password
export function strongPasswordValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) return null;

  const hasUpper = /[A-Z]/.test(value);
  const hasLower = /[a-z]/.test(value);
  const hasDigit = /[0-9]/.test(value);
  const hasSpecial = /[@$!%*?&#^()_+\-=]/.test(value);
  const validLength = value.length >= 6;

  return hasUpper && hasLower && hasDigit && hasSpecial && validLength ? null : { weakPassword: true };
}

@Component({
  selector: 'app-reset-password',
  standalone:true,
  imports: [ReactiveFormsModule,CommonModule],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css'
})
export class ResetPassword implements OnInit {
  resetForm!: FormGroup;
  token: string | null = null;

  constructor(private route: ActivatedRoute, private fb: FormBuilder, private http: HttpClient, private router: Router, private authService:AuthService,private toast:ToastService) {}

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token');

    this.resetForm = this.fb.group({
      newPassword: ['', [Validators.required, strongPasswordValidator]],
      confirmPassword: ['', [Validators.required]],
    });
  }

  //resets password if valid
  onSubmit() {
    if (this.resetForm.invalid) return;

    const { newPassword, confirmPassword } = this.resetForm.value;

    if (!this.token) {
      this.toast.showToast('error',"Invalid or missing token!");
      return;
    }

    this.authService.resetPassword(this.token,newPassword).subscribe({
      next: (res: any) => {
        this.toast.showToast('success',res.message);
        setTimeout(() => this.router.navigate(['']), 4000);
      },
      error: (err) => {
        console.log("RESET ERROR →", err);
        const msg = err.error?.detail || "Failed to reset password!";
        this.toast.showToast('error', msg);
        setTimeout(() => this.router.navigate(['']), 4000);
      }
    });
  }
}
