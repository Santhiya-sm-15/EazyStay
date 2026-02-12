import { Component, OnInit } from '@angular/core';
import { BookingService } from '@features/booking-management/services/booking.service';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RoomService } from '@features/room-management/services/room.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-booking',
  imports: [FormsModule, ReactiveFormsModule, CommonModule],
  templateUrl: './booking.html',
  styleUrl: './booking.css',
})
export class Booking implements OnInit {
  user_id!: number;
  name: string = '';
  email: string = '';
  checkin!: string;
  checkout!: string;
  amount!: number;
  rooms: any[] = [];
  nights!: number;
  booking_id?:number;

  bookingForm!: FormGroup;
  
  coupons: any[] = [];
  selectedCoupon: any = null;
  appliedCoupon: any = null;
  originalAmount: number = 0;
  discountAmount: number = 0;
  finalAmount: number = 0;
  
  showCouponModal: boolean = false;
  isValidating: boolean = false;
  couponError: string = '';

  constructor(private bookService: BookingService,private fb: FormBuilder,private router: Router,private roomService:RoomService,private toast:ToastService) {}

  ngOnInit() {
    const stateData: any = history.state;
    const data = stateData?.payload || stateData;
    if (data) {
      this.user_id = data.user_id;
      this.name = data.name || '';
      this.email = data.email || '';
      this.checkin = data.checkin;
      this.checkout = data.checkout;
      this.amount = data.total;
      this.rooms = data.rooms || [];
      this.nights = data.nights;
    }
    if(data.booking)
      this.booking_id=data.booking

    this.originalAmount = this.amount;
    this.finalAmount = this.amount;

    this.bookingForm = this.fb.group({
      name: [{ value: this.name, disabled: this.name !== '' }],
      email: [{ value: this.email, disabled: this.email !== '' }],
      confirmed: [false, Validators.requiredTrue]
    });

    // Fetch available coupons
    this.loadCoupons();
  }

  loadCoupons() {
    this.bookService.getCoupons().subscribe({
      next: (coupons: any[]) => {
        this.coupons = coupons;
      },
      error: (error) => {
        console.error('Error loading coupons:', error);
        this.coupons = [];
      }
    });
  }

  openCouponModal() {
    this.showCouponModal = true;
    this.selectedCoupon = null;
    this.couponError = '';
  }

  closeCouponModal() {
    this.showCouponModal = false;
    this.selectedCoupon = null;
    this.couponError = '';
  }

  selectCoupon(coupon: any) {
    this.selectedCoupon = coupon;
    this.couponError = '';
  }

  applyCoupon() {
    if (!this.selectedCoupon) {
      return;
    }

    this.isValidating = true;
    this.couponError = '';

    this.bookService.validateCoupon(this.selectedCoupon.coupon_id,this.user_id).subscribe({
      next: (response: any) => {
        if (response.message=="Coupon validated") {
          this.toast.showToast('success',"Coupon validated!")
          this.appliedCoupon = this.selectedCoupon;
          this.calculateDiscount();
        } else {
          this.toast.showToast('info',response.message);
        }
        this.isValidating = false;
        this.closeCouponModal();
      },
      error: (error) => {
        this.toast.showToast('error',error.error?.message);
        this.isValidating = false;
        this.closeCouponModal();
      }
    });
  }

  calculateDiscount() {
    if (!this.appliedCoupon) {
      this.discountAmount = 0;
      this.finalAmount = this.originalAmount;
      return;
    }

    // Calculate discount based on percentage
    this.discountAmount = Math.round((this.originalAmount * this.appliedCoupon.discount_percentage) / 100);

    // Ensure discount doesn't exceed the original amount
    this.discountAmount = Math.min(this.discountAmount, this.originalAmount);
    this.finalAmount = this.originalAmount - this.discountAmount;
  }

  removeCoupon() {
    if (confirm('Are you sure you want to remove the applied coupon?')) {
      this.appliedCoupon = null;
      this.selectedCoupon = null;
      this.discountAmount = 0;
      this.finalAmount = this.originalAmount;
    }
  }

  //moving to payment page
  confirmPay() {
    if (this.bookingForm.get('confirmed')?.value) {
      const room_ids=this.rooms.map(r=>r.room_id);
      if(this.booking_id)
      {
        this.router.navigate(['/payment'], {
            state: {
              user_id: this.user_id,
              amount: this.finalAmount,
              coupon: this.appliedCoupon?this.appliedCoupon.coupon_id:null,
              booking_id:this.booking_id
            }
          });
        return;
      }
      this.bookService.createBooking(new Date(this.checkin),new Date(this.checkout),room_ids).subscribe({
        next: (data)=>{
          this.router.navigate(['/payment'], {
            state: {
              user_id: this.user_id,
              amount: this.finalAmount,
              coupon: this.appliedCoupon?this.appliedCoupon.coupon_id:null,
              booking_id:data.id
            }
          });
        },
        error: (err)=>{
          console.log(err?.error?.message);
        }

      });
    }
  }

  goBack() {
    if(this.booking_id)
    {
      if (confirm('Are you sure you want to go back? Your payment process will not be preserved.')) {
        this.router.navigate(['/user-dashboard']);
      }
      return;
    }
    if (confirm('Are you sure you want to go back? Your booking details will not be preserved.')) {
      const roomIds = this.rooms.map(r => r.room_id);

      // Unlock each room
      roomIds.forEach(id => {
        this.roomService.unlockRoom(id).subscribe({
          error: err => console.error(`Failed to unlock room ${id}`, err)
        });
      });
      this.router.navigate(['/viewrooms']);
    }
  }
}