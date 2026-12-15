import { Component, Inject } from '@angular/core'
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

@Component({
  selector: 'app-sr-details',
  templateUrl: './booked-policy-details.component.html',
  styleUrls: ['./booked-policy-details.component.css']
})
export class BookedPolicyDetailsComponent {
  id: any = 0
  srData: any = []

  constructor (
    public dialogRef: MatDialogRef<BookedPolicyDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService
  ) {
    this.id = this.data.id

    this.getData()
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  getData () {
    this.api.IsLoading()
    this.api.HttpGet('v1/business-login/SR/details?id=' + this.id).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.srData = result['data']
        } else {
          //this.CloseModel();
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

  UploadDocs (event: any, Type: any) {}
}
