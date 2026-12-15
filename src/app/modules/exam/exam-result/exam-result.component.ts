import { Component } from '@angular/core'
import { ApiService } from 'src/app/utl/api.service'
import { Router } from '@angular/router'

@Component({
  selector: 'app-exam-result',
  templateUrl: './exam-result.component.html',
  styleUrls: ['./exam-result.component.css']
})
export class ExamResultComponent {
  exam_status: any = ''
  certificate_no: any = ''

  constructor (public api: ApiService, public router: Router) {}

  ngOnInit () {
    this.getData()
  }

  getData () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/exam/result', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.exam_status = result['data']['exam_status']
          this.certificate_no = result['data']['certificate_no']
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

  DownloadCertificate () {
    let url =
      this.api.apiUrl +
      '/v1/my-posp/POSP/certificate?type=pdf-view&id=' +
      this.api.GetUserData('User_Id')
    window.open(
      url,
      'POSP Certificate',
      'width=700,height=600,toolbar=0,menubar=0,location=0'
    )
  }
}
