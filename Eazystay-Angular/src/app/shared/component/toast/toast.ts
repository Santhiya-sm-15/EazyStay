import { Component, OnInit } from '@angular/core';
import { ToastService } from '@core/services/toast.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-toast',
  imports: [CommonModule],
  templateUrl: './toast.html',
  styleUrls: ['./toast.css']
})
export class Toast implements OnInit {
  isVisible = false;
  message = '';
  type: 'success' | 'error' | 'info' = 'info';

  constructor(private toastService: ToastService) {}

  ngOnInit() {
    this.toastService.toastState.subscribe((data: any) => {
      this.message = data.message;
      this.type = data.type ?? 'info';

      // Show toast
      this.isVisible = false;

      setTimeout(() => {
        this.isVisible = true;
      }, 10);

      // Auto-hide after 4 sec
      setTimeout(() => {
        this.isVisible = false;
      }, 4000);
    });
  }
}
