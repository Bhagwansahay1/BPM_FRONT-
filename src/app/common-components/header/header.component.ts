import { Component, ChangeDetectorRef } from '@angular/core'
import { ApiService } from 'src/app/utl/api.service'
import { SocketService } from 'src/app/utl/socket.service'
import { Router } from '@angular/router'
declare var $: any

interface LogoutResponse {
  status: string
  message?: string
}
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  username: string = ''
  loginType: any = 0
  userId: any = ''
  notificationData: any = []
  currentHost: any
  leadToggleValue: any
  mode: any

  constructor (
    public api: ApiService,
    private socketService: SocketService,
    private cdr: ChangeDetectorRef,
    public router: Router
  ) {
    this.username = this.api.GetUserData('Name')
    this.userId = this.api.GetUserData('User_Id')

    //Type => 1=employee,2=posp
    this.loginType = this.api.GetUserData('Type')
  }
  ngOnInit (): void {
    this.leadToggleValue = localStorage.getItem('leadToggle')
    this.mode = localStorage.getItem('Mode')

    this.currentHost = window.location.hostname
    console.log('current host', this.currentHost)

    if (
      this.currentHost === 'bpm.insurance24.in' ||
      this.currentHost === 'uatbpm.flaskitsolutions.com' ||
      this.currentHost === 'localhost'
    ) {
      // Connect only if not already connected
      if (!this.socketService.isConnected()) {
        this.getUnreadNotifications()
        this.socketService.connect(this.userId)

        this.socketService.on('notification', data => {
          console.log('New message:', data)
          this.api.toast('success', data.message)
          this.getUnreadNotifications()
        })
      }
    } else {
      // Disconnect if connected and the condition no longer holds
      if (this.socketService.isConnected()) {
        this.socketService.disconnect()
      }
    }
  }

  goToAllNotifications () {
    this.router.navigate(['/notification/notification-list'])
  }

  getUnreadNotifications () {
    let postData = {
      pageNo: '',
      pageSize: 5
    }
    this.api.IsLoading()
    this.api.HttpPost(`v1/bpm/getUnreadNotifications`, postData).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          this.notificationData = result['data']['data']['leads']
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err?.error?.errors[0]?.displayMessage)
      }
    )
  }

  markRead (item: any) {
    let postData = {
      lead_id: item.lead_id,
      id: item.id
    }
    this.api.IsLoading()
    this.api.HttpPost(`v1/bpm/markNotificationsRead`, postData).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          // this.notificationData = result['data']['data']['leads']
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  logoutBtn () {
    //this.api.logout();

    let postdata = {}
    localStorage.removeItem('User')
    localStorage.removeItem('Filters')
    window.location.reload()
    this.api.HttpPost('v1/bpm/userlogout', postdata).then((res: any) => {
      console.log('Logout Response:- ', res)
      if (res?.status == 'success') {
        localStorage.removeItem('Filters')
        localStorage.removeItem('User')
        localStorage.setItem('Logged_In', 'FALSE')
        if (this.loginType == '2') {
          if (window.location.hostname == 'bpm.expertcover.in') {
            window.location.replace('https://pos.expertcover.in')
          } else if (window.location.hostname == 'uatbpm.expertcover.in') {
            window.location.replace('https://uatpos.expertcover.in')
          } else {
            window.location.reload()
          }
        } else {
          window.location.reload()
        }
      } else {
        this.api.toast('error', 'Something Wend Wrong')
      }
    })
  }

  toggleClicked (event: MouseEvent) {
    //alert();
    //var target = event.srcElement.id;
    var body = $('body')
    var menu = $('#sidebar-menu')

    // toggle small or large menu
    if (body.hasClass('nav-md')) {
      menu.find('li.active ul').hide()
      menu.find('li.active').addClass('active-sm').removeClass('active')
    } else {
      menu.find('li.active-sm ul').show()
      menu.find('li.active-sm').addClass('active').removeClass('active-sm')
    }
    body.toggleClass('nav-md nav-sm')
  }

  leadToggle (e: any, mode: string) {
    let postData = {
      toggle: e
    }
    this.api.IsLoading()
    this.api.HttpPost(`v1/bpm/epc/toggleLive`, postData).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          localStorage.setItem('leadToggle', e)
          localStorage.setItem('Mode', mode)
          window.location.reload()
          // this.cdr.detectChanges();
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }
}
