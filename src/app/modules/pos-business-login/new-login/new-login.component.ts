import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { Router, ActivatedRoute } from '@angular/router'

@Component({
  selector: 'app-new-login',
  templateUrl: './new-login.component.html',
  styleUrls: ['./new-login.component.css']
})
export class NewLoginComponent {
  id: any = 0

  form_I: FormGroup
  isSubmitted_I = false

  searchTxt: string = ''
  rmAr: any = [{ Id: 0, Name: 'NA' }]

  filterAr: any = []

  selectedFiles!: File

  RC_Copy_Front!: any
  RC_Copy_Back!: any
  Previous_Policy_Copy!: any
  Cheque_Payment_Recipt!: any
  Policy_PDF!: any
  Invoice!: any
  Other!: any

  srData: any = []

  KYC_DOB_MinDate: any
  KYC_DOB_MaxDate: any

  Basic_TP: any = 0
  TP_Premium: any = 0
  Per_Passenger_Cost: any = 0

  activeLob: any = ''
  apiURL: any = ''
  insurData!: any
  rm_ar: any = []
  maxDate: any
  constructor (
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router,
    public activatedRoute: ActivatedRoute
  ) {
    const today = new Date()
    this.maxDate = today.toISOString().split('T')[0]
    this.id = this.activatedRoute.snapshot.paramMap.get('id')
    this.activeLob = this.activatedRoute.snapshot.paramMap.get('type')

    this.form_I = this.formBuilder.group({
      agent_id: [''],
      rm_id: [''],

      lob: [this.activeLob, [Validators.required]],
      file_type: ['', [Validators.required]],
      issuance_date: ['', [Validators.required]],
      product: [''],
      policy_type: [''],
      vehicle_type: ['Normal'],

      // Registration_State_Code : ['RJ',[Validators.required,Validators.pattern("[a-zA-Z ]*$"),Validators.minLength(2), Validators.maxLength(2)]],
      // Registration_District_Code : ['14',[Validators.required,Validators.pattern("^[0-9]*$"),Validators.minLength(2), Validators.maxLength(2)]],
      // Registration_City_Code : ['GJ',[Validators.required,Validators.pattern("^$|^[A-Za-z0-9]+"), Validators.maxLength(3)]],
      // Registration_Code : ['1234',[Validators.required,Validators.pattern("^^[0-9]*$"),Validators.minLength(4), Validators.maxLength(4)]],

      Registration_State_Code: [''],
      Registration_District_Code: [''],
      Registration_City_Code: [''],
      Registration_Code: [''],
      rto_id: [''],
      insurerId: [''],
      policy_no: ['', [Validators.required]],

      customer_name: [''],
      customer_mobile_no: [
        '',
        [Validators.required, Validators.pattern('^((\\+91-?)|0)?[0-9]{10}$')]
      ],
      payment_mode: [''],
      net: [''],

      RC_Copy_Front: [''],
      RC_Copy_Back: [''],
      Previous_Policy_Copy: [''],
      Cheque_Payment_Recipt: [''],
      Policy_PDF: [''],
      Invoice: [''],
      Other: ['']
    })
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'name') {
      inputElement.value = inputElement.value.replace(/[^A-Za-z0-9\s]/g, '')
    } else if (name == 'Registration_Code') {
      inputElement.value = inputElement.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .substring(0, 12)
    } else if (name == 'RTO_Code') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'insurerName') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
      this.searchTxt = inputElement.value
    } else if (name == 'policy_no') {
      inputElement.value = inputElement.value
        // allow only A-Z, a-z, 0-9, /, -, space
        .replace(/[^a-zA-Z0-9\/\-\s]/g, '')

        // remove leading spaces/special chars (keep only alphanumeric at start)
        .replace(/^[^a-zA-Z0-9]+/, '')

        // remove trailing spaces/special chars
        .replace(/[^a-zA-Z0-9]+$/, '')

        // replace multiple spaces with a single space
        .replace(/\s{2,}/g, ' ')

        // limit to 50 chars
        .substring(0, 50)
    } else if (name == 'customer_name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    } else if (name == 'customer_mobile_no') {
      inputElement.value = inputElement.value
        .replace(/[^0-9]/g, '')
        .replace(/^([0-5])/, '')
      inputElement.value = inputElement.value.substring(0, 10)
    } else if (name == 'net') {
      inputElement.value = inputElement.value.replace(/[^0-9.]/g, '')
      inputElement.value = inputElement.value.substring(0, 10)
    }
  }

  ngOnInit () {
    this.getAllRMs()
    this.filters()

    if (this.api.GetUserData('Type') == '1') {
      this.form_I.get('agent_id')?.setValidators([Validators.required])
      this.form_I.get('rm_id')?.setValidators([Validators.required])

      this.form_I.get('agent_id')?.updateValueAndValidity()
      this.form_I.get('rm_id')?.updateValueAndValidity()
    }
  }

  get formControls () {
    return this.form_I.controls
  }

  getRTO () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getRto', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['rto'] = result['data']['rto'].map((x: any) => {
            return {
              name: x['RTO_Code'] + ' ' + x['registered_city_name'],
              ...x
            }
          })
        } else {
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

  filters () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr = result['data']
          this.insurData = this.filterAr['insurer'].map((x: any) => {
            return {
              name: x['insurerName'],
              ...x
            }
          })

          this.getRTO()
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

  getAllRMs () {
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

  getRmDetails (e: any) {
    let postData = {
      id: e
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getRmIdByUserId', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['rm'] = result['data']
          console.log('filterAr', this.filterAr)
          this.form_I.get('rm_id')?.setValue(this.filterAr['rm']['id'])
          // this.form_I.get('rm_name')?.setValue(this.filterAr['rm']['name'])
          // this.form_I.get('rm_id')?.updateValueAndValidity()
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

  serchAgent (e: any) {
    console.log('SearchAgent', e)
    let postData = {
      search: e
    }
    this.api.HttpPost('v1/bpm/searchAgent', postData).then(
      (result: any) => {
        if (result['status'] == 'success') {
          this.filterAr['agents'] = result['data']['data']
          console.log('FIlter', this.filterAr)
        } else {
          //alert(result['message']);
          //this.api.toast('warning',result['message']);
        }
      },
      err => {
        // Error log
        //console.log(err.message);
        //this.api.HideLoading();
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  async UploadDocss (event: any, Type: any) {
    this.selectedFiles = event.target.files[0]
    if (event.target.files && this.selectedFiles) {
      const str = this.selectedFiles.name
      const ar = str.split('.')
      const ext = ar[ar.length - 1].toLowerCase()

      if (['png', 'jpeg', 'jpg', 'pdf'].includes(ext)) {
        const file_size = this.selectedFiles.size
        const Total_Size = Math.round(file_size / 1024)

        if (Total_Size >= 1024 * 20) {
          this.api.toast('error', 'File size is greater than 20 MB')
          this.clearFileControl(Type)
        } else {
          // Encrypt the file and set the encrypted string to the respective field
          try {
            const encryptedString = await this.api.encryptAPI(
              this.selectedFiles
            )
            if (encryptedString) {
              // Set the encrypted file value to the respective form control based on the Type
              switch (Type) {
                case 'RC_Copy_Front':
                  // this.form_IV.get('photo')?.setValue(encryptedString);
                  this.RC_Copy_Front = encryptedString
                  break

                case 'RC_Copy_Back':
                  this.RC_Copy_Back = encryptedString
                  break
                case 'Previous_Policy_Copy':
                  this.Previous_Policy_Copy = encryptedString
                  break
                case 'Cheque_Payment_Recipt':
                  this.Cheque_Payment_Recipt = encryptedString
                  break
                case 'Policy_PDF':
                  this.Policy_PDF = encryptedString
                  break
                case 'Invoice':
                  console.log('Invoice Success')
                  this.Invoice = encryptedString

                  break
                case 'Other':
                  this.Other = encryptedString
                  break
                default:
                  console.error('Unknown file type:', Type)
              }
            }
          } catch (error) {
            console.error('Encryption failed:', error)
            this.api.toast('error', 'File encryption failed')
            this.clearFileControl(Type)
          }
        }
      } else {
        console.log('Extension is not valid!')
        this.api.toast(
          'error',
          'Please choose a valid file! Example: PNG, JPEG, JPG, PDF'
        )
        this.clearFileControl(Type)
      }
    }
  }

  clearFileControl (Type: string) {
    const control = this.form_I.get(Type)
    if (control) control.setValue('')
  }

  isChangeFile_Type () {
    var lob = this.form_I.value['lob']
    var file_type = this.form_I.value['file_type']
    var vehicle_type = this.form_I.value['vehicle_type']

    // console.log(lob);

    if (lob == 'Motor') {
      this.filterAr['policy_type'] = []

      this.form_I.get('product')?.setValue(null)
      this.form_I.get('policy_type')?.setValue(null)

      this.form_I.get('product')?.updateValueAndValidity()
      this.form_I.get('policy_type')?.updateValueAndValidity()

      this.form_I.get('Policy_PDF')?.setValidators([Validators.required])
      this.form_I.get('Invoice')?.setValidators(null)
      this.form_I.get('RC_Copy_Front')?.setValidators(null)
      this.form_I.get('RC_Copy_Back')?.setValidators(null)

      if (file_type == 'New') {
        // this.form_I.get('Registration_State_Code')?.setValidators(null);
        // this.form_I.get('Registration_District_Code')?.setValidators(null);
        // this.form_I.get('Registration_City_Code')?.setValidators(null);
        this.form_I.get('Registration_Code')?.setValidators(null)

        this.form_I.get('Invoice')?.setValidators(null)
      } else {
        // if(vehicle_type == 'Normal'){
        //   this.form_I.get('Registration_State_Code')?.setValidators([Validators.required,Validators.pattern("[a-zA-Z ]*$"),Validators.minLength(2), Validators.maxLength(2)]);
        //   this.form_I.get('Registration_District_Code')?.setValidators([Validators.required,Validators.pattern("^[0-9]*$"),Validators.minLength(2), Validators.maxLength(2)]);
        //   this.form_I.get('Registration_City_Code')?.setValidators([Validators.required,Validators.pattern("^$|^[A-Za-z0-9]+"), Validators.maxLength(3)]);
        //   this.form_I.get('Registration_Code')?.setValidators([Validators.required,Validators.pattern("^^[0-9]*$"),Validators.minLength(4), Validators.maxLength(4)]);
        // }else{
        //   this.form_I.get('Registration_State_Code')?.setValidators(null);
        //   this.form_I.get('Registration_District_Code')?.setValidators(null);
        //   this.form_I.get('Registration_City_Code')?.setValidators(null);
        //   this.form_I.get('Registration_Code')?.setValidators([Validators.required]);
        // }
        //end else

        this.form_I.get('Registration_Code')?.setValidators(null)

        if (file_type == 'Renewal' || file_type == 'Rollover') {
          this.form_I.get('RC_Copy_Front')?.setValidators(null)
          this.form_I.get('RC_Copy_Back')?.setValidators(null)
        } else {
        }
      }

      //this.form_I.get('Registration_Code')?.setValue(null);

      // this.form_I.get('Registration_State_Code')?.updateValueAndValidity();
      // this.form_I.get('Registration_District_Code')?.updateValueAndValidity();
      // this.form_I.get('Registration_City_Code')?.updateValueAndValidity();
      this.form_I.get('Registration_Code')?.updateValueAndValidity()

      this.form_I.get('Policy_PDF')?.updateValueAndValidity()
      this.form_I.get('Invoice')?.updateValueAndValidity()
      this.form_I.get('RC_Copy_Front')?.updateValueAndValidity()
      this.form_I.get('RC_Copy_Back')?.updateValueAndValidity()
    }
  }

  ChangeCase (e: any, inputName: any, type: any, form_step: any) {
    if (type == 'small') {
      var newValue = e.target.value.toLowerCase()
    } else if (type == 'capital') {
      var newValue = e.target.value.toUpperCase()
    }

    console.log(newValue)
    if (form_step == 'step_1') {
      this.form_I.get(inputName)?.setValue(newValue)
      this.form_I.get(inputName)?.updateValueAndValidity()
    } else if (form_step == 'step_2') {
    }
  }

  isChangeVehicle_Type () {
    this.isChangeFile_Type()
  }

  GetRegistrionNo (e: any, Type: any) {
    //console.log(e.target.value);

    if (Type == 1) {
      var code1 = this.form_I.get('Registration_State_Code')?.value
      if (code1.length == 2) {
        document.getElementById('Registration_District_Code')?.focus()
      }

      this.form_I.get('Registration_State_Code')?.setValue(code1.toUpperCase())
      this.form_I.get('Registration_State_Code')?.updateValueAndValidity()
    }

    if (Type == 2) {
      var code2 = this.form_I.get('Registration_District_Code')?.value
      if (code2.length == 2) {
        document.getElementById('Registration_City_Code')?.focus()
      }

      this.form_I
        .get('Registration_District_Code')
        ?.setValue(code2.toUpperCase())
      this.form_I.get('Registration_District_Code')?.updateValueAndValidity()
    }

    if (Type == 3) {
      var code3 = this.form_I.get('Registration_City_Code')?.value
      if (code3.length == 3) {
        document.getElementById('Registration_Code')?.focus()
      }

      this.form_I.get('Registration_City_Code')?.setValue(code3.toUpperCase())
      this.form_I.get('Registration_City_Code')?.updateValueAndValidity()
    }
  }

  getPolicyType (e: any) {
    let postData = {
      lob: this.form_I.get('lob')?.value,
      product: e
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getMmvPolicyType', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['policy_type'] = result['data']['data']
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
    if (this.activeLob == 'Health') {
      this.apiURL = 'addChildHealthBusinessLogin'
    } else {
      this.apiURL = 'addChildBusinessLogin'
    }
    console.log('Form Validation:- ', this.form_I)
    this.isSubmitted_I = true
    if (this.form_I.invalid) {
      return
    } else {
      let postFormData1: { [key: string]: any } = {}
      postFormData1['id'] = this.id

      Object.keys(this.form_I.controls).forEach(key => {
        const control = this.form_I.get(key)
        if (control) {
          postFormData1[key] = control.value
        }
      })

      postFormData1['RC_Copy_Front'] = this.RC_Copy_Front
      postFormData1['RC_Copy_Back'] = this.RC_Copy_Back
      postFormData1['Previous_Policy_Copy'] = this.Previous_Policy_Copy
      postFormData1['Cheque_Payment_Recipt'] = this.Cheque_Payment_Recipt
      postFormData1['Policy_PDF'] = this.Policy_PDF
      postFormData1['Invoice'] = this.Invoice
      postFormData1['Other'] = this.Other

      this.api.IsLoading()
      this.api.HttpPost(`v1/bpm/${this.apiURL}`, postFormData1).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.api.toast('success', result['message'])

            this.router.navigate([
              '/posp-business-login/report/' + this.activeLob
            ])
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
