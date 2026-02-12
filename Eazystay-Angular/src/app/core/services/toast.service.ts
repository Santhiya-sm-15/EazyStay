import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})

//Toast service for showing results
export class ToastService {

  private toastSubject = new Subject<any>();
  toastState = this.toastSubject.asObservable();

  showToast(type: 'success' | 'error' | 'info', message: string) {
    this.toastSubject.next({ type, message });
  }
}
