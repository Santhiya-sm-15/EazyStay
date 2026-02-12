import { Component, OnInit, AfterViewInit, signal } from '@angular/core';
import { AppService } from 'app/app.service';
import { CommonModule } from '@angular/common';
import { Login } from '@features/auth/pages/login/login';
import { Signup } from '@features/auth/pages/signup/signup';
import { ForgetPassword } from '@features/auth/pages/forget-password/forget-password';
import { Navbar } from '@layout/navbar/navbar';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '@core/services/toast.service';
import { GetRooms } from '@features/booking-management/components/get-rooms/get-rooms';
import { AuthService } from '@features/auth/services/auth.service';
import { TermsAndConditions } from "@shared/modals/terms-and-conditions/terms-and-conditions";
import { CancellationPolicy } from "@shared/modals/cancellation-policy/cancellation-policy";
import { ScrollAnimation } from '@core/directives/scroll-animation';
import { Footer } from "@layout/footer/footer";

@Component({
  selector: 'app-home',
  imports: [CommonModule, Login, Signup, ForgetPassword, Navbar, ReactiveFormsModule, GetRooms, TermsAndConditions, CancellationPolicy, ScrollAnimation, Footer],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {

  protected readonly title = signal('eazystay-angular');

  homeData: any = {};
  galleryData: any[] = [];
  aboutData: any[] = [];
  facilityData: any[] = [];
  feedbackData: any[] = [];
  whatnearusData: any[] = [];
  contactData: any = {};

  currentUser: any = null;

  queryForm!: FormGroup;

  constructor(private fb: FormBuilder, private appService: AppService, private toast: ToastService, private authService: AuthService) {}

  currentIndex = 0;
  autoSlideInterval: any;

  ngOnInit() {
    this.loadData();
    this.startAutoSlide();
    this.queryForm = this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      message: ['', [Validators.required]]
    });
    this.authService.restoreLoginState().subscribe({
    next: user => {
      // user info has arrived
      this.currentUser = user;
      this.applyQueryFormLogic();
    }
  });
  }

  applyQueryFormLogic() {
    if (!this.queryForm) return;

    if (!this.currentUser) {
      this.queryForm.enable();
      this.queryForm.reset();
      return;
    }

    if (this.currentUser.role === 'user') {
      this.queryForm.patchValue({
        name: this.currentUser.name,
        email: this.currentUser.email
      });
      this.queryForm.get('name')?.disable();
      this.queryForm.get('email')?.disable();
    }

    if (this.currentUser.role === 'admin') {
      this.queryForm.disable();
    }
  }

  isSubmitDisabled() {
    if (this.currentUser?.role === 'admin') return true;
    if (this.currentUser?.role === 'user') {
      return !this.queryForm.get('message')?.value?.trim();
    }
    return this.queryForm.invalid;
  }

  startAutoSlide() {
    this.autoSlideInterval = setInterval(() => {
      this.nextSlide();
    }, 4000);
  }

  stopAutoSlide() {
    clearInterval(this.autoSlideInterval);
  }

  nextSlide() {
    this.currentIndex = (this.currentIndex + 1) % this.feedbackData.length;
  }

  prevSlide() {
    this.currentIndex =
      (this.currentIndex - 1 + this.feedbackData.length) % this.feedbackData.length;
  }

  goToSlide(index: number) {
    this.currentIndex = index;
  }

  getStars(n: number) {
    return Array(n).fill(0);
  }

  loadData() {
    this.appService.getHome().subscribe((data) => {
      this.homeData = data;
    });
    this.appService.getAbout().subscribe((data) => {
      this.aboutData = data;
    });
    this.appService.getGallery().subscribe((data) => {
      this.galleryData = data;
    });
    this.appService.getFacility().subscribe((data) => {
      this.facilityData = data;
    });
    this.appService.getTestimonial().subscribe((data) => {
      this.feedbackData = data;
    });
    this.appService.getContact().subscribe((data) => {
      this.contactData = data;
    });
    this.appService.getWhatNearUs().subscribe((data) => {
      this.whatnearusData = data;
    });
  }

  sendQuerytoAdmin() {
    if(this.isSubmitDisabled()) {
      if(this.queryForm.get("name")?.invalid)
        this.toast.showToast('error',"Enter name");
      else if(this.queryForm.get("email")?.invalid)
        this.toast.showToast('error',"Enter valid email");
      else if(this.queryForm.get("message")?.invalid)
        this.toast.showToast('error',"Enter message");
      return;
    }
    this.appService.sendQuery(this.queryForm.getRawValue()).subscribe({
      next: () => {
        this.toast.showToast('success', 'Query sent successful');
      },
      error: () => {
        this.toast.showToast('error', 'Query sent failed');
      }
    });
  }
}
