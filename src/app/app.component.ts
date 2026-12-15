import { Component, HostListener, Inject, Renderer2 } from '@angular/core'
import { DOCUMENT } from '@angular/common'
import { Router } from '@angular/router'
import { ApiService } from './utl/api.service'
import { SessionExpiredComponent } from './common-components/session-expired/session-expired.component'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'
// import { SocketService } from './utl/socket.service';
import { PushService } from './utl/push.service'
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'bpm'
  IsLogged: string = 'FALSE'
  interval: any
  userId: any
  publicVapidKey: any

  constructor (
    @Inject(DOCUMENT) private document: Document,
    private renderer: Renderer2,
    public api: ApiService,
    private router: Router,
    public dialog: MatDialog,
    // private socketService: SocketService,
    private pushService: PushService
  ) {
    this.IsLogged = this.api.GetUserData('Logged_In')
    if (this.IsLogged == 'FALSE') {
      this.removeBodyClass('nav-md')
      this.addBodyClass('login')
    } else {
      this.removeBodyClass('login')
      this.addBodyClass('nav-md')
    }
    if (this.IsLogged == 'TRUE') {
    } else {
      if (window.location.pathname == '/posp-login') {
      } else {
        this.router.navigate(['/'])
      }
    }
  }

  @HostListener('document:click', ['$event'])
  handleClick (event: Event) {
    clearInterval(this.interval)
    if (
      this.api.GetUserData('Logged_In') == 'TRUE' &&
      this.api.GetUserData('session_status') == 'FALSE'
    ) {
      this.StartSession()
    }
  }

  ngOnInit () {
    this.userId = this.api.GetUserData('User_Id')
    this.publicVapidKey =
      'BKCmyAPrDHt8WGFGEytzGhz_8qReDsNuWck2jSL9SKihTvjxY7HjWyWkmGNCVWN-oSZV-sHl_LNBABRrykkdjYQ'
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/assets/sw.js')
        .then(reg => {
          console.log('✅ Service Worker registered', reg)
        })
        .catch(err => {
          console.error('❌ Service Worker registration failed:', err)
        })
    }
    this.pushService.registerPush(this.userId, this.publicVapidKey)
    if (
      this.api.GetUserData('Logged_In') == 'TRUE' &&
      this.api.GetUserData('session_status') == 'FALSE'
    ) {
      this.StartSession()
    }
    if (
      this.api.GetUserData('Logged_In') == 'TRUE' &&
      this.api.GetUserData('session_status') == 'TRUE'
    ) {
      this.CheckSessionExpired()
    }
  }

  addBodyClass (cls: any) {
    this.renderer.addClass(this.document.body, cls)
  }

  removeBodyClass (cls: any) {
    this.renderer.removeClass(this.document.body, cls)
  }

  StartSession () {
    if (this.api.GetUserData('Logged_In') == 'TRUE') {
      var SessionExpired = this.api.GetUserData('session_time')
      // var countdown = SessionExpired * 60 * 1000 // 30 minutes
      var countdown = SessionExpired * 60 * 1000 // 30 minutes

      this.interval = setInterval(() => {
        countdown -= 1000
        var min = Math.floor(countdown / (60 * 1000))
        var sec = Math.floor((countdown - min * 60 * 1000) / 1000)

        if (countdown <= 0) {
          clearInterval(this.interval)
          if (this.api.GetUserData('Logged_In') == 'TRUE') {
            this.CheckSessionExpired()
          }
        }
      }, 1000) //1000ms. = 1sec.
    }
  }

  CheckSessionExpired (): void {
    const dialogRef = this.dialog.open(SessionExpiredComponent, {
      width: '40%',
      height: '35%',
      disableClose: true,
      data: { Id: 0 }
    })
    dialogRef.afterClosed().subscribe(result => {
      if (
        this.api.GetUserData('Logged_In') == 'TRUE' &&
        this.api.GetUserData('session_status') == 'FALSE'
      ) {
      }
    })
  }
}
