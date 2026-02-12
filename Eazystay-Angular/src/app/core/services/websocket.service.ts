import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})

//Websocket connection service
export class WebsocketService {
  private socket!: WebSocket;

  connect() {
    this.socket = new WebSocket("ws://127.0.0.1:8000/ws/rooms");

    this.socket.onopen = () => console.log("WS Connected");
    this.socket.onclose = () => setTimeout(() => this.connect(), 2000);
  }

  onMessage(callback: (data: any) => void) {
    this.socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        callback(msg);
      } catch (err) {
        console.error("Invalid WS message", err);
      }
    };
  }
}
