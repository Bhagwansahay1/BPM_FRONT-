import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { Router, ActivatedRoute } from '@angular/router'
import * as CryptoJS from 'crypto-js'
@Component({
  selector: 'app-add-posp',
  templateUrl: './add-posp.component.html',
  styleUrls: ['./add-posp.component.css']
})
export class AddPospComponent {
  stepI: any = 1
  stepII: any = 0
  stepIII: any = 0
  stepIV: any = 0
  stepV: any = 0

  stepDoneI: any = 0
  stepDoneII: any = 0
  stepDoneIII: any = 0
  stepDoneIV: any = 0
  stepDoneV: any = 0

  form_I: FormGroup
  isSubmitted_I = false

  form_II: FormGroup
  isSubmitted_II = false

  form_III: FormGroup
  isSubmitted_III = false

  form_IV: FormGroup
  isSubmitted_IV = false

  id: any = 0
  type: any = ''
  redirectUrl: any = ''

  row: any = []
  fillterAr: any = []
  rm_users: any = []
  branchAr: any = []
  experienceAr: any = []
  bloodGroupAr: any = []

  selectedFiles!: File

  documentsArr: any = []

  AadharCardFront!: any
  AadharCardBack!: any
  PanCard!: any
  Photo!: any
  qualification!: any
  cheque!: any
  Other!: any
  signature!: any

  emp_Status: any = 0

  statesAr: any = [{ Id: 0, Name: 'NA' }]
  districtAr: any = [{ Id: 0, Name: 'NA' }]
  cityAr: any = [{ Id: 0, Name: 'NA' }]
  pincodeAr: any = [{ Id: 0, Name: 'NA' }]
  banksAr: any = [{ Id: 0, Name: 'NA' }]
  banksData: any = [{ Id: 0, Name: 'NA' }]
  selectedBank: any = null
  selectedBankId: any = null

  bankData!: any

  minDate: string
  maxDate: string
  searchTxt: string = ''

  rm_ar: any = []

  constructor (
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router,
    public activatedRoute: ActivatedRoute
  ) {
    const today = new Date()
    const minYear = today.getFullYear() - 18
    const minMonth = today.getMonth()
    const minDay = today.getDate()
    this.minDate = new Date(minYear, minMonth, minDay)
      .toISOString()
      .split('T')[0]
    this.maxDate = today.toISOString().split('T')[0]

    this.id = this.activatedRoute.snapshot.paramMap.get('id')
    this.redirectUrl = this.activatedRoute.snapshot.paramMap.get('type')
    if (typeof this.id === 'undefined' || this.id == null) {
      this.id = 0
    }

    this.type = 'add'
    this.emp_Status = ''

    this.form_I = this.formBuilder.group({
      name: ['', [Validators.required, Validators.pattern('^[a-zA-Z_ ]*$')]],
      dob: ['', [Validators.required]],
      gender: ['', [Validators.required]],
      mobile_no: [
        '',
        [
          Validators.required,
          Validators.pattern('^((\\+91-?)|0)?[6-9]{1}[0-9]{9}$')
        ]
      ],
      email: [
        '',
        [
          Validators.required,
          Validators.pattern('^[A-Za-z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,4}$')
        ]
      ],
      aadhar_no: ['', [Validators.required, Validators.pattern('[0-9]{12}')]],
      pan_no: ['', [Validators.required]],
      qualification_name: []
    })

    this.form_II = this.formBuilder.group({
      address_line_1: ['', [Validators.required]],
      address_line_2: ['', [Validators.required]],
      address_line_3: ['', [Validators.required]],
      state_id: ['', [Validators.required]],
      district_id: ['', [Validators.required]],
      city_id: ['', [Validators.required]],
      pincode: ['', [Validators.required, Validators.pattern('[0-9]{6}')]]
    })

    this.form_III = this.formBuilder.group({
      bank_id: ['', [Validators.required]],
      branch_name: ['', [Validators.required]],
      account_type: ['', [Validators.required]],
      account_no: ['', [Validators.required]],
      ifsc_code: ['', [Validators.required]]
    })

    // this.form_IV = this.formBuilder.group({
    //   photo: ['', [Validators.required]],
    //   signature: [''],
    //   aadhar_card_front: ['', [Validators.required]],
    //   aadhar_card_back: ['', [Validators.required]],
    //   pancard: ['', [Validators.required]],
    //   qualification: [''],
    //   cheque: [''],
    //   other: [''],
    //   rm_id: ['', [Validators.required]]
    // })

    const formControlsConfig: any = {
      photo: ['', [Validators.required]],
      signature: [''],
      aadhar_card_front: ['', [Validators.required]],
      aadhar_card_back: ['', [Validators.required]],
      pancard: ['', [Validators.required]],
      qualification: [''],
      cheque: [''],
      other: [''],
      rm_id: ['', [Validators.required]]
    }

    if (this.id !== 0) {
      formControlsConfig.photo = ['']
      formControlsConfig.aadhar_card_back = ['']
      formControlsConfig.aadhar_card_front = ['']
      formControlsConfig.signature = ['']
      formControlsConfig.pancard = ['']
      formControlsConfig.qualification = ['']
      formControlsConfig.cheque = ['']
      formControlsConfig.other = ['']
      formControlsConfig.rm_id = ['']
 
    }

    this.form_IV = this.formBuilder.group(formControlsConfig)

    if (this.type == 'add') {
      //this.getfillterData();
      this.getState()
      this.getBank()
    }

    if (this.id != 0) {
      this.getData()
    }

    this.getAllRMs()
  }

  ngOnInit () {}

  get formControls () {
    return this.form_I.controls
  }
  get fc_2 () {
    return this.form_II.controls
  }
  get fc_3 () {
    return this.form_III.controls
  }
  get fc_4 () {
    return this.form_IV.controls
  }

  experienceType (e: any) {
    var type = e.target.value
    if (type == 'Experience') {
      this.form_III.get('experience')?.setValidators([Validators.required])
      this.form_III
        .get('total_experience')
        ?.setValidators([Validators.required])
      this.form_III.get('org_name')?.setValidators([Validators.required])
      this.form_III
        .get('org_contact_no')
        ?.setValidators([
          Validators.pattern('^((\\+91-?)|0)?[6-9]{1}[0-9]{9}$')
        ])
      this.form_III.get('org_work_from')?.setValidators([Validators.required])
      this.form_III.get('org_work_to')?.setValidators([Validators.required])
    } else {
      this.form_III.get('experience')?.setValidators(null)
      this.form_III.get('total_experience')?.setValidators(null)
      this.form_III.get('org_name')?.setValidators(null)
      this.form_III.get('org_contact_no')?.setValidators(null)
      this.form_III.get('org_work_from')?.setValidators(null)
      this.form_III.get('org_work_to')?.setValidators(null)
    }

    this.form_III.get('experience')?.updateValueAndValidity()
    this.form_III.get('total_experience')?.updateValueAndValidity()
    this.form_III.get('org_name')?.updateValueAndValidity()
    this.form_III.get('org_contact_no')?.updateValueAndValidity()
    this.form_III.get('org_work_from')?.updateValueAndValidity()
    this.form_III.get('org_work_to')?.updateValueAndValidity()
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    } else if (name == 'mobile_no') {
      inputElement.value = inputElement.value
        .replace(/[^0-9]/g, '')
        .replace(/^([0-5])/, '')
      inputElement.value = inputElement.value.substring(0, 10)
    } else if (name == 'email') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9@.]/g, '') // Remove invalid characters
        .substring(0, 50) // Limit to 50 characters

      const atCount = (inputElement.value.match(/@/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length

      if (atCount > 1 || dotCount > 2) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    } else if (name == 'pan_no') {
      // Enforce PAN card format dynamically
      inputElement.value = inputElement.value
        .toUpperCase() // Convert to uppercase
        .replace(/[^A-Z0-9]/g, '') // Allow only uppercase letters and digits
        .substring(0, 10) // Limit to 10 characters

      const panRegex = /^[A-Z]{0,5}[0-9]{0,4}[A-Z]?$/ // Allow partial matching
      if (!panRegex.test(inputElement.value)) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    } else if (name == 'aadhar_no') {
      inputElement.value = inputElement.value.replace(/[^0-9]/g, '')
      inputElement.value = inputElement.value.substring(0, 12)
    } else if (name == 'address_line_1') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s,.\-\\//]/g, '')
        .substring(0, 50)
      const hyCount = (inputElement.value.match(/-/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length
      const slashCount = (inputElement.value.match(/\\/g) || []).length
      const slashCount2 = (inputElement.value.match(/\//g) || []).length
      if (hyCount > 3 || dotCount > 3 || slashCount > 3 || slashCount2 > 3) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    } else if (name == 'address_line_2') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s,.\-\\//]/g, '')
        .substring(0, 50)
      const hyCount = (inputElement.value.match(/-/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length
      const slashCount = (inputElement.value.match(/\\/g) || []).length
      const slashCount2 = (inputElement.value.match(/\//g) || []).length
      if (hyCount > 3 || dotCount > 3 || slashCount > 3 || slashCount2 > 3) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    } else if (name == 'address_line_3') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s,.\-\\//]/g, '')
        .substring(0, 50)
      const hyCount = (inputElement.value.match(/-/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length
      const slashCount = (inputElement.value.match(/\\/g) || []).length
      const slashCount2 = (inputElement.value.match(/\//g) || []).length
      if (hyCount > 3 || dotCount > 3 || slashCount > 3 || slashCount2 > 3) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    } else if (name == 'state') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'District') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'City') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'Pin_Code') {
      inputElement.value = inputElement.value
        .replace(/[^0-9\s]/g, '')
        .substring(0, 6)
      this.searchTxt = inputElement.value
    } else if (name == 'financer') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'branch_name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 30)
    } else if (name == 'account_no') {
      inputElement.value = inputElement.value.replace(/[^0-9]/g, '')
      inputElement.value = inputElement.value.substring(0, 20)
    } else if (name == 'ifsc_code') {
      console.log(name, 'ifcode')
      inputElement.value = inputElement.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '') // Allow only uppercase letters and digits
      console.log(inputElement.value, 'ifcode')
      const ifscRegex = /^[A-Z]{0,4}[A-Z0-9]{0,7}$/ // Allow up to 4 alphabets, then up to 7 alphanumerics
      if (!ifscRegex.test(inputElement.value)) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove last invalid character
      }
      if (inputElement.value.length > 11) {
        inputElement.value = inputElement.value.substring(0, 11)
      }
    } else if (name === 'dob') {
      const minDate = new Date(2007, 0, 1) // January 1, 2006
      const selectedDate = new Date(inputElement.value)
      if (selectedDate >= minDate) {
        this.form_I.get('dob')?.setErrors({ invalidDate: true })
      } else {
        this.form_I.get('dob')?.setErrors(null)
      }
      this.form_I.get('dob')?.markAsTouched()
    }
  }

  UpdateStatus () {
    this.api.IsLoading()
    this.api
      .HttpGet(
        'v1/employee/Employee/UpdateStatus?id=' +
          this.id +
          '&status=' +
          this.emp_Status
      )
      .then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            this.api.toast('success', result['message'])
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

  getfillterData () {
    this.api.IsLoading()
    this.api.HttpGet('v1/employee/Employee/fillter?id=' + this.id).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.fillterAr = result['data']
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

  getEmployees (e: any, type: any) {
    var id = type == 'manual' ? e.target.value : e

    this.api.IsLoading()
    this.api.HttpGet('v1/employee/Employee/getByVertical_id?id=' + id).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.rm_users = result['data']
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

  getBranches (e: any, type: any) {
    var id = type == 'manual' ? e.target.value : e

    this.api.IsLoading()
    this.api.HttpGet('v1/employee/Employee/getByBranch?id=' + id).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.branchAr = result['data']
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

  formatDateForInput (date: string): string {
    const dateParts = date.split('-')
    if (dateParts.length === 3) {
      const day = dateParts[0]
      const month = dateParts[1]
      const year = dateParts[2]
      return `${year}-${month}-${day}`
    }
    return date
  }

  getData () {
    let postData = {
      id: this.id
    }
    console.log('type', this.type)
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/posp/getPospDetailsById', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          if (this.type == 'add') {
            this.row = result['data']['data']['row']

            var state_id = result['data']['data']['address_details']['state_id']
            var district_id =
              result['data']['data']['address_details']['district_id']
            var city_id = result['data']['data']['address_details']['city_id']

            this.getDistrict(state_id)
            this.getCity(district_id)
            this.getPincode(city_id)

            const personalDetails = result['data']['data']['personal_details']
            const addressdetails = result['data']['data']['address_details']
            if (personalDetails) {
              personalDetails['dob'] = this.formatDateForInput(
                personalDetails['dob']
              )
              
            }
            if (addressdetails) {
              addressdetails['pincode'] = Number(addressdetails['pincode'])
            }
            this.form_I.patchValue(personalDetails)
            this.form_II.patchValue(addressdetails)
            this.selectedBankId =
              result['data']['data']['bank_details'][0]['bank_id']
            console.log('this.selectedBankId', this.selectedBankId)
            this.getBank()
            this.form_III.patchValue(result['data']['data']['bank_details'][0])

            this.documentsArr = result['data']['data']['documents']
          } else {
            this.row = result['data']['row']
          }

          this.form_IV.get('rm_id')?.setValue(this.row['reporting_id'])
          this.form_IV.get('rm_id')?.updateValueAndValidity()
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

  Previous (step: any) {
    if (step == 2) {
      this.stepI = 1
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 0
      this.stepV = 0
    } else if (step == 3) {
      this.stepI = 0
      this.stepII = 1
      this.stepIII = 0
      this.stepIV = 0
      this.stepV = 0
    } else if (step == 4) {
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 1
      this.stepIV = 0
      this.stepV = 0
    }
  }

  submitForm1 () {
    this.isSubmitted_I = true
    if (this.form_I.invalid) {
      return
    } else {
      let postFormData1: { [key: string]: any } = {}
      postFormData1['id'] = this.id

      Object.keys(this.form_I.controls).forEach(key => {
        const control = this.form_I.get(key)
        if (control) {
          // Explicitly handle the "pan_card" field and ensure conversion
          if (key === 'pan_no') {
            const value = control.value || ''
            postFormData1[key] = value.toString().toUpperCase()
          } else {
            postFormData1[key] = control.value
          }
        }
      })

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/validatePosp', postFormData1).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.stepI = 0
            this.stepII = 1
            this.stepIII = 0
            this.stepIV = 0
            this.stepV = 0
            this.stepDoneI = 1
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

  submitForm2 () {
    // this.stepI = 0;
    //   this.stepII = 0;
    //   this.stepIII = 1;
    //   this.stepIV = 0;
    //   this.stepV = 0;

    //   this.stepDoneII=1;

    //console.log(this.addForm.value);
    this.isSubmitted_II = true
    if (this.form_II.invalid) {
      return
    } else {
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 1
      this.stepIV = 0
      this.stepV = 0

      this.stepDoneII = 1
    }
  }

  submitForm3 () {
    // this.stepI = 0;
    // this.stepII = 0;
    // this.stepIII = 0;
    // this.stepIV = 1;
    // this.stepV = 0;

    // this.stepDoneIII=1;

    //console.log(this.addForm.value);
    this.isSubmitted_III = true
    if (this.form_III.invalid) {
      return
    } else {
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 1
      this.stepV = 0

      this.stepDoneIII = 1
    }
  }

  private appendFormDataObject (
    dataObject: { [key: string]: any },
    form: FormGroup
  ) {
    Object.keys(form.controls).forEach(key => {
      const control = form.get(key)
      if (control) {
        dataObject[key] = control.value
      }
    })
  }

  submitForm4 () {
    this.isSubmitted_IV = true
    if (this.form_IV.invalid) {
      return
    } else {
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 1
      this.stepV = 1

      this.stepDoneIV = 1

      let postData: { [key: string]: any } = {}
      postData['id'] = this.id

      // Use the helper function to add form data from all forms
      this.appendFormDataObject(postData, this.form_I)
      this.appendFormDataObject(postData, this.form_II)
      this.appendFormDataObject(postData, this.form_III)
      this.appendFormDataObject(postData, this.form_IV)

      // Add file data as base64 strings or file metadata as needed
      postData['photo'] = this.Photo
      postData['aadhar_card_front'] = this.AadharCardFront
      postData['aadhar_card_back'] = this.AadharCardBack
      postData['pancard'] = this.PanCard
      postData['qualification'] = this.qualification
      postData['signature'] = this.signature
      postData['cheque'] = this.cheque
      postData['other'] = this.Other

      postData['rm_id'] = this.form_IV.get('rm_id')?.value

      Object.keys(this.form_I.controls).forEach(key => {
        const control = this.form_I.get(key)
        if (control) {
          if (key === 'pan_no') {
            const value = control.value || ''
            postData[key] = value.toString().toUpperCase()
          } else {
            postData[key] = control.value
          }
        }
      })
      if (this.id == 0) {
        this.api.IsLoading()
        this.api.HttpPost('v1/bpm/addPosp', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['message'])

              if (this.id == 0) {
                this.router.navigate(['/my-posp/posp-report'])
              } else {
                //redirectUrl
                this.router.navigate(['/posp-management/' + this.redirectUrl])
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
            //alert(err.message);
            this.api.toast('error', err.error.errors[0].displayMessage)
          }
        )
      } else {
        this.api.IsLoading()
        this.api.HttpPost('v1/bpm/posp/editPosp', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['message'])

              if (this.id == 0) {
                this.router.navigate(['/my-posp/posp-report'])
              } else {
                //redirectUrl
                this.router.navigate(['/posp-management/' + this.redirectUrl])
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
            //alert(err.message);
            this.api.toast('error', err.error.errors[0].displayMessage)
          }
        )
      }
    }
  }

  UploadDocs (event: any, Type: any) {
    this.selectedFiles = event.target.files[0]
    if (event.target.files && event.target.files[0]) {
      console.log(this.selectedFiles)
      console.log(this.selectedFiles.name)
      var str = this.selectedFiles.name
      var ar = str.split('.')
      console.log(ar)
      var ext
      for (var i = 0; i < ar.length; i++) ext = ar[i].toLowerCase()
      console.log(ext)

      if (ext == 'png' || ext == 'jpeg' || ext == 'jpg' || ext == 'pdf') {
        console.log('Extenstion is vaild !')
        var file_size = event.target.files[0]['size']
        const Total_Size = Math.round(file_size / 1024)

        console.log(Total_Size + ' kb')

        if (Total_Size >= 1024 * 3) {
          // allow only 2 mb

          this.api.toast('error', 'File size is greater than 3 mb')

          if (Type == 'photo') {
            this.form_IV.get('photo')?.setValue('')
          }
          if (Type == 'signature') {
            this.form_IV.get('signature')?.setValue('')
          }
          if (Type == 'aadhar_card_front') {
            this.form_IV.get('aadhar_card_front')?.setValue('')
          }
          if (Type == 'aadhar_card_back') {
            this.form_IV.get('aadhar_card_back')?.setValue('')
          }
          if (Type == 'pancard') {
            this.form_IV.get('pancard')?.setValue('')
          }
          if (Type == 'qualification') {
            this.form_IV.get('qualification')?.setValue('')
          }
          if (Type == 'cheque') {
            this.form_IV.get('cheque')?.setValue('')
          }
          if (Type == 'other') {
            this.form_IV.get('other')?.setValue('')
          }
        } else {
          if (Type == 'photo') {
            this.Photo = this.selectedFiles
          }
          if (Type == 'aadhar_card_front') {
            this.AadharCardFront = this.selectedFiles
          }
          if (Type == 'aadhar_card_back') {
            this.AadharCardBack = this.selectedFiles
          }
          if (Type == 'pancard') {
            this.PanCard = this.selectedFiles
          }
          if (Type == 'qualification') {
            this.qualification = this.selectedFiles
          }
          if (Type == 'cheque') {
            this.cheque = this.selectedFiles
          }
          if (Type == 'other') {
            this.Other = this.selectedFiles
          }
        }
      } else {
        console.log('Extenstion is not vaild !')

        //this.api.Toast('Error','Please choose vaild file ! Example :- PNG,JPEG,JPG,PDF');
        this.api.toast(
          'error',
          'Please choose vaild file ! Example :- PNG,JPEG,JPG,PDF'
        )

        if (Type == 'photo') {
          this.form_IV.get('photo')?.setValue('')
        }
        if (Type == 'signature') {
          this.form_IV.get('signature')?.setValue('')
        }
        if (Type == 'aadhar_card_front') {
          this.form_IV.get('aadhar_card_front')?.setValue('')
        }
        if (Type == 'aadhar_card_back') {
          this.form_IV.get('aadhar_card_back')?.setValue('')
        }
        if (Type == 'pancard') {
          this.form_IV.get('pancard')?.setValue('')
        }
        if (Type == 'qualification') {
          this.form_IV.get('qualification')?.setValue('')
        }
        if (Type == 'cheque') {
          this.form_IV.get('cheque')?.setValue('')
        }
        if (Type == 'other') {
          this.form_IV.get('other')?.setValue('')
        }
      }
    }
  }

  async UploadDocss (event: any, Type: any) {
    console.log('Type', Type)
    this.selectedFiles = event.target.files[0]
    console.log('selectedFiles', this.selectedFiles)
    if (event.target.files && this.selectedFiles) {
      console.log(this.selectedFiles)
      console.log(this.selectedFiles.name)

      const str = this.selectedFiles.name
      const ar = str.split('.')
      const ext = ar[ar.length - 1].toLowerCase()

      if (['png', 'jpeg', 'jpg', 'pdf'].includes(ext)) {
        console.log('Extension is valid!')
        const file_size = this.selectedFiles.size
        const Total_Size = Math.round(file_size / 1024)

        console.log(Total_Size + ' kb')

        if (Total_Size >= 1024 * 5) {
          this.api.toast('error', 'File size is greater than 3 MB')
          this.clearFileControl(Type)
        } else {
          // Encrypt the file and set the encrypted string to the respective field
          try {
            const encryptedString = await this.api.encryptAPI(
              this.selectedFiles
            )
            console.log('**********', encryptedString)
            if (encryptedString) {
              // Set the encrypted file value to the respective form control based on the Type
              switch (Type) {
                case 'photo':
                  // this.form_IV.get('photo')?.setValue(encryptedString);
                  this.Photo = encryptedString
                  break

                case 'aadhar_card_front':
                  this.AadharCardFront = encryptedString
                  break
                case 'aadhar_card_back':
                  this.AadharCardBack = encryptedString
                  break
                case 'pancard':
                  this.PanCard = encryptedString
                  break
                case 'qualification':
                  this.qualification = encryptedString
                  break
                case 'cheque':
                  this.cheque = encryptedString
                  break
                case 'signature':
                  this.signature = encryptedString
                  break
                case 'other':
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
    const control = this.form_IV.get(Type)
    if (control) control.setValue('')
  }

  getBank () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getBank', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          let newData = result['data']['bank'].map((x: any) => {
            return {
              name: x['financer'],
              ...x
            }
          })

          this.banksAr = [...this.banksAr, ...newData]

          if (this.selectedBankId) {
            this.setSelectedBank()
          }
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

  setSelectedBank () {
    if (!this.selectedBankId) return

    this.selectedBank = this.banksAr.find(
      (b: any) => b.financerId === this.selectedBankId
    )

    if (!this.selectedBank) {
      this.api
        .HttpPost('v1/bpm/getBank', { financerId: this.selectedBankId })
        .then((result: any) => {
          if (result['status'] === 'success') {
            this.selectedBank = {
              name: result['data']['bank'][0]['financer'],
              ...result['data']['bank'][0]
            }
            this.banksAr.push(this.selectedBank)
            console.log('this.banksAr', this.banksAr)
          }
        })
    }
  }

  searchBank (e: any) {
    let postData = {
      search: e
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getBank', postData).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          let newData = result['data']['bank'].map((x: any) => {
            return {
              name: x['financer'],
              ...x
            }
          })

          // Retain previously selected bank if it exists
          if (this.selectedBank) {
            const existing = newData.find(
              (b: any) => b.financerId === this.selectedBank.financerId
            )
            if (!existing) {
              newData.push(this.selectedBank) // Ensure the selected bank is in the list
            }
          }

          this.banksAr = newData
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
    console.log('this.banksAr', this.banksAr)
  }

  onBankChange (event: any) {
    console.log('Selected Bank ID:', event.value)
    this.selectedBank =
      this.banksAr.find((b: any) => b.financerId === event.value) || null
  }

  getState () {
    this.form_I.get('district_id')?.setValue(null)
    this.form_I.get('city_id')?.setValue(null)
    this.form_I.get('pincode')?.setValue(null)

    this.form_I.get('district_id')?.updateValueAndValidity()
    this.form_I.get('city_id')?.updateValueAndValidity()
    this.form_I.get('pincode')?.updateValueAndValidity()

    let postData = {
      pageSize: 10,
      pageNo: 1
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getState', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.statesAr = result['data']['state'].map((x: any) => {
            return {
              name: x['state'],
              ...x
            }
          })
          console.log(result['data']['state'], 'statesAr')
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

  getDistrict (id: any) {
    console.log('searchTxt', this.searchTxt)
    let postData = {
      state_id: id
    }

    this.form_I.get('city_id')?.setValue(null)
    this.form_I.get('pincode')?.setValue(null)

    this.form_I.get('city_id')?.updateValueAndValidity()
    this.form_I.get('pincode')?.updateValueAndValidity()

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getDistrict', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.districtAr = result['data']['districtData'].map((x: any) => {
            return {
              name: x['District'],
              ...x
            }
          })
          console.log(result['data']['state'], 'districtData')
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

  getCity (id: any) {
    let postData = {
      district_id: id
    }

    this.form_I.get('pincode')?.setValue(null)
    this.form_I.get('pincode')?.updateValueAndValidity()

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getCity', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.cityAr = result['data']['cityData'].map((x: any) => {
            return {
              name: x['City'],
              ...x
            }
          })
          console.log(result['data']['state'], 'cityData')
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
  getPincode (id: any) {
    let postData = {
      city_id: id
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getPincode', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.pincodeAr = result['data']['pincodeData'].map((x: any) => {
            return {
              name: x['Pin_Code'],
              ...x
            }
          })
          console.log(result['data']['state'], 'pincodeData')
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

    async decryptString (
      secretKey: string,
      encryptedString: string
    ): Promise<string> {
      // Parse the encrypted string as Base64
      const input = CryptoJS.enc.Base64.parse(encryptedString)
  
      // Extract the IV (first 16 bytes) and the ciphertext (remaining bytes)
      const iv = CryptoJS.lib.WordArray.create(input.words.slice(0, 4), 16) // First 16 bytes (128 bits)
      const ciphertext = CryptoJS.lib.WordArray.create(
        input.words.slice(4),
        input.sigBytes - 16
      ) // Remaining bytes
  
      // Generate the key by hashing the secret key
      const hashedKey = CryptoJS.SHA256(secretKey)
  
      // Create a CipherParams object with the ciphertext
      const cipherParams = CryptoJS.lib.CipherParams.create({
        ciphertext: ciphertext
      })
  
      // Decrypt the ciphertext using the hashed key and IV
      const decrypted = CryptoJS.AES.decrypt(cipherParams, hashedKey, {
        iv: iv,
        mode: CryptoJS.mode.CTR,
        padding: CryptoJS.pad.NoPadding // NoPadding because CTR mode doesn't require padding
      })
  
      // Convert the decrypted data to a UTF-8 string
      return CryptoJS.enc.Utf8.stringify(decrypted)
    }
  
    async openDecryptedLink (encryptedUrl: string) {
      let secretKey = this.api.secretKey
      const decryptedUrl = await this.decryptString(secretKey, encryptedUrl)
      if (!decryptedUrl.startsWith('Error')) {
        window.open(decryptedUrl, '_blank')
      } else {
        console.error('Failed to decrypt URL:', decryptedUrl)
      }
    }
}
