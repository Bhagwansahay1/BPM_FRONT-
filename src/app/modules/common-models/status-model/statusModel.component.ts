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
  selector: 'app-sp-actions',
  templateUrl: './statusModel.component.html',
  styleUrls: ['./statusModel.component.css']
})
export class StatusModelComponenet {
  searchTxt: string = ''
  rm_ar: any = []
  pos_id: any
  posp_stage: any = ''
  training_type: any = ''

  searchForm: FormGroup
  isSubmitted = false
  currentStatus: any

  constructor (
    public dialogRef: MatDialogRef<StatusModelComponenet>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.pos_id = this.data.row.id
    this.currentStatus = this.data.row.status

    this.searchForm = this.formBuilder.group({
      status: ['', [Validators.required]],
      remark: ['', [Validators.required]]
    })
  }

  get formControls () {
    return this.searchForm.controls
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'remark') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9@.\s]/g, '')
        .substring(0, 50)
      const atCount = (inputElement.value.match(/@/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length

      if (atCount > 1 || dotCount > 2) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    }
  }

  submitForm () {
    this.isSubmitted = true
    if (this.searchForm.invalid) {
      return
    } else {
      let postData = {
        id: this.pos_id,
        status: this.searchForm.get('status')?.value,
        remark: this.searchForm.get('remark')?.value
      }

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/approveFirm', postData).then(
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
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
    }
  }
}
