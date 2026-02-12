import { Component, ElementRef, QueryList, ViewChildren } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { AuthService } from '@features/auth/services/auth.service';
import { ToastService } from '@core/services/toast.service';
import { CommonModule } from '@angular/common';

// DOB must be 18+
export function minimumAgeValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;

    const dob = new Date(control.value);
    const today = new Date();

    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    return age >= 18 ? null : { tooYoung: true };
  };
}

// Password strength validator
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
  selector: 'app-signup',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class Signup {
  
  signupStep: number = 1; 
  signupForm: FormGroup;
  otpSent = false;
  otpVerified = false;
  timer: number = 0;
  intervalId: any;
  otpExpired = false;
  otpError = false;
  otpValues: string[] = ["", "", "", "", "", ""];
  errorMsg:string='';

  @ViewChildren('otpBox') otpBoxes!: QueryList<ElementRef>;

  otpControls = Array(6).fill(0);

  constructor(private fb: FormBuilder, private authService: AuthService,private toast:ToastService) {

    this.signupForm = this.fb.group(
      {
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)]],
        date_of_birth: ['', [Validators.required, minimumAgeValidator()]],
        mobile_number: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
        password: ['', [Validators.required, strongPasswordValidator]],
        confirmPassword: ['', Validators.required],
        termsAccepted: ['', Validators.required]
      },
      {
        validators: this.matchPasswords('password', 'confirmPassword')
      }
    );
  }

  // Confirm password validator
  matchPasswords(password: string, confirmPassword: string): ValidatorFn {
    return (formGroup: AbstractControl): ValidationErrors | null => {
      const pass = formGroup.get(password)?.value;
      const confirm = formGroup.get(confirmPassword)?.value;

      return pass === confirm ? null : { passwordsMismatch: true };
    };
  }

  //sending to vaild email
  sendOtp() {
    const email = this.signupForm.value.email;

    this.authService.sendOtp(email).subscribe({
      next: () => {
        this.otpSent = true;
        this.otpExpired = false;
        this.otpError = false;
        this.startOtpTimer();
      },
      error: (err) => {
        if (err.status == 400)
          this.errorMsg = 'Email already exists';
        else
          this.errorMsg = 'OTP failed to send';
        this.toast.showToast('error', this.errorMsg);
      }
    });
  }

  startOtpTimer() {
    this.timer = 120; // 2 minutes
    clearInterval(this.intervalId);

    this.intervalId = setInterval(() => {
      this.timer--;

      if (this.timer <= 0) {
        clearInterval(this.intervalId);
        this.otpExpired = true;
        this.otpSent = false;
        this.resetOtpFields();
      }
    }, 1000);
  }

  resetOtpFields() {
    this.otpValues = ["", "", "", "", "", ""];
    this.otpBoxes?.forEach(box => box.nativeElement.value = "");
  }

  goToStep2() {
    if (this.otpVerified)
      this.signupStep = 2;
  }

  goToStep1() {
    this.signupStep = 1;
  }

  otpInput(index: number, event: any) {
    const value = event.target.value;
    const key = event.inputType;
    this.otpValues[index] = value;

    if (value && index < 5) {
      this.otpBoxes.toArray()[index + 1].nativeElement.focus();
    }
    if (!value && key === "deleteContentBackward" && index > 0) {
      this.otpBoxes.toArray()[index - 1].nativeElement.focus();
    }
  }

  //otp verification
  verifyOtp() {
    const otp = this.otpValues.join('');
    const email = this.signupForm.value.email;

    this.authService.verifyOtp(email, otp).subscribe({
      next: () => {
        this.otpVerified = true;
        this.otpError = false;
        clearInterval(this.intervalId);
      },
      error: () => {
        this.otpError = true;
      }
    });
  }

  openTerms() {
    document.getElementById("terms-modal")?.classList.remove("hidden");
  }

  //create user after valid details entered
  submitSignup() {
    if (!this.otpVerified) return;

    const data = { ...this.signupForm.value };
    delete data.confirmPassword;

    this.authService.signup(data).subscribe(res => {
      this.toast.showToast('success','Signup success!');
      this.closeModal();
    });
  }

  openLogin() {
    document.getElementById("login-modal")?.classList.remove("hidden");
    this.closeModal();
  }

  closeModal() {
    document.getElementById("signup-modal")?.classList.add("hidden");
    this.signupStep = 1;
    this.signupForm.reset();
    this.otpSent = false;
    this.otpVerified = false;
  }
}
