import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BookingService } from '@features/booking-management/services/booking.service';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-payment',
  imports: [CommonModule,FormsModule,ReactiveFormsModule],
  templateUrl: './payment.html',
  styleUrl: './payment.css',
})
export class Payment {
  amount!:number;
  coupon_id:string='';
  reschedule:boolean=false;
  booking_id!:number;
  new_checkin=new Date();
  new_checkout=new Date();

  selectedMethod: string = 'upi';
  paymentComplete: boolean = false;
  isProcessing: boolean = false;
  
  creditCardPaymentForm!: FormGroup;
  debitCardPaymentForm!: FormGroup;
  netBankPaymentForm!:FormGroup;

  paymentMethods: any[] = [
    { id: 'upi', name: 'UPI', icon: '📱' },
    { id: 'credit', name: 'Credit Card', icon: '💳' },
    { id: 'debit', name: 'Debit Card', icon: '💳' },
    { id: 'netbanking', name: 'Net Banking', icon: '🏦' }
  ];

  banks: string[] = [
    'HDFC Bank',
    'ICICI Bank',
    'State Bank of India',
    'Axis Bank',
    'Kotak Mahindra',
    'Yes Bank'
  ];

  constructor(private fb: FormBuilder,private router:Router,private bookingService:BookingService,private toast:ToastService) {
    const data=history.state;
    if(data) {
      this.amount=data.amount;
      this.booking_id=data.booking_id;
    }
    if(data.coupon_id)
      this.coupon_id=data.coupon;
    if(data.reschedule)
    {
      this.reschedule=true;
      this.new_checkin=data.new_checkin;
      this.new_checkout=data.new_checkout;
    }
      
    this.creditCardPaymentForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      cardholderName: ['', [Validators.required]],
      expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]]
    });

    this.debitCardPaymentForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      cardholderName: ['', [Validators.required]],
      expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]]
    });

    this.netBankPaymentForm = this.fb.group({
      selectedBank:['',Validators.required]
    });
  }

  selectMethod(methodId: string) {
    this.selectedMethod = methodId;
  }

  handlePayment() {
    const payment_mode = this.paymentMethods.find(m => m.id === this.selectedMethod).name;
    if(this.reschedule){
      this.bookingService.reschedulePayment(this.booking_id,this.new_checkin,this.new_checkout,this.amount,payment_mode).subscribe({
        next: (data)=>{
          this.isProcessing = true;
          setTimeout(() => {
            this.isProcessing = false;
            this.paymentComplete = true;
          }, 2000);
          this.toast.showToast('success',"Booking rescheduled");
          this.router.navigate(['/user-dashboard']);
        },
        error: (err)=>{
          this.toast.showToast('error',"Payment Failed")
        }
      });
    }
    else {
      this.bookingService.bookingPayment(this.booking_id,this.amount,payment_mode,this.coupon_id).subscribe({
        next: (data)=>{
          this.isProcessing = true;
          setTimeout(() => {
            this.isProcessing = false;
            this.paymentComplete = true;
          }, 2000);
        },
        error: (err)=>{
          this.toast.showToast('error',"Payment Failed")
        }
      });
    }
  }

  goBack() {
    if(confirm("Are you sure want to go back? Your payment will be discarded"))
      if(this.reschedule)
        this.router.navigate(['/user-dashboard'])
      else
        this.router.navigate(['/viewrooms'])
  }

  downloadInvoice() {
    console.log('Downloading invoice...');
  }

  printInvoice() {
    window.print();
  }

  backToHome() {
    this.router.navigate(['']);
  }

  isPaymentDisabled() {
    if (this.isProcessing) return true;
    else if (this.selectedMethod === 'upi') return false;
    else if (this.selectedMethod === 'credit') return this.creditCardPaymentForm.invalid;
    else if (this.selectedMethod === 'debit') return this.debitCardPaymentForm.invalid;
    else if (this.selectedMethod === 'netbanking') return this.netBankPaymentForm.invalid;
    return true;
  }
}