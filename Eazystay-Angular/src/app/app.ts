import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from '@shared/component/toast/toast';
import { Spinner } from '@shared/component/spinner/spinner';

@Component({
  selector: 'app-root',
  standalone:true,
  imports: [RouterOutlet,Toast,Spinner],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {

}