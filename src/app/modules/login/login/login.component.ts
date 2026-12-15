import { Component } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { Router, ActivatedRoute } from '@angular/router'
import { ApiService } from 'src/app/utl/api.service'

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup
  isSubmitted = false

  flag: any = 0
  is_otp_sent: any = 0
  Captcha_Id: any = ''
  enc_user_id: any = ''

  id: any = ''
  expiryToken: any = ''

  constructor (
    private router: Router,
    public activatedRoute: ActivatedRoute,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.loginForm = this.formBuilder.group({
      Username: ['', Validators.required],
      Password: ['', Validators.required],
      OTP: ['']
    })

    if (this.api.GetUserData('Logged_In') == 'TRUE') {
      this.router.navigate(['/dashboard'])
    } else {
      //this.router.navigate(['/']);
    }

    //http://localhost:5000/posp-login?i=Q25PeHdmVmdOc0xqMmYrbWYwRGFZdz09&t=dGxLZ25rdW1oMzBjcFBUOTBOY0p2Zz09

    this.id = this.activatedRoute.snapshot.queryParamMap.get('i') //id
    this.expiryToken = this.activatedRoute.snapshot.queryParamMap.get('t') //expiryToken
    if (typeof this.id === 'undefined' || this.id == null) {
      this.id = ''
      this.expiryToken = ''
    } else {
      this.posplogin()
    }
  }

  get formControls () {
    return this.loginForm.controls
  }

  LoginWithOtp () {
    if (this.flag == 0) {
      this.flag = 1
      this.loginForm.get('Password')?.setValidators(null)
      this.loginForm.get('OTP')?.setValidators(null)
    } else {
      this.flag = 0

      this.is_otp_sent = 0

      this.loginForm.get('Password')?.setValidators([Validators.required])
      this.loginForm.get('OTP')?.setValidators([Validators.required])
    }

    this.loginForm.get('OTP')?.updateValueAndValidity()
    this.loginForm.get('Password')?.updateValueAndValidity()
  }

  login () {
    //console.log(this.loginForm.value);
    this.isSubmitted = true
    if (this.loginForm.invalid) {
      return
    } else {
      const fields = this.loginForm.value
      const postData = {
        username: fields['Username'],
        password: fields['Password']
      }

      let apiurl = 'v1/bpm/userLogin'

      if (this.is_otp_sent == 1) {
        apiurl = 'v1/employee/User/VerifyOtp'
      }

      this.api.IsLoading()
      this.api.HttpLogin(apiurl, postData).then(
        (result: any) => {
          this.api.HideLoading()
          console.log('User Login Details:- ', result)
          if (result['data']['status'] == true) {
            this.api.toast('success', result['data']['message'])

            if (this.flag == 0 || this.is_otp_sent == 1) {
              localStorage.setItem(
                'User',
                JSON.stringify(result['data']['data'])
              )

              if (
                result['data']['data']['Type'] == '2' &&
                result['data']['data']['status'] == '6'
              ) {
                window.location.replace('/training/start')
              } else {
                window.location.replace('/dashboard')
              }
            } else {
              //otp
              this.is_otp_sent = 1
              this.enc_user_id = result['data']['id']
            }
          } else {
            //alert(result['message']);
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

  posplogin () {
    const formData = new FormData()

    formData.append('id', this.id)
    formData.append('expiryToken', this.expiryToken)

    this.api.IsLoading()

    setTimeout(() => {
      this.api.HttpLogin('v1/employee/User/posplogin', formData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            this.api.toast('sucess', result['message'])

            localStorage.setItem('User', JSON.stringify(result['data']))
            //this.api.changeMessage({IsLogged :"TRUE"});
            //window.location.reload();
            //window.location.hostname+
            // if(result['Type'] == '2' && result['status'] == '6'){
            //   window.location.replace("/training/start");
            // }else{
            //   window.location.replace("/dashboard");
            // }
            window.location.replace('/dashboard')
            //this.router.navigateByUrl('/dashboard');
          } else {
            //alert(result['message']);
            this.api.toast('warning', result['message'])
          }
        },
        err => {
          // Error log
          //console.log(err.message);
          this.api.HideLoading()
          //alert(err.message);
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
    }, 1000)
  }
}
