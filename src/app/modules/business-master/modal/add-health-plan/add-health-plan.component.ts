import { Component, Inject } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

@Component({
  selector: 'app-add-health-plan',
  templateUrl: './add-health-plan.component.html',
  styleUrls: ['./add-health-plan.component.css']
})
export class AddHealthPlanComponent {
  addForm: FormGroup
  isSubmitted = false
  id: any = 0
  insurer: any = []
  searchTxt: string = ''

  constructor (
    public dialogRef: MatDialogRef<AddHealthPlanComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id

    this.addForm = this.formBuilder.group({
      plan: [this.data.plan, Validators.required],
      insurerId: [this.data.insurerId, Validators.required],
      status: [this.data.status, Validators.required]
    })
    this.getInsurer()
  }

  get formControls () {
    return this.addForm.controls
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    }
  }

  getInsurer () {
    this.api.HttpPost('v1/bpm/getOfflineInsurer', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.insurer = result['data']['insurers'].map((x: any) => {
            return {
              name: x['insurerName'],
              insurerId: x['insurerId'],
              ...x
            }
          })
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
    //console.log(this.addForm.value);
    this.isSubmitted = true
    if (this.addForm.invalid) {
      return
    } else {
      const fields = this.addForm.value

      let postData = {
        plan: fields['plan'],
        insurerId: fields['insurerId'],
        status: fields['status'],
        id: this.id
      }

      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('v1/bpm/addHealthPlan', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['data']['message'])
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
      } else {
        this.api.HttpPost('v1/bpm/editHealthPlan', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['data']['message'])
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
}
