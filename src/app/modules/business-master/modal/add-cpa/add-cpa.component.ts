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
  selector: 'app-add-cpa',
  templateUrl: './add-cpa.component.html',
  styleUrls: ['./add-cpa.component.css']
})
export class AddCpaComponent {
  addForm: FormGroup
  isSubmitted = false
  id: any = 0

  filterAr: any = []

  searchTxt: string = ''

  constructor (
    public dialogRef: MatDialogRef<AddCpaComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id

    this.addForm = this.formBuilder.group({
      ins_id: ['', Validators.required],
      product: ['', Validators.required],
      amount: ['', Validators.required],
      effective_date: ['', Validators.required]
    })

    this.filter()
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

    if (name == 'insurerName') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    } else if (name == 'amount') {
      inputElement.value = inputElement.value.replace(/[^0-9]/g, '')
      inputElement.value = inputElement.value.substring(0, 5)
    } else if (name == 'products') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    }
  }

  filter () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.filterAr = result['data']
          this.filterAr['insurer'] = result['data']['insurer'].map((x: any) => {
            return {
              name: x['insurerName'],
              insurerId: x['insurerId'],
              ...x
            }
          })
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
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
        name: fields['name'],
        status: fields['status'],
        id: this.id,
        product: fields['product'],
        ins_id: fields['ins_id'],
        amount: fields['amount'],
        effective_date: fields['effective_date']
      }
      const formData = new FormData()

      formData.append('id', this.id)
      formData.append('ins_id', fields['ins_id'])
      formData.append('product', fields['product'])
      formData.append('amount', fields['amount'])
      formData.append('effective_date', fields['effective_date'])

      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('v1/bpm/addCpaInsurer', postData).then(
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
        this.api.HttpPost('v1/bpm/editCpaInsurer', postData).then(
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
