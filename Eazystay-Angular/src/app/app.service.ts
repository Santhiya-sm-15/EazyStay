import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
//All content for index
export class AppService {

  private apiUrl = 'http://127.0.0.1:8000'; 

  constructor(private http: HttpClient) {}

  getHome(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/content/home`);
  }

  getAbout(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/content/about`);
  }

  getGallery(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/content/gallery`);
  }

  getFacility(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/content/facility`);
  }

  getTestimonial(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/feedback`)
  }

  getContact(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/content/contact`);
  }

  getTermsAndConditions(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/content/terms-and-conditions`);
  }

  getCancellationPolicy(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/content/cancellation-policy`)
  }

  getWhatNearUs(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/content/what-near-us`)
  }

  sendQuery(data:any) {
    return this.http.post(`${this.apiUrl}/users/send-query`,data);
  }
}
