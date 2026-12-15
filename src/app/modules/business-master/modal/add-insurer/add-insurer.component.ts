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
  selector: 'app-add-insurer',
  templateUrl: './add-insurer.component.html',
  styleUrls: ['./add-insurer.component.css']
})
export class AddInsurerComponent {
  addForm: FormGroup
  isSubmitted = false
  id: any = 0

  constructor (
    public dialogRef: MatDialogRef<AddInsurerComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id

    this.addForm = this.formBuilder.group({
      name: [this.data.name, Validators.required],
      status: [this.data.status == '2' ? '2' : '1', Validators.required]
    })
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

  submitForm () {
    console.log('this.ID', this.id)

    //console.log(this.addForm.value);
    this.isSubmitted = true
    if (this.addForm.invalid) {
      return
    } else {
      const fields = this.addForm.value

      let postData = {
        user_id: this.api.GetUserData('User_Id'),
        name: fields['name'],
        status: fields['status'],
        id: this.id
      }
      const formData = new FormData()

      formData.append('id', this.id)
      formData.append('name', fields['name'])
      formData.append('status', fields['status'])

      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('v1/bpm/addOfflineInsurer', postData).then(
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
        this.api.HttpPost('v1/bpm/editOfflineInsurer', postData).then(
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
