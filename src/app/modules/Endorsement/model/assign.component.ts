import { Component, Inject, OnInit } from '@angular/core'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'

@Component({
  selector: 'app-assign-ops',
  templateUrl: './assign.component.html',
  styleUrls: ['./assign.component.css']
})
export class AssignOpsComponent {
  searchTxt: string = ''
  rm_ar: any = []
  pos_id: any
  rm_id: any

  searchForm: FormGroup
  isSubmitted = false

  constructor (
    public dialogRef: MatDialogRef<AssignOpsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.pos_id = this.data.pos_id
    this.rm_id = this.data.rm_id

    this.searchForm = this.formBuilder.group({
      selected_rm_id: [this.rm_id == 0 ? '' : this.rm_id, [Validators.required]]
    })

    this.getData()
    console.log(this.searchForm," search data")
    console.log('data', data)
  }

  get formControls () {
    return this.searchForm.controls
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  getData () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getAllRms', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.rm_ar = result['data']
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

  submitForm () {
    this.isSubmitted = true
    if (this.searchForm.invalid) {
      return
    } else {
      var selected_rm_id = this.searchForm.get('selected_rm_id')?.value
      //alert(selected_rm_id);
     
        let postData = {
          id: this.data.row.id,
          assign: selected_rm_id
        }

        this.api.IsLoading()
        this.api.HttpPost('v1/bpm/endorsement/assignTo', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['message'])

              this.CloseModel()
              window.location.reload();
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
}
