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
  selector: 'app-pos-actions',
  templateUrl: './pos-actions.component.html',
  styleUrls: ['./pos-actions.component.css']
})
export class PosActionsComponent {
  searchTxt: string = ''
  rm_ar: any = []
  pos_id: any
  posp_stage: any = ''
  training_type: any = ''

  searchForm: FormGroup
  isSubmitted = false

  constructor (
    public dialogRef: MatDialogRef<PosActionsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.pos_id = this.data.id
    this.posp_stage = this.data.posp_stage
    this.training_type = this.data.type //1=training,2=exam

    console.log('POSP Stage', this.posp_stage)

    if (this.posp_stage == 6) {
      this.searchForm = this.formBuilder.group({
        status: ['complete-training'],
        remark: ['', [Validators.required]]
      })
    } else {
      this.searchForm = this.formBuilder.group({
        status: ['', [Validators.required]],
        remark: ['', [Validators.required]]
      })
    }

    //this.getData();
  }

  get formControls () {
    return this.searchForm.controls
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

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  getData () {
    this.api.IsLoading()
    this.api.HttpGet('v1/my-posp/POSP/getAllRMs?id=' + this.pos_id).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.rm_ar = result['data']
        } else {
          alert(result['message'])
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

  submitForm () {
    this.isSubmitted = true
    if (this.searchForm.invalid) {
      return
    } else {
      const formData = new FormData()

      formData.append('pos_id', this.pos_id)
      formData.append('posp_stage', this.posp_stage)
      formData.append('training_type', this.training_type)
      formData.append('status', this.searchForm.get('status')?.value)
      formData.append('remark', this.searchForm.get('remark')?.value)

      let postData = {
        pos_id: this.pos_id,
        posp_stage: this.posp_stage,
        training_type: this.training_type,
        status: this.searchForm.get('status')?.value,
        remark: this.searchForm.get('remark')?.value
      }

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/pospUpdateActions', postData).then(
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
}
