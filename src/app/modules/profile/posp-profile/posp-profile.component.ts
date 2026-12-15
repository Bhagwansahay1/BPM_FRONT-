import { Component, Inject, OnInit } from '@angular/core'
import { ApiService } from 'src/app/utl/api.service'
import moment from 'moment'
@Component({
  selector: 'app-posp-profile',
  templateUrl: './posp-profile.component.html',
  styleUrls: ['./posp-profile.component.css']
})
export class PospProfileComponent {
  row: any = []

  constructor (public api: ApiService) {
    this.getData()
  }

  formatDocumentTimestamps(documents: any[]) {
      if (!Array.isArray(documents)) {
        return []; // Ensure it's an array
      }
    
      return documents.map((doc) => ({
        ...doc,
        update_stamp: doc.update_stamp
          ? moment(doc.update_stamp).format('LLL') // Format if update_stamp exists
          : null,
        add_stamp: doc.add_stamp
          ? moment(doc.add_stamp).format('LLL') // Format if add_stamp exists
          : null,
      }));
    }

  getData () {
    let postData = {
      // id: this.id
    }
    this.api.HttpPost('v1/bpm/getEmployeeDetails', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.row = result['data']
          if (Array.isArray(this.row['documents'])) {
            this.row['documents'] = this.formatDocumentTimestamps(
              this.row['documents']
            );
          }
        } else {
          alert(result['message'])
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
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
