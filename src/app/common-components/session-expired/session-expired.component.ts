import { Component, OnInit, Inject } from '@angular/core'
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog'
//import { FormBuilder, FormGroup, Validators } from  '@angular/forms';
import { ApiService } from 'src/app/utl/api.service'
import { Router } from '@angular/router'

@Component({
  selector: 'app-session-expired',
  templateUrl: './session-expired.component.html',
  styleUrls: ['./session-expired.component.css']
})
export class SessionExpiredComponent {
  interval: any
  timerString: any = 0

  constructor (
    public dialogRef: MatDialogRef<SessionExpiredComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    //private formBuilder: FormBuilder,
    public api: ApiService,
    private router: Router
  ) {}

  ngOnInit () {
    let sesiondata = {
      Logged_In: 'TRUE',
      session_status: 'TRUE',
      Name: this.api.GetUserData('Name'),
      Profile: this.api.GetUserData('Profile'),
      Type: this.api.GetUserData('Type'),
      User_Id: this.api.GetUserId(),
      Token: this.api.GetUserData('Token'),
      RefreshToken: this.api.GetUserData('RefreshToken'),
      session_time: this.api.GetUserData('session_time'),
      status: this.api.GetUserData('status'),
      code: this.api.GetUserData('code'),
    }

    localStorage.setItem('User', JSON.stringify(sesiondata))

    this.StartTimer()
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Close'
    })
  }

  StartTimer () {
    var SessionExpired = 1
    //console.log("SessionExpired Time :- " + SessionExpired);
    var countdown = SessionExpired * 60 * 1000 // 30 minutes
    this.interval = setInterval(() => {
      countdown -= 1000
      var min = Math.floor(countdown / (60 * 1000))
      var sec = Math.floor((countdown - min * 60 * 1000) / 1000)

      if (countdown <= 0) {
        //alert("30 min!");
        clearInterval(this.interval)
        this.api.logout()
        //doSomething();
      } else {
        //console.log(min + " : " + sec);
        this.timerString = sec
      }
    }, 1000) //1000ms. = 1sec.
  }

  ExtendSession () {
    const userDataString: any = localStorage.getItem('User');

    clearInterval(this.interval)
    let postData = {
      user_id: this.api.GetUserId()
    }
    // console.log('Session API Response:- ', this.api.HttpPost('v1/bpm/extendSession', postData))

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/extendSession', postData).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success' || result['status'] == true) {
          this.api.toast('sucess', result['data']['message'])
          let userData = JSON.parse(userDataString);
          userData.Token = result?.data?.accessToken
          userData.RefreshToken = result?.data?.refreshToken
          userData.session_status = 'FALSE'
          localStorage.setItem('User', JSON.stringify(userData))
          this.CloseModel()
        } else {
          this.api.toast('warning', result?.data['message'])
        }
      },
      err => {
        this.api.logout()
        this.api.HideLoading()
        // this.api.toast('error', err?.error?.errors[0]?.displayMessage)
      }
    )
  }
}
