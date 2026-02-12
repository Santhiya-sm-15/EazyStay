import { Component } from '@angular/core';
import { AuthService } from '@features/auth/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-forget-password',
  imports: [ReactiveFormsModule,CommonModule],
  templateUrl: './forget-password.html',
  styleUrl: './forget-password.css',
})
export class ForgetPassword {

  forgetForm!:FormGroup;

  constructor(private fb: FormBuilder,private authService: AuthService,private toast:ToastService){
    this.forgetForm = this.fb.group({
      email: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/) ]]
    });
  }

  closeForget() {
    this.forgetForm.reset();
    document.getElementById("forget-modal")?.classList.add("hidden");
  }

  //send mail with reset password link
  sendResetMail() {
    if(this.forgetForm.invalid) {
      this.toast.showToast('error',"Enter valid email!");
      return;
    }
    this.authService.sendResetPasswordMail(this.forgetForm.value).subscribe({
      next:(res)=>{
        this.toast.showToast('info',"If this email is registered, a password reset link has been sent.");
        this.closeForget()
      },
      error: (err)=>{
        this.toast.showToast('error',"Reset mail failed to sent.");
      }
    })
  }
}