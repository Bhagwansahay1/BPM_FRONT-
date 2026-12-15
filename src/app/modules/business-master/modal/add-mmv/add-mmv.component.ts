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
  selector: 'app-add-mmv',
  templateUrl: './add-mmv.component.html',
  styleUrls: ['./add-mmv.component.css']
})
export class AddMmvComponent {
  addForm: FormGroup
  isSubmitted = false
  id: any = 0

  filter: any = []

  searchTxt: string = ''

  constructor (
    public dialogRef: MatDialogRef<AddMmvComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id

    this.addForm = this.formBuilder.group({
      lob: ['Motor', [Validators.required]],
      product: ['', [Validators.required]],
      policy_type: ['', [Validators.required]],
      tenure_category: ['', [Validators.required]],
      class: ['', [Validators.required]],
      make: ['', [Validators.required]],
      model: ['', [Validators.required]],
      variant: ['', [Validators.required]],
      fuel_type: ['', [Validators.required]],
      body_type: ['', [Validators.required]],
      seating_capacity: ['', [Validators.required]],
      gvw_cc: ['', [Validators.required]],
      status: ['']
    })

    this.get_row()
  }

  get formControls () {
    return this.addForm.controls
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  get_row () {
    this.api.IsLoading()
    this.api.HttpGet('v1/business-master/MMV/get_row?id=' + this.id).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == true) {
          this.filter['products'] = result['data']['products']

          this.addForm.patchValue(result['data']['row'])
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
        this.api.HideLoading()
      }
    )
  }

  getPolicyType (e: any) {
    const formData = new FormData()
    formData.append('lob', this.addForm.get('lob')?.value)
    formData.append('product', e)

    this.api.IsLoading()
    this.api
      .HttpPost('v1/business-login/SR/policy_type_in_add_mmv', formData)
      .then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            this.filter['policy_type'] = result['data']
          } else {
            //alert(result['message']);
            this.api.toast('warning', result['message'])
          }
        },
        err => {
          // Error log
          //console.log(err.message);
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
  }

  getTenureCategory (e: any) {
    const formData = new FormData()
    formData.append('lob', this.addForm.get('lob')?.value)
    formData.append('product', this.addForm.get('product')?.value)
    formData.append('policy_type', e)

    this.api.IsLoading()
    this.api.HttpPost('v1/business-login/SR/tenure_category', formData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.filter['tenure_category'] = result['data']
        } else {
          //alert(result['message']);
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        // Error log
        //console.log(err.message);
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }
  getClass (e: any) {
    const formData = new FormData()
    formData.append('lob', this.addForm.get('lob')?.value)
    formData.append('product', this.addForm.get('product')?.value)
    formData.append('policy_type', this.addForm.get('policy_type')?.value)
    formData.append('sub_product', '')
    formData.append('tenure_category', e)

    this.api.IsLoading()
    this.api.HttpPost('v1/business-login/SR/get_class', formData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.filter['class'] = result['data']
        } else {
          //alert(result['message']);
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        // Error log
        //console.log(err.message);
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
      const formData = new FormData()

      formData.append('id', this.id)
      formData.append('lob', fields['lob'])
      formData.append('product', fields['product'])
      formData.append('policy_type', fields['policy_type'])
      formData.append('tenure_category', fields['tenure_category'])
      formData.append('class', fields['class'])
      formData.append('make', fields['make'])
      formData.append('model', fields['model'])
      formData.append('variant', fields['variant'])
      formData.append('fuel_type', fields['fuel_type'])
      formData.append('body_type', fields['body_type'])
      formData.append('seating_capacity', fields['seating_capacity'])
      formData.append('gvw_cc', fields['gvw_cc'])
      formData.append('status', fields['status'])

      this.api.IsLoading()
      this.api.HttpPost('v1/business-master/MMV/index', formData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            this.api.toast('success', result['message'])
            this.CloseModel()
          } else {
            //alert(result['message']);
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
