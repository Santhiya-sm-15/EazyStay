import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { AppService } from 'app/app.service';

@Component({
  selector: 'app-terms-and-conditions',
  imports: [CommonModule],
  templateUrl: './terms-and-conditions.html',
  styleUrl: './terms-and-conditions.css',
})
export class TermsAndConditions {
  termsData: any[] = [];

  constructor(private appService:AppService) {}

  ngOnInit() {
    this.loadData();
  }

  openTerms() {
    document.getElementById("terms-modal")?.classList.remove("hidden");
  }

  closeTerms() {
    document.getElementById("terms-modal")?.classList.add("hidden");
  }

  loadData() {
    this.appService.getTermsAndConditions().subscribe((data) => {
      this.termsData = data;
    });
  }
}
