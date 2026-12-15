import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root',
})
export class SocketService {
  private socket: Socket | null = null;

  constructor() {}

  // Initialize the Socket.IO connection

  
  connect(userId: string): void {
    if (!this.socket) {
      this.socket = io('https://bpmapi.insurance24.in/', {
        query: { userId }, // Send userId during connection
      });

      this.socket.on('connect', () => {
        console.log('Connected to WebSocket server:', this.socket?.id);
        this.joinRoom(userId); // Join the user's room
      });

      this.socket.on('notification', () => {
        console.log('Received notification from server:');
      })

      this.socket.on('sendMessage', ()=> {
        console.log('Push Notification Working')
      })

      this.socket.on('disconnect', () => {
        console.log('Disconnected from WebSocket server');
      });

      
    }
  }

  // Join a room
  joinRoom(userId: string): void {

    this.socket?.emit('join', userId);
  }

  // Listen to server events
 

  // Emit an event to the server
  emit(event: string, data: any): void {
    console.log('~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~')
    console.log(event, data)
    console.log('~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~')
    this.socket?.emit(event, data);
  }

  on(event: string, callback: (data: any) => void): void {
    this.socket?.on(event, (data) => {
      console.log('Received data from', event, ':', data);
      callback(data);
    });
  }

  // Disconnect the socket
  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
}

isConnected(): boolean {
  return this.socket !== null;
}

}