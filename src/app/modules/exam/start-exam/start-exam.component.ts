import { Component } from '@angular/core'
import { ApiService } from 'src/app/utl/api.service'
import { Router } from '@angular/router'

@Component({
  selector: 'app-start-exam',
  templateUrl: './start-exam.component.html',
  styleUrls: ['./start-exam.component.css']
})
export class StartExamComponent {
  TraningStatus: any = ''

  constructor (public api: ApiService, public router: Router) {}

  ngOnInit () {
    this.getTraningStatus()
  }

  getTraningStatus () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/training/TrainingStatus', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.TraningStatus = result['data']['TrainingStatus']['status']
        } else {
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

  statNow () {
    if (confirm('Are you sure, you want to start the Exam!!') == true) {
      this.router.navigate(['/exam'])
    }
  }
}
