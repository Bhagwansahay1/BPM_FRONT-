import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable } from 'rxjs'
import { io } from 'socket.io-client'

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  socketUrl: any = ''
  socket: any
  Connected_Id: any = ''

  public message$: BehaviorSubject<string> = new BehaviorSubject('')
  constructor () {
    var current_host = window.location.hostname
    console.log(current_host, '*****')

    if (current_host == 'bpm.expertcapital.in') {
      this.socketUrl = 'https://bpmapi.expertcapital.in'
    } else if (current_host == 'bpm.expertcover.in') {
      this.socketUrl = 'https://bpmapi.expertcover.in'
    } else if (current_host == 'bpm.insurance24.in') {
      this.socketUrl = 'https://bpmapi.insurance24.in'
    } else if (current_host == 'bpm.insurefast.in') {
      this.socketUrl = 'https://bpmapi.insurefast.in'
    } else {
      this.socketUrl = 'https://bpmapi.insurance24.in'
    }

    this.setupConnection()
  }

  // socket = io(this.socketUrl);

  public setupConnection () {
    this.socket = io(this.socketUrl)
    this.socket.on('connect', () => {
      console.log('Connected! ID: ' + this.socket['id'])
      this.Connected_Id = this.socket['id']
    })
  }

  // public dis_connect(){
  //   this.socket.disconnect();
  // }

  public sendPushNotification (data: any) {
    console.log('~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~1')
    console.log(data)
    console.log('~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~')
    this.socket.emit('sendMessage', data)
  }

  public sendMessage (message: any) {
    //console.log('sendMessage: ', message)
    this.socket.emit('message', message)
    this.socket.emit('sendMessage', message)
  }

  public getNewMessage = () => {
    this.socket.on('message', (message: any) => {
      this.message$.next(message)
    })

    return this.message$.asObservable()
  }
}
