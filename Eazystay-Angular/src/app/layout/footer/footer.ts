import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  @Input() title = '';

  openTerms() {
    document.getElementById("terms-modal")?.classList.remove("hidden");
  }

  openCancellationPolicy() {
    document.getElementById("cancel-modal")?.classList.remove("hidden");
  }
}
