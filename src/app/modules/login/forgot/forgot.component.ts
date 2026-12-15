import { Component } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { ApiService } from 'src/app/utl/api.service'
import { ConfirmedValidator } from '../../../utl/confirmed.validator'

@Component({
  selector: 'app-forgot',
  templateUrl: './forgot.component.html',
  styleUrls: ['./forgot.component.css']
})
export class ForgotComponent {
  loginForm: FormGroup
  isSubmitted = false

  changepasswordForm: FormGroup
  isSubmitted2 = false

  Captcha_Id: any = ''

  changepasswordFormView: any = 0
  username: string = ''
  id: any = 0

  constructor (
    private router: Router,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.loginForm = this.formBuilder.group({
      Email: ['']
    })

    this.changepasswordForm = this.formBuilder.group(
      {
        otp: ['', [Validators.required]],
        pass: ['', [Validators.required]],
        confirm_pass: ['', [Validators.required]]
      },
      {
        validator: ConfirmedValidator('pass', 'confirm_pass')
      }
    )

    if (this.api.GetUserData('Logged_In') == 'TRUE') {
      //this.router.navigate(['/dashboard']);
    } else {
      //this.router.navigate(['/']);
    }
  }

  get formControls () {
    return this.loginForm.controls
  }

  get fcc () {
    return this.changepasswordForm.controls
  }

  login () {
    //console.log(this.loginForm.value);
    this.isSubmitted = true
    if (this.loginForm.invalid) {
      return
    } else {
      const fields = this.loginForm.value
      this.username = fields.Email // Save username for the next API call

      const payload = { username: this.username }

      this.api.IsLoading()
      this.api.HttpLogin('v1/bpm/forgotPassword', payload).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.api.toast('sucess', result['data']['message'])

            this.changepasswordFormView = 1
            this.id = result['id']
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
    }
  }

  ResendOTP () {
    this.login()
  }

  updatePass () {
    //console.log(this.loginForm.value);
    this.isSubmitted2 = true
    if (this.changepasswordForm.invalid) {
      return
    } else {
      const fields = this.changepasswordForm.value
      const formData = new FormData()

      const payload = {
        username: this.username,
        otp: fields.otp,
        newPassword: fields.pass,
        confirmPassword: fields.confirm_pass
      }

      this.api.IsLoading()
      this.api.HttpLogin('v1/bpm/resetPassword', payload).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.api.toast('sucess', result['data']['message'])

            this.router.navigate(['/'])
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
          //this.api.toast('error',err.error.errors[0].displayMessage);
        }
      )
    }
  }
}
