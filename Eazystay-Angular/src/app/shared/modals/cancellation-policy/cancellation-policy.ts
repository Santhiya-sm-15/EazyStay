import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AppService } from 'app/app.service';

@Component({
  selector: 'app-cancellation-policy',
  imports: [CommonModule],
  templateUrl: './cancellation-policy.html',
  styleUrl: './cancellation-policy.css',
})
export class CancellationPolicy implements OnInit{
  cancellationData: any[] = [];

  constructor(private appService:AppService) {}

  ngOnInit() {
    this.loadData();
  }

  openCancellationPolicy() {
    document.getElementById("cancel-modal")?.classList.remove("hidden");
  }

  closeCancellationPolicy() {
    document.getElementById("cancel-modal")?.classList.add("hidden");
  }

  loadData() {
    this.appService.getCancellationPolicy().subscribe((data) => {
      this.cancellationData = data;
    });
  }
}
