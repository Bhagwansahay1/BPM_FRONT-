import { Component, Inject } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

interface TenureCategory {
  product: string
  id: number
  class: string
  name: string
}
@Component({
  selector: 'app-add-product',
  templateUrl: './add-product.component.html',
  styleUrls: ['./add-product.component.css']
})
export class AddProductComponent {
  addForm: FormGroup
  isSubmitted = false
  id: any = 0

  filterArr: any = {}
  filter: any = {}
  lobArr: any = []
  tenureArr: any = []
  classArr: any = []
  searchTxt: string = ''

  constructor (
    public dialogRef: MatDialogRef<AddProductComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id

    this.addForm = this.formBuilder.group({
      lob: ['', Validators.required],
      product: ['', Validators.required],
      policy_type: ['', Validators.required],
      tenure_category: ['', Validators.required],
      class: ['', Validators.required],
      tp_premium: ['', Validators.required],
      per_passenger_cost: ['', Validators.required],
      new: [''],
      rollover: [''],
      renewal: [''],
      used: [''],
      status: ['', Validators.required]
    })

    this.getFilter()
    this.getLob()
    if (this.id != 0) {
      this.getProductDetails()
    }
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

    if (name == 'tenure_category') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9+\s]/g, '')
        .substring(0, 50)
    } else if (name == 'class') {
      inputElement.value = inputElement.value.replace(
        /[^a-zA-Z0-9\s<>=()]/g,
        ''
      )
      inputElement.value = inputElement.value.substring(0, 50)
    } else if (name == 'tp_premium') {
      inputElement.value = inputElement.value.replace(/[^0-9]/g, '')
      inputElement.value = inputElement.value.substring(0, 5)
    } else if (name == 'per_passenger_cost') {
      inputElement.value = inputElement.value.replace(/[^0-9]/g, '')
      inputElement.value = inputElement.value.substring(0, 5)
    }
  }

  getFilter () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.filterArr = result['data']
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
      }
    )
  }

  getPolicyType (e: any) {
    let postData = {
      lob: this.addForm.get('lob')?.value,
      product: e?.target?.value
    }
    this.getClass(e?.target?.value)
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getMmvPolicyType', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filter['policy_type'] = result['data']['data']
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

  getTenureCategory (e: any) {
    let postData = {
      lob: this.addForm.get('lob')?.value,
      product: this.addForm.get('product')?.value,
      policy_type: e?.target?.value
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getTenureByPolicyType', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.tenureArr = result['data']['data'].map((x: any) => {
            return {
              name: x['tenure_category'],
              ...x
            }
          })
          if (this.id != 0) {
            // this.getClass(this.tenureArr['forms']['form_1']['tenure_category'])
          }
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
    let postData = {
      vehicleType: e
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getVehicleClass', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.classArr = result['data'].map((x: any) => ({ class: x }))
          console.log('Classssss', this.classArr)
          if (this.id != 0) {
            // this.getClass(this.tenureArr['forms']['form_1']['tenure_category'])
          }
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

  // getClass (e: any) {
  //   let reques: TenureCategory[] = this.tenureArr
  //   let vFilter = this.addForm.get('product')?.value
  //   let tcFilter = e

  //   this.classArr = reques
  //     .filter(
  //       (item: TenureCategory) =>
  //         item.product == vFilter && item.name == tcFilter
  //     )
  //     .map(item => ({ class: item.class }))
  // }

  getLob () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getLob', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.lobArr = result['data']['lob']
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

  getProductDetails () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getProductDetail', { id: this.id }).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          const productData = result['data']
          if (this.id != 0) {
            // this.getTenureCategory(productData.policy_type)
            this.getClass(productData.product)
          }
          // Pre-fill the form with the retrieved product data
          this.addForm.patchValue({
            lob: productData.lob,
            product: productData.product,
            policy_type: productData.policy_type,
            tenure_category: productData.tenure_category,
            class: productData.class,
            tp_premium: productData.tp_premium,
            per_passenger_cost: productData.per_passenger_cost,
            new: productData.new,
            rollover: productData.rollover,
            renewal: productData.renewal,
            used: productData.used,
            status: productData.status
          })

          // Optionally, set the filters (e.g., policy_type) based on the fetched data
          const postData = {
            lob: productData.lob,
            product: productData.product
          }
          this.api.HttpPost('v1/bpm/getMmvPolicyType', postData).then(
            (result: any) => {
              if (result['status'] === 'success') {
                this.filter['policy_type'] = result['data']['data'] || []
              }
            },
            (err: any) => {
              this.api.toast('error', 'Network Error: ' + err.message)
            }
          ) // assuming `policy_types` is part of the response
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

  submitForm () {
    this.isSubmitted = true
    if (this.addForm.invalid) {
      return
    } else {
      const fields = this.addForm.value

      let postData = {
        product: fields['product'],
        lob: fields['lob'],
        policy_type: fields['policy_type'],
        tenure_category: fields['tenure_category'],
        class: fields['class'],
        tp_premium: fields['tp_premium'],
        per_passenger_cost: fields['per_passenger_cost'],
        new: fields['new'],
        rollover: fields['rollover'],
        renewal: fields['renewal'],
        used: fields['used'],
        status: fields['status'],
        id: this.id
      }

      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('v1/bpm/addProduct', postData).then(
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
        this.api.HttpPost('v1/bpm/editProduct', postData).then(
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
