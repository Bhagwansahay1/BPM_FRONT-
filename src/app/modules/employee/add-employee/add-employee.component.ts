import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'
import * as CryptoJS from 'crypto-js'
import moment from 'moment'
@Component({
  selector: 'app-add-employee',
  templateUrl: './add-employee.component.html',
  styleUrls: ['./add-employee.component.css']
})
export class AddEmployeeComponent implements OnInit {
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

  row: any = []
  fillterAr: any = []
  designationArr: any = []
  verticalArr: any = []
  zoneArr: any = []
  rm_users: any = []
  branchAr: any = []
  experienceAr: any = []
  bloodGroupAr: any = []
  empDetails: any

  selectedFiles!: File

  AadharCardFront!: any
  AadharCardBack!: any
  PanCard!: any
  Photo!: any
  ExperienceLetter!: any
  Resume!: any
  Other!: any

  emp_Status: any = 0
  host: any = ''

  statesAr: any = [{ id: 0, name: 'NA' }]
  districtAr: any = [{ id: 0, name: 'NA' }]
  cityAr: any = [{ id: 0, name: 'NA' }]
  pincodeAr: any = [{ id: 0, name: 'NA' }]

  searchTxt: string = ''
  minDate: string
  maxDate: string
  minWorkToDate: string = ''

  // Current array to search
  currentArray: any[] = this.statesAr

  updateSearchDataset (dataset: string) {
    switch (dataset) {
      case 'states':
        this.currentArray = this.statesAr
        break
      case 'districts':
        this.currentArray = this.districtAr
        break
      case 'cities':
        this.currentArray = this.cityAr
        break
      case 'pincodes':
        this.currentArray = this.pincodeAr
        break
      default:
        this.currentArray = this.statesAr
    }
  }

  constructor (
    public dialogRef: MatDialogRef<AddEmployeeComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id
    this.type = this.data.type
    this.emp_Status = this.data.emp_Status
    const today = new Date()
    const minYear = today.getFullYear() - 18
    const minMonth = today.getMonth()
    const minDay = today.getDate()
    this.minDate = new Date(minYear, minMonth, minDay)
      .toISOString()
      .split('T')[0]
    this.maxDate = today.toISOString().split('T')[0]

    this.form_I = this.formBuilder.group({
      name: ['', [Validators.required, Validators.pattern(/^[A-Za-z\s]+$/)]],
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
      blood_group: ['', [Validators.required]],
      emergency_contact_no: [
        '',
        [
          Validators.required,
          Validators.pattern('^((\\+91-?)|0)?[6-9]{1}[0-9]{9}$')
        ]
      ],
      father_name: [
        '',
        [Validators.required, Validators.pattern(/^[A-Za-z\s]+$/)]
      ],
      doj: ['', [Validators.required]],
      address_line_1: [
        '',
        [Validators.required]
      ],
      address_line_2: [
        '',
        [Validators.required]
      ],
      state_id: ['', [Validators.required]],
      district_id: ['', [Validators.required]],
      city_id: ['', [Validators.required]],
      pincode: ['', [Validators.required, Validators.pattern('[0-9]{6}')]]
    })

    this.form_II = this.formBuilder.group({
      designation_id: ['', Validators.required],
      //profile_id: ['', Validators.required],
      vertical_id: ['', Validators.required],
      rm_id: ['', Validators.required],
      zone_id: ['', Validators.required],
      regional_office_id: [''],
      branch_id: ['', Validators.required]
    })

    this.form_III = this.formBuilder.group({
      experience: ['', Validators.required],
      total_experience: [''],
      org_name: [''],
      org_contact_no: [
        '',
        [Validators.pattern('^((\\+91-?)|0)?[6-9]{1}[0-9]{9}$')]
      ],
      org_work_from: [''],
      org_work_to: ['']
    })

    this.setupConditionalValidation()

    this.form_IV = this.formBuilder.group({
      photo: [''],
      signature: [''],
      aadhar_card_front: [''],
      aadhar_card_back: [''],
      pancard: [''],
      experience_letter: [''],
      resume: [''],
      other: ['']
    })

    this.experienceAr = [
      { id: '0-1', name: '0-1 Year' },
      { id: '1-2', name: '1-2 Year' },
      { id: '2-3', name: '2-3 Year' },
      { id: '3-4', name: '3-4 Year' },
      { id: '4-5', name: '4-5 Year' },
      { id: '5+', name: '5+ Year' },
      { id: '7+', name: '7+ Year' },
      { id: '9+', name: '9+ Year' },
      { id: '10', name: '10 Year' },
      { id: '11+', name: '11+ Year' },
      { id: '15+', name: '15+ Year' },
      { id: '20+', name: '20+ Year' }
    ]

    this.bloodGroupAr = [
      { id: 'A+', name: 'A+' },
      { id: 'A-', name: 'A-' },
      { id: 'B+', name: 'B+' },
      { id: 'B-', name: 'B-' },
      { id: 'O+', name: 'O+' },
      { id: 'O-', name: 'O-' },
      { id: 'AB+', name: 'AB+' },
      { id: 'AB-', name: 'AB-' }
    ]

    if (this.type == 'add') {
      // this.getfillterData();
      this.getDesignation()
      this.getVertical()
      // this.getEmployee(e)
      this.getBranches()
      this.getZone()
      this.getState()
    }

    if (this.id != 0) {
      this.getData()
    }
  }

  private setupConditionalValidation () {
    // Update validators conditionally based on the 'experience' field
    this.form_III.get('experience')?.valueChanges.subscribe(value => {
      const workFromControl = this.form_III.get('org_work_from')
      const workToControl = this.form_III.get('org_work_to')
      if (value === 'Experience') {
        workToControl?.setValidators([Validators.required])
        workFromControl?.setValidators([Validators.required])
      } else {
        workFromControl?.clearValidators()
        workToControl?.clearValidators()
      }
      workFromControl?.updateValueAndValidity()
      workToControl?.updateValueAndValidity()
    })
  }

  ngOnInit () {
    this.host = window.location.hostname;
  }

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

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  onWorkFromDateChange (): void {
    const workFrom = this.form_III.get('org_work_from')?.value
    if (workFrom) {
      const fromDate = new Date(workFrom)
      fromDate.setMonth(fromDate.getMonth() + 1) // Add one month
      this.minWorkToDate = fromDate.toISOString().split('T')[0]
    }
  }
  dateValidator (control: FormControl): { [key: string]: any } | null {
    const workFrom = this.form_III?.get('org_work_from')?.value
    const workTo = control.value

    if (workFrom && workTo) {
      const fromDate = new Date(workFrom)
      const toDate = new Date(workTo)

      // Check if the toDate is at least one month after the fromDate
      const nextMonth = new Date(fromDate)
      nextMonth.setMonth(nextMonth.getMonth() + 1)

      if (toDate < nextMonth) {
        return { invalidDate: true } // Validation failed
      }
    }
    return null // Validation passed
  }

  UpdateStatus () {
    let postData = {
      id: this.id,
      status: this.emp_Status
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/updateEmployeeStatus', postData).then(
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

  getDesignation () {
    let postData = {
      status: 1
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getDesignation', postData).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.designationArr = result['data']['designation']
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

  getVertical () {
    let postData = {
      status: 1
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getVertical', postData).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.verticalArr = result['data']['vertical']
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

  // getEmployee (e: any) {
  //   console.log('*****', e)
  //   let postData = {
  //     vertical_id: e
  //   }
  //   this.api.IsLoading()
  //   this.api.HttpPost('v1/bpm/getEmployee', postData).then(
  //     (result: any) => {
  //       this.api.HideLoading()
  //       if (result['status'] == 'success') {
  //         this.rm_users = result['data']['users']
  //       } else {
  //         alert(result['message'])
  //         this.api.toast('warning', result['message'])
  //       }
  //     },
  //     err => {
  //       this.api.HideLoading()
  //       this.api.toast('error', err.error.errors[0].displayMessage)
  //     }
  //   )
  // }

  getZone () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getZone', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.zoneArr = result['data']['zone'].map((x: any) => {
            return {
              name: x['zone'],
              ...x
            }
          })
          if (this.id != 0) {
            console.log('this.empDetails', this.empDetails);
            console.log('this.empDetails.profile_details', this.empDetails.profile_details);
            let zones = this.empDetails['profile_details']['zone_id'].split(',')
            this.form_II.get('zone_id')?.setValue(zones)
          }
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

  // Field Validation functions
  getErrorMessages (controlName: string): string[] {
    const control = this.formControls[controlName]
    if (!control || !control.errors) {
      return []
    }

    const errorMessages: string[] = []
    const errors = control.errors

    if (errors['required']) {
      errorMessages.push('This field is required.')
    }
    if (errors['pattern']) {
      errorMessages.push('Please enter alphabets only!')
    }
    if (errors['minlength']) {
      errorMessages.push(
        `Minimum length is ${errors['minlength'].requiredLength} characters.`
      )
    }
    if (errors['maxlength']) {
      errorMessages.push(
        `Maximum length is ${errors['maxlength'].requiredLength} characters.`
      )
    }
    // Add more conditions for other validators if needed

    return errorMessages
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
    } else if (name == 'emergency_contact_no') {
      inputElement.value = inputElement.value
        .replace(/[^0-9]/g, '')
        .replace(/^([0-5])/, '')
      inputElement.value = inputElement.value.substring(0, 10)
    } else if (name == 'father_name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    } else if (name == 'address_line_1') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s.\-\\//]/g, '')
        .substring(0, 100)
      const hyCount = (inputElement.value.match(/-/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length
      const slashCount = (inputElement.value.match(/\\/g) || []).length
      const slashCount2 = (inputElement.value.match(/\//g) || []).length

      // const dotCount = (inputElement.value.match(/\./g) || []).length

      if (hyCount > 3 || dotCount > 3 || slashCount > 3 || slashCount2 > 3) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    } else if (name == 'address_line_2') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s.\-\\//]/g, '')
        .substring(0, 100)
      const hyCount = (inputElement.value.match(/-/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length
      const slashCount = (inputElement.value.match(/\\/g) || []).length
      const slashCount2 = (inputElement.value.match(/\//g) || []).length

      // const dotCount = (inputElement.value.match(/\./g) || []).length

      if (hyCount > 3 || dotCount > 3 || slashCount > 3 || slashCount2 > 3) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    } else if (name == 'state_id') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    } else if (name == 'org_name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    } else if (name == 'org_contact_no') {
      inputElement.value = inputElement.value
        .replace(/[^0-9]/g, '')
        .replace(/^([0-5])/, '')
      inputElement.value = inputElement.value.substring(0, 10)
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
    else if (name == 'zone_id') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    }
    //  else if (name == 'dob') {
    //   const currentYear = new Date().getFullYear();
    //   const minYear = currentYear - 18; // Minimum birth year for 18 years old
    //   const year = inputElement.value.replace(/[^0-9]/g, ''); // Only allow numbers

    //   if (parseInt(year) > currentYear || parseInt(year) < minYear) {
    //     inputElement.value = ''; // Clear invalid years
    //     this.api.toast('warning', `Year must be between ${minYear} and ${currentYear}`);
    //   } else if (year.length <= 4) {
    //     inputElement.value = year; // Allow valid input
    //   } else {
    //     inputElement.value = year.substring(0, 4); // Restrict length to 4 digits
    //   }
    // }
  }

  getEmployees (e: any) {
    this.rm_users = []

    let verticalId = e?.value ? e?.value : e
    let vertical = []

    if(this.host == 'bpm.insurance24.in' || this.host == 'localhost'){
      vertical.push(15)
      vertical.push(Number(verticalId))
    } else {
      vertical.push(verticalId)
    }

    let postData = {
      vertical_id: vertical
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getEmployee', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.rm_users = result['data']['users']
          if (this.id != 0) {
            this.form_II
              .get('rm_id')
              ?.setValue(this.empDetails['profile_details']['rm_id'])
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

  getBranches () {
    let postData = {
      status: 1
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getBranch', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.branchAr = result['data']['branch']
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
    const parsedDate = new Date(date)
    const year = parsedDate.getFullYear()
    const month = ('0' + (parsedDate.getMonth() + 1)).slice(-2) // Add leading zero
    const day = ('0' + parsedDate.getDate()).slice(-2) // Add leading zero
    return `${year}-${month}-${day}`
  }

  formateDate (date: string) {
    const inputDate = moment(date).format('YYYY-MM-DD')
    if (
      inputDate == 'Invalid date' ||
      inputDate == null ||
      inputDate == undefined
    ) {
      return ''
    } else {
      return inputDate
    }
  }
  formatDocumentTimestamps(documents: any[]) {
    if (!Array.isArray(documents)) {
      return []; // Ensure it's an array
    }
  
    return documents.map((doc) => ({
      ...doc,
      update_stamp: doc.update_stamp
        ? moment(doc.update_stamp).format('LLL') // Format if update_stamp exists
        : null,
      add_stamp: doc.add_stamp
        ? moment(doc.add_stamp).format('LLL') // Format if add_stamp exists
        : null,
    }));
  }
  getData () {
    let postData = {
      id: this.id
    }
    this.api.IsLoading()
    if (this.type == 'details') {
      this.api.HttpPost('v1/bpm/getEmployeeDetails', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.row = result['data']
            if (Array.isArray(this.row['documents'])) {
              this.row['documents'] = this.formatDocumentTimestamps(
                this.row['documents']
              );
            }
          } else {
            alert(result['message'])
            this.CloseModel()
            this.api.toast('warning', result['message'])
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
    } else {
      this.api.HttpPost('v1/bpm/getEmployeeEditDetails', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.row = result['data']['row']
            this.empDetails = result['data']
            console.log('empDetails', this.empDetails)
            this.getZone()
            let a = typeof(result['data']['profile_details']['zone_id'])
            console.log('type of Zone', a)

            var vertical_id = result['data']['profile_details']['vertical_id']
            var regional_office_id =
              result['data']['profile_details']['regional_office_id']

            var state_id = result['data']['peronal_details']['state_id']
            var district_id = result['data']['peronal_details']['district_id']
            var city_id = result['data']['peronal_details']['city_id']

            this.getEmployees(vertical_id)
            // this.getBranches(regional_office_id)

            this.getDistrict(state_id)
            this.getCity(district_id)
            this.getPincode(city_id)

            const personalDetails = result['data']['peronal_details']
            if (personalDetails) {
              personalDetails['dob'] = this.formatDateForInput(
                personalDetails['dob']
              )
              personalDetails['doj'] = this.formatDateForInput(
                personalDetails['doj']
              )
              personalDetails['pincode'] = Number(personalDetails['pincode'])
              personalDetails['pan_no'] =
                personalDetails['pan_no'].toUpperCase()
            }
            this.form_I.patchValue(personalDetails)
            this.form_II.patchValue(result['data']['profile_details'])
            const experienceDetails = result['data']['experience_details']
            if (experienceDetails) {
              experienceDetails['org_work_from'] = this.formatDateForInput(
                experienceDetails['org_work_from']
              )
              experienceDetails['org_work_to'] = this.formatDateForInput(
                experienceDetails['org_work_to']
              )
              console.log('first', experienceDetails['org_work_from'] )
            }
            this.form_III.patchValue(result['data']['experience_details'])
          } else {
            alert(result['message'])
            this.CloseModel()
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
    console.log('fORM i', this.form_I)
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
      this.api.HttpPost('v1/bpm/validateEmployee', postFormData1).then(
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
            this.api.toast('warning', result['data']['message'])
          }
        },
        err => {
          console.log('Errorrrr', err)
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
    }
  }

  submitForm2 () {
    console.log('formControls:- ', this.formControls)
    console.log('form_II:- ', this.form_II)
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

  // submitForm4 () {
  //   this.isSubmitted_IV = true
  //   if (this.form_IV.invalid) {
  //     return
  //   } else {
  //     this.stepI = 0
  //     this.stepII = 0
  //     this.stepIII = 0
  //     this.stepIV = 0
  //     this.stepV = 1

  //     this.stepDoneIV = 1

  //     const formData = new FormData()

  //     formData.append('id', this.id)

  //     Object.keys(this.form_I.controls).forEach(key => {
  //       const control = this.form_I.get(key)
  //       if (control) {
  //         formData.append(key, control.value)
  //       }
  //     })
  //     Object.keys(this.form_II.controls).forEach(key => {
  //       const control = this.form_II.get(key)
  //       if (control) {
  //         formData.append(key, control.value)
  //       }
  //     })
  //     Object.keys(this.form_III.controls).forEach(key => {
  //       const control = this.form_III.get(key)
  //       if (control) {
  //         formData.append(key, control.value)
  //       }
  //     })

  //     formData.append('photo', this.Photo)
  //     formData.append('aadhar_card_front', this.AadharCardFront)
  //     formData.append('aadhar_card_back', this.AadharCardBack)
  //     formData.append('pancard', this.PanCard)
  //     formData.append('experience_letter', this.ExperienceLetter)
  //     formData.append('resume', this.Resume)
  //     formData.append('other', this.Other)

  //     this.api.IsLoading()
  //     this.api.HttpPost('v1/employee/Employee/index', formData).then(
  //       (result: any) => {
  //         this.api.HideLoading()

  //         if (result['status'] == true) {
  //           this.api.toast('success', result['message'])

  //           this.CloseModel()
  //         } else {
  //           //alert(result['message']);
  //           this.api.toast('warning', result['message'])
  //         }
  //       },
  //       err => {
  //         // Error log
  //         //console.log(err.message);
  //         this.api.HideLoading()
  //         //alert(err.message);
  //         this.api.toast('error', err.error.errors[0].displayMessage)
  //       }
  //     )
  //   }
  // }

  // Helper function to add form controls to an object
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
      postData['experience_letter'] = this.ExperienceLetter
      postData['resume'] = this.Resume
      postData['other'] = this.Other

      Object.keys(this.form_I.controls).forEach(key => {
        const control = this.form_I.get(key)
        if (control) {
          if (key === 'pan_no') {
            const value = control.value || ''
            postData[key] = value.toString().toUpperCase()
          } else if (key == 'org_work_from') {
            postData[key] = ''
          } else {
            postData[key] = control.value
          }
        }
      })

      if(this.form_III.get('experience')?.value == 'Fresher'){
        postData['org_work_from'] = ''
        postData['org_work_to'] = ''
      }

      // Submit as JSON
      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('v1/bpm/addEmployee', postData).then(
          (result: any) => {
            this.api.HideLoading()
            if (result['status'] === 'success') {
              this.api.toast('success', result['data']['message'])
              this.CloseModel()
            } else {
              this.api.toast('warning', result['data']['message'])
            }
          },
          err => {
            this.api.HideLoading()
            this.api.toast('error', err.error.errors[0].displayMessage)
          }
        )
      } else {
        this.api.HttpPost('v1/bpm/editEmployee', postData).then(
          (result: any) => {
            this.api.HideLoading()
            if (result['status'] === 'success') {
              this.api.toast('success', result['data']['message'])
              this.CloseModel()
            } else {
              this.api.toast('warning', result['data']['message'])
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
          if (Type == 'experience_letter') {
            this.form_IV.get('experience_letter')?.setValue('')
          }
          if (Type == 'resume') {
            this.form_IV.get('resume')?.setValue('')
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
          if (Type == 'experience_letter') {
            this.ExperienceLetter = this.selectedFiles
          }
          if (Type == 'resume') {
            this.Resume = this.selectedFiles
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
        if (Type == 'experience_letter') {
          this.form_IV.get('experience_letter')?.setValue('')
        }
        if (Type == 'resume') {
          this.form_IV.get('resume')?.setValue('')
        }
        if (Type == 'other') {
          this.form_IV.get('other')?.setValue('')
        }
      }
    }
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
          this.api.toast('error', 'File size is greater than 5 MB')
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
                case 'experience_letter':
                  this.ExperienceLetter = encryptedString
                  break
                case 'resume':
                  this.Resume = encryptedString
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

  // async encryptFile (file: File): Promise<string> {
  //   const fileData = await this.readFileAsDataURL(file)

  //   // Send file data to encryption API and return encrypted string
  //   return this.api.encryptAPI(fileData) // Assume this API call returns a string
  // }

  readFileAsDataURL (file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
      reader.readAsDataURL(file)
    })
  }

  async sendToApi (encryptedString: string, Type: string) {
    // Structure the data as needed for your final API request
    const payload = {
      [Type]: encryptedString
    }

    console.log('Photos Backup', payload)

    try {
      // const response = await this.api.finalAPIRequest(payload);
      this.api.toast('success', 'File uploaded successfully')
    } catch (error) {
      console.error('Error in final API request:', error)
      this.api.toast('error', 'Failed to upload the file')
    }
  }

  // async decryptString(secretKey: string, encryptedString: string): Promise<string> {
  //   try {
  //     // Use AES-256 decryption directly on the encrypted string
  //     const decrypted = CryptoJS.AES.decrypt(
  //       encryptedString,
  //       CryptoJS.enc.Utf8.parse(secretKey), // Use the key as a UTF-8 parsed word array
  //       {
  //         mode: CryptoJS.mode.ECB,
  //         padding: CryptoJS.pad.Pkcs7,
  //       }
  //     );
  //     console.log('decrypted',decrypted)
  //     // Convert decrypted data to a UTF-8 string explicitly
  //     const decryptedText = CryptoJS.enc.Utf8.stringify(decrypted);
  //     console.log('decryptedText',decryptedText)
  //     // Check if decryption was successful
  //     if (!decryptedText) {
  //       throw new Error('Decryption resulted in an empty output');
  //     }

  //     return decryptedText;
  //   } catch (error) {
  //     console.error('Decryption Error:', error);
  //     return 'Error: Decryption failed';
  //   }
  // }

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
    console.log('DocLink', encryptedUrl)
    let secretKey = this.api.secretKey
    const decryptedUrl = await this.decryptString(secretKey, encryptedUrl)
    if (!decryptedUrl.startsWith('Error')) {
      // Open the decrypted URL in a new tab
      window.open(decryptedUrl, '_blank')
    } else {
      console.error('Failed to decrypt URL:', decryptedUrl)
    }
  }
}
