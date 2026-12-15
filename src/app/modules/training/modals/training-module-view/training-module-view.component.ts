import { Component, ViewEncapsulation, Inject } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

@Component({
  selector: 'app-training-module-view',
  templateUrl: './training-module-view.component.html',
  styleUrls: ['./training-module-view.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class TrainingModuleViewComponent {
  id: any = 0
  type: any = ''
  dataAr: any = []
  contentHtmlStr: string = ''

  btnStatus: string = 'Yes'

  ckconfig = {
    height: 360,
    allowedContent: true
  }

  constructor (
    public dialogRef: MatDialogRef<TrainingModuleViewComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id
    this.type = this.data.type

    this.getData()
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  getData () {
    let postData = {
      id: this.id
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/training/ViewById', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.dataAr = result['data']

          this.contentHtmlStr = this.dataAr['data']['content']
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

  submit () {
    let postData = {
      id: this.id,
      content: this.contentHtmlStr
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/training/updateContent', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['message'])

          this.CloseModel()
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
}
