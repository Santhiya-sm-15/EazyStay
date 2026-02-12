import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Booking } from '../models/booking';
import { environment } from 'environments/environment';

@Injectable({
  providedIn: 'root',
})

//API calls related to bookings
export class BookingService {
  apiUrl = environment.apiUrl;

  private data:any=null;

  constructor(private http:HttpClient) {}

  setFilters(filters: any) {
    console.log(filters)
    this.data = filters;
  }

  getFilters() {
    console.log(this.data);
    return this.data;
  }

  getCoupons(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/coupons`);
  }

  validateCoupon(coupon_id:string,user_id:number) {
    return this.http.get(`${this.apiUrl}/coupons/validate`,{params:{coupon_id:coupon_id,user_id:user_id}});
  }

  fetchRooms(checkin:string,checkout:string,rooms:any[],currentPage:number|null,itemsPerPage:number|null):Observable<any> {
    const people = rooms.map(r => r.people);
    let data:any={};
    if(currentPage)
      data.currentPage=currentPage;
    if(itemsPerPage)
      data.itemsPerPage=itemsPerPage
    return this.http.get<any>(`${this.apiUrl}/bookings/available-rooms`,{params:{checkin:checkin,checkout:checkout,number_of_rooms:rooms.length,number_of_people:people,...data},withCredentials:true})
  }

  createBooking(checkin:Date,checkout:Date,rooms:number[]) {
    return this.http.post<Booking>(`${this.apiUrl}/bookings/book-room`,{checkin:checkin,checkout:checkout,rooms:rooms},{withCredentials:true})
  }

  bookingPayment(booking_id:number,amount:number,payment_mode:string,coupon_id:string) {
    console.log({booking_id:booking_id,amount:amount,payment_mode:payment_mode,coupon_id:coupon_id})
    return this.http.post(`${this.apiUrl}/payments/new-pay`,{booking_id:booking_id,amount:amount,payment_mode:payment_mode,coupon_id:coupon_id},{withCredentials:true})
  }

  reschedulePayment(booking_id:number,new_checkin:Date,new_checkout:Date,amount:number,payment_mode:string) {
    return this.http.post(`${this.apiUrl}/payments/reschedule-pay`,{new_checkin:new_checkin,new_checkout:new_checkout,booking_id:booking_id,payment_mode:payment_mode,amount:amount},{withCredentials:true})
  }

  getBookings(currentPage:number|null,itemsPerPage:number|null):Observable<any> {
    let data:any={};
    if(currentPage)
      data.currentPage=currentPage;
    if(itemsPerPage)
      data.itemsPerPage=itemsPerPage
    return this.http.get<any>(`${this.apiUrl}/bookings`,{params:data,withCredentials:true});
  }

  rescheduleBooking(booking_id:number,checkin:Date,checkout:Date) {
    return this.http.put(`${this.apiUrl}/bookings/reschedule`,{booking_id:booking_id,checkin:checkin,checkout:checkout},{withCredentials:true});
  } 

  cancelBooking(booking_id:number,rooms:number[]) {
    return this.http.put(`${this.apiUrl}/bookings/cancel`,{booking_id,rooms},{withCredentials:true});
  }

  addFeedback(booking_id:number,comment:string,rating:number) {
    return this.http.post(`${this.apiUrl}/feedback/add`,{booking_id:booking_id,comment:comment,rating:rating},{withCredentials:true});
  }

  editFeedback(booking_id:number,comment:string,rating:number) {
    return this.http.put(`${this.apiUrl}/feedback/edit`,{booking_id:booking_id,comment:comment,rating:rating},{withCredentials:true});
  }

  downloadInvoice(booking_id:number){
    return this.http.get(`${this.apiUrl}/reports/invoice/${booking_id}`,{params:{booking_id},withCredentials:true,responseType: 'blob'})
  }

  getAllBookings():Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/bookings`,{withCredentials:true});
  }
}