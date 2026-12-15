import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { Router, ActivatedRoute } from '@angular/router'
import moment from 'moment'
import * as CryptoJS from 'crypto-js'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'
@Component({
  selector: 'app-other-sr',
  templateUrl: './other-sr.component.html',
  styleUrls: ['./other-sr.component.css']
})
export class OtherSrComponent {
  id: any = 0

  stepOne: any = 1
  stepI: any = 0
  stepII: any = 0
  stepIII: any = 0
  stepIV: any = 0
  stepV: any = 0
  stepVI: any = 0

  stepDone_One: any = 0
  stepDone_1: any = 0
  stepDone_2: any = 0
  stepDone_3: any = 0
  stepDone_4: any = 0
  stepDone_5: any = 0
  stepDone_6: any = 0

  form_One: FormGroup
  isSubmitted_One = false

  form_I: FormGroup
  isSubmitted_I = false

  form_II: FormGroup
  isSubmitted_II = false

  form_III: FormGroup
  isSubmitted_III = false

  form_IV: FormGroup
  isSubmitted_IV = false

  form_V: FormGroup
  isSubmitted_V = false

  form_VI: FormGroup
  isSubmitted_VI = false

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

  rm_ar: any = []
  insurData: any = []
  healthPlansData: any = []
  healthPincodes: any = []
  fileType: any = ''
  pincodeResultArr: any = []
  apiURL: any = ''
  host: any
  policyDoc!: SafeResourceUrl
  minDate: any
  maxDate: any
  constructor (
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router,
    public activatedRoute: ActivatedRoute,
    private sanitizer: DomSanitizer
  ) {
    //[Validators.required,Validators.pattern("^[a-zA-Z_ ]*$")]

    this.id = this.activatedRoute.snapshot.paramMap.get('id')
    this.activeLob = this.activatedRoute.snapshot.paramMap.get('type')
    const today = new Date()
    const minYear = today.getFullYear() - 18
    const minMonth = today.getMonth()
    const minDay = today.getDate()
    this.minDate = new Date(minYear, minMonth, minDay)
      .toISOString()
      .split('T')[0]
    this.maxDate = today.toISOString().split('T')[0]

    this.form_One = this.formBuilder.group({
      file_type: ['', [Validators.required]],
      policy_no: ['', [Validators.required]]
    })

    this.form_I = this.formBuilder.group({
      broker_id: ['', [Validators.required]],
      agent_id: [''],
      rm_id: [''],
      insurerId: ['', [Validators.required]],
      policy_issuing_branch_name: ['', [Validators.required]],
      lob: [this.activeLob],
      insurer_renewal: [''],
      tenure: ['', [Validators.required]],
      plan: ['', [Validators.required]],
      issuance_date: ['', [Validators.required]],
      rsd: ['', [Validators.required]],
      red: ['', [Validators.required]]
    })

    this.form_II = this.formBuilder.group({
      insured_type: ['', [Validators.required]],
      customer_name: ['', [Validators.required]],
      customer_dob: ['', [Validators.required]],
      customer_mobile_no: ['', [Validators.required]],
      customer_email: ['', [Validators.required]],
      policy_status: ['Issued'],
      kyc_method: ['', [Validators.required]],
      kyc_no: ['', [Validators.required]],
      pincode: ['', [Validators.required]],
      stateId: ['', [Validators.required]],
      cityId: ['', [Validators.required]],
      address_line_1: ['', [Validators.required]],
      address_line_2: [''],
      address_line_3: ['']
    })

    this.form_III = this.formBuilder.group({
      pyp_status: ['', [Validators.required]],
      pyp_ins_id: [''],
      pyp_policy_no: [''],
      pyp_expiry_date: ['']
    })

    this.form_IV = this.formBuilder.group({
      payment_mode: ['', [Validators.required]],
      net: ['', [Validators.required]],
      gross: ['', [Validators.required]],
      sum_insured: ['', [Validators.required]],
      Previous_Policy_Copy: [''],
      Cheque_Payment_Recipt: [''],
      Policy_PDF: ['', [Validators.required]],
      Invoice: [''],
      Other: [''],
      remark: ['', [Validators.required]]
    })

    if (this.id != 0) {
      // Remove required validator
      this.form_IV.get('Policy_PDF')?.clearValidators()
    } else {
      // Ensure required validator is set
      this.form_IV.get('Policy_PDF')?.setValidators([Validators.required])
    }

    // Refresh validation status
    this.form_IV.get('Policy_PDF')?.updateValueAndValidity()

    this.form_V = this.formBuilder.group({})

    this.form_VI = this.formBuilder.group({})

    //SR id
  }

  ngOnInit () {
    this.host = window.location.hostname
    this.filters()
    this.getAllRMs()
    if (this.id == 0) {
      //this.submitForm1();
    }
  }

  async getPolicyDoc () {
    if (this.filterAr['documents'].length > 0) {
      for (let i of this.filterAr['documents']) {
        if (i?.doc_name == 'Policy_PDF') {
          let Key = this.api.secretKey
          let doc = await this.decryptString(Key, i.doc_link)
          this.policyDoc = this.sanitizeUrl(doc)
          console.log('first', this.policyDoc)
        }
      }
    }
  }

  sanitizeUrl (url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url)
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'engine_no') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .substring(0, 17)
    } else if (name == 'chasis_no') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .substring(0, 21)
    } else if (name == 'policy_no') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9//-\s]/g, '')
        .substring(0, 50)
    } else if (name == 'Registration_Code') {
      inputElement.value = inputElement.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .substring(0, 12)
    } else if (name == 'name') {
      inputElement.value = inputElement.value.replace(/[^A-Za-z0-9\s]/g, '')
    } else if (name == 'product') {
      inputElement.value = inputElement.value.replace(/[^A-Za-z\s]/g, '')
    } else if (name == 'policy_type') {
      inputElement.value = inputElement.value.replace(/[^A-Za-z\s]/g, '')
    } else if (name == 'fuel_type') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9+\s]/g, '')
        .substring(0, 20)
    } else if (name == 'class') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9=<>\s]/g, '')
        .substring(0, 20)
    } else if (name == 'make') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .substring(0, 20)
    } else if (name == 'model') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .substring(0, 20)
    } else if (name == 'variant') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .substring(0, 20)
    } else if (name == 'body_type') {
      inputElement.value = inputElement.value.replace(/[^A-Z0-9]/g, '')
    } else if (name == 'fuel_type') {
      inputElement.value = inputElement.value.replace(/[^A-Za-z]/g, '')
    } else if (name == 'seating_capacity') {
      inputElement.value = inputElement.value.replace(/[^0-9]/g, '')
    } else if (name == 'gvw_cc') {
      inputElement.value = inputElement.value.replace(/[^0-9]/g, '')
    } else if (name == 'state') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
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
    } else if (name == 'policy_issuing_branch_name') {
      const previousValue = this.form_II.get(
        'policy_issuing_branch_name'
      )?.value
      const newValue = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)

      if (previousValue !== newValue) {
        inputElement.value = newValue
        this.form_II.get('policy_issuing_branch_name')?.setValue(newValue)
      }
    } else if (name == 'customer_name') {
      const previousValue = this.form_II.get('customer_name')?.value
      const newValue = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)

      if (previousValue !== newValue) {
        inputElement.value = newValue
        this.form_II.get('customer_name')?.setValue(newValue)
      }
    } else if (name == 'customer_mobile_no') {
      inputElement.value = inputElement.value
        .replace(/[^0-9]/g, '')
        .replace(/^([0-5])/, '')
      inputElement.value = inputElement.value.substring(0, 10)
    } else if (name == 'whatsapp_no') {
      inputElement.value = inputElement.value
        .replace(/[^0-9]/g, '')
        .replace(/^([0-5])/, '')
      inputElement.value = inputElement.value.substring(0, 10)
    } else if (name == 'customer_email') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9@.]/g, '') // Remove invalid characters
        .substring(0, 50) // Limit to 50 characters

      const atCount = (inputElement.value.match(/@/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length

      if (atCount > 1 || dotCount > 2) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    } else if (name == 'payment_ref_no') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9]/g, '')
        .substring(0, 20)
    } else if (name == 'tppd') {
      inputElement.value = inputElement.value
        .replace(/[^0-9.]/g, '')
        .replace(/(\..*)\./g, '$1')
        .substring(0, 10)
    } else if (name == 'commissionReceivablePercentage') {
      inputElement.value = inputElement.value
        .replace(/[^0-9.]/g, '')
        .substring(0, 7)
    } else if (name == 'commissionPayablePercentage') {
      const previousValue = this.form_IV.get(
        'commissionPayablePercentage'
      )?.value
      const newValue = inputElement.value
        .replace(/[^0-9.]/g, '')
        .substring(0, 7)

      if (previousValue !== newValue) {
        inputElement.value = newValue
        this.form_IV.get('commissionPayablePercentage')?.setValue(newValue)
      }
    } else if (name == 'other_tp') {
      inputElement.value = inputElement.value
        .replace(/[^0-9]/g, '')
        .substring(0, 10)
    } else if (name == 'od') {
      inputElement.value = inputElement.value
        .replace(/[^0-9.]/g, '')
        .replace(/(\..?)\../g, '$1')
        .substring(0, 10)
      console.log('OD Value:- ', this.form_IV.get('od')?.value)
      // if (inputElement.value.startsWith('.')) {
      //   inputElement.value = '0' + inputElement.value
      // }
    } else if (name == 'idv') {
      inputElement.value = inputElement.value
        .replace(/[^0-9.]/g, '')
        .replace(/(\..?)\../g, '$1')
        .substring(0, 10)
    } else if (name == 'remark') {
      inputElement.value = inputElement.value.substring(0, 200)
    } else if (name == 'rm_name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    } else if (name == 'tenure_category') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9+\s]/g, '')
        .substring(0, 20)
    } else if (name == 'manufacture_year') {
      inputElement.value = inputElement.value
        .replace(/[^0-9\s]/g, '')
        .substring(0, 4)
    } else if (name == 'Pin_Code') {
      inputElement.value = inputElement.value
        .replace(/[^0-9\s]/g, '')
        .substring(0, 6)
      this.searchTxt = inputElement.value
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
    } else if (name === 'customer_dob') {
      const minDate = new Date(2007, 0, 1) // January 1, 2006
      const selectedDate = new Date(inputElement.value)
      if (selectedDate >= minDate) {
        this.form_I.get('customer_dob')?.setErrors({ invalidDate: true })
      } else {
        this.form_I.get('customer_dob')?.setErrors(null)
      }
      this.form_I.get('customer_dob')?.markAsTouched()
    }
    //  else if (name === 'issuance_date') {
    //   inputElement.value = inputElement.value
    //   .replace(/[^0-9/]/g, '') // Allow only numbers and "/"
    //   .substring(0, 8); // Maximum length is 10 (DD/MM/YYYY)

    // const parts = inputElement.value.split('/');
    // if (parts.length === 3) {
    //   // Validate the year portion (last part of the date)
    //   const year = parts[2].substring(0, 4); // Limit year to 4 digits
    //   parts[2] = year; // Reassign truncated year back
    //   inputElement.value = parts.join('/'); // Reconstruct the date
    // }
    // } else if (name === 'rsd_od') {
    //   inputElement.value = inputElement.value
    //     .replace(/[^0-9/]/g, '') // Allow only numbers and "/"
    //     .substring(0, 10); // Maximum length is 10 (DD/MM/YYYY)

    // } else if (name === 'red_od') {
    //   inputElement.value = inputElement.value
    //     .replace(/[^0-9/]/g, '') // Allow only numbers and "/"
    //     .substring(0, 10); // Maximum length is 10 (DD/MM/YYYY)
    // }
    // else if (name === 'rsd_tp') {
    //   inputElement.value = inputElement.value
    //     .replace(/[^0-9/]/g, '') // Allow only numbers and "/"
    //     .substring(0, 10); // Maximum length is 10 (DD/MM/YYYY)
    // }
    // else if (name === 'red_tp') {
    //   inputElement.value = inputElement.value
    //     .replace(/[^0-9/]/g, '') // Allow only numbers and "/"
    //     .substring(0, 10); // Maximum length is 10 (DD/MM/YYYY)
    // }
  }

  dateConvert (date: any) {
    return moment(date).format('YYYY-MM-DD')
  }

  filters () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr = result['data']
          this.healthPlansData = result['data']['healthPlans']
          this.KYC_DOB_MinDate = result['data']['DatePickerDates']['min']
          this.KYC_DOB_MaxDate = result['data']['DatePickerDates']['max']

          if (this.id != 0) {
            this.getPolicyDoc()
            this.getHealthPlans(result['data']['forms']['form_1']['insurerId'])

            this.form_One.patchValue(result['data']['forms']['form_one'])

            this.form_I.patchValue(result['data']['forms']['form_1'])
            let tenure = Number(result['data']['forms']['form_1']['tenure'])
            let issuance_date = this.dateConvert(
              result['data']['forms']['form_1']['issuance_date']
            )
            let rsd = this.dateConvert(result['data']['forms']['form_1']['rsd'])
            let red = this.dateConvert(result['data']['forms']['form_1']['red'])
            this.form_I.get('tenure')?.setValue(tenure)
            this.form_I.get('issuance_date')?.setValue(issuance_date)
            this.form_I.get('rsd')?.setValue(rsd)
            this.form_I.get('red')?.setValue(red)

            this.form_II.patchValue(result['data']['forms']['form_2'])
            let pincode = result['data']['forms']['form_2']['pincode']
            this.searchPincode(pincode)
            let customer_dob = this.dateConvert(
              result['data']['forms']['form_2']['customer_dob']
            )
            this.form_II.get('customer_dob')?.setValue(customer_dob)

            this.form_III.patchValue(result['data']['forms']['form_3'])
            if (result['data']['forms']['form_3']['pyp_expiry_date']) {
              let pyp_expiry_date = this.dateConvert(
                result['data']['forms']['form_3']['pyp_expiry_date']
              )
              this.form_III.get('pyp_expiry_date')?.setValue(pyp_expiry_date)
            }

            this.form_IV.patchValue(result['data']['forms']['form_4'])
          } else {
            this.form_I
              .get('broker_id')
              ?.setValue(this.filterAr['brokers'][0]['id'])
            this.form_I.get('broker_id')?.updateValueAndValidity()
          }

          this.insurData = this.filterAr['insurer'].map((x: any) => {
            return {
              name: x['insurerName'],
              ...x
            }
          })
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

  get fc_one () {
    return this.form_One.controls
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
  get fc_5 () {
    return this.form_V.controls
  }
  get fc_6 () {
    return this.form_VI.controls
  }

  Previous (step: any) {
    //console.log(step);

    if (step == 0) {
      this.stepOne = 1
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 0
      this.stepV = 0
      this.stepVI = 0

      this.stepDone_One = 0
    } else if (step == 1) {
      this.stepOne = 0
      this.stepI = 1
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 0
      this.stepV = 0
      this.stepVI = 0

      this.stepDone_1 = 0
    } else if (step == 2) {
      this.stepOne = 0
      this.stepI = 0
      this.stepII = 1
      this.stepIII = 0
      this.stepIV = 0
      this.stepV = 0
      this.stepVI = 0

      this.stepDone_2 = 0
    } else if (step == 3) {
      this.stepOne = 0
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 1
      this.stepIV = 0
      this.stepV = 0
      this.stepVI = 0

      this.stepDone_3 = 0
    } else if (step == 4) {
      if (this.fileType == 'Fresh') {
        this.stepOne = 0
        this.stepI = 0
        this.stepII = 0
        this.stepIII = 1
        this.stepIV = 0
        this.stepV = 0
        this.stepVI = 0

        this.stepDone_4 = 0
      } else {
        this.stepOne = 0
        this.stepI = 0
        this.stepII = 0
        this.stepIII = 0
        this.stepIV = 1
        this.stepV = 0
        this.stepVI = 0

        this.stepDone_4 = 0
      }
    } else if (step == 5) {
      if (this.fileType == 'Fresh') {
        this.stepOne = 0
        this.stepI = 0
        this.stepII = 0
        this.stepIII = 0
        this.stepIV = 1
        this.stepV = 0
        this.stepVI = 0

        this.stepDone_5 = 0
      } else {
        this.stepOne = 0
        this.stepI = 0
        this.stepII = 0
        this.stepIII = 0
        this.stepIV = 0
        this.stepV = 1
        this.stepVI = 0

        this.stepDone_5 = 0
      }
    }
  }

  isChangeFile_Type () {
    var lob = this.form_I.value['lob']
    var file_type = this.form_One.value['file_type']
    this.fileType = this.form_One.value['file_type']
    // console.log(lob);

    this.filterAr['policy_type'] = []
    this.filterAr['tenure_category'] = []

    this.form_I.get('product')?.setValue(null)
    this.form_I.get('policy_type')?.setValue(null)
    this.form_I.get('tenure_category')?.setValue(null)

    if (file_type == 'Fresh') {
      this.form_I.get('insurer_renewal')?.setValidators(null)

      this.isChangePypStatus('4', 'auto')

      this.form_III.get('pyp_status')?.setValue('4')
      this.form_III.get('pyp_status')?.disable()
    } else {
      if (file_type == 'Renewal' || file_type == 'Port') {
        this.form_I.get('insurer_renewal')?.setValidators([Validators.required])

        this.isChangePypStatus('', 'auto')

        this.form_III.get('pyp_status')?.setValue('')
        this.form_III.get('pyp_status')?.enable()
      } else {
        this.isChangePypStatus('4', 'auto')

        this.form_III.get('pyp_status')?.setValue('4')
        this.form_III.get('pyp_status')?.disable()

        this.form_I.get('insurer_renewal')?.setValidators(null)
      }
    }

    this.form_I.get('insurer_renewal')?.updateValueAndValidity()

    this.form_III.get('pyp_status')?.updateValueAndValidity()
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
      this.form_II.get(inputName)?.setValue(newValue)
      this.form_II.get(inputName)?.updateValueAndValidity()
    }
  }

  onChangeKYC_Method (e: any) {
    var KYC_Method = this.form_II.value['kyc_method']

    this.form_II.get('kyc_no')?.setValue('')

    if (KYC_Method == 'N/A' || KYC_Method == '') {
      this.form_II.get('kyc_no')?.setValidators(null)
      this.form_II.get('kyc_dob')?.setValidators(null)
    } else {
      this.form_II.get('kyc_no')?.setValidators([Validators.required])

      if (KYC_Method == 'pan_dob' || KYC_Method == 'aadhaar_dob') {
        if (KYC_Method == 'aadhaar_dob') {
          this.form_II
            .get('kyc_no')
            ?.setValidators([
              Validators.required,
              Validators.pattern('^[0-9]*$'),
              Validators.minLength(12),
              Validators.maxLength(12)
            ])
        }
        if (KYC_Method == 'pan_dob') {
          this.form_II
            .get('kyc_no')
            ?.setValidators([
              Validators.required,
              Validators.pattern('[A-Z]{5}[0-9]{4}[A-Z]{1}')
            ])
        }

        this.form_II.get('kyc_dob')?.setValidators([Validators.required])
      } else {
        this.form_II.get('kyc_dob')?.setValidators(null)
      }
    }

    this.form_II.get('kyc_no')?.updateValueAndValidity()
    this.form_II.get('kyc_dob')?.updateValueAndValidity()
  }

  isChangePolicyStatus (e: any) {
    var policy_status = e.target.value

    if (policy_status == 'Issued') {
      this.form_II.get('policy_no')?.setValidators([Validators.required])
      this.form_II.get('issuance_date')?.setValidators([Validators.required])
    } else {
      this.form_II.get('policy_no')?.setValidators(null)
      this.form_II.get('issuance_date')?.setValidators(null)
    }
    this.form_II.get('policy_no')?.updateValueAndValidity()
    this.form_II.get('issuance_date')?.updateValueAndValidity()
  }

  isChangePypStatus (e: any, type: string) {
    var pyp_status = type == 'manual' ? e.target.value : e

    if (pyp_status == '4') {
      this.form_III.get('pyp_status')?.setValidators(null)
      this.form_III.get('pyp_ins_id')?.setValidators(null)
      this.form_III.get('pyp_policy_no')?.setValidators(null)
      this.form_III.get('pyp_expiry_date')?.setValidators(null)
    } else {
      this.form_III.get('pyp_status')?.setValidators([Validators.required])
      this.form_III.get('pyp_ins_id')?.setValidators([Validators.required])
      this.form_III.get('pyp_policy_no')?.setValidators([Validators.required])
      this.form_III.get('pyp_expiry_date')?.setValidators([Validators.required])
    }

    this.form_III.get('pyp_status')?.updateValueAndValidity()
    this.form_III.get('pyp_ins_id')?.updateValueAndValidity()
    this.form_III.get('pyp_policy_no')?.updateValueAndValidity()
    this.form_III.get('pyp_expiry_date')?.updateValueAndValidity()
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

  async searchPincode (e: any) {
    if (e == '') {
      return
    }
    let postData = {
      search: e
    }
    this.api.HttpPost('v1/bpm/searchPincode', postData).then(
      (result: any) => {
        if (result['status'] == 'success') {
          this.filterAr['pincode'] = result['data'].map((x: any) => {
            return {
              ...x,
              name: x['Pin_Code'] + ' ' + '(' + x['City'] + ')'
            }
          })
          this.pincodeResultArr = result['data']

          if (this.pincodeResultArr.length > 0 && this.id) {
            let pincode = Number(this.filterAr['forms']['form_2']['pincode'])
            this.form_II.get('pincode')?.setValue(pincode)
          }
          console.log('Pincodes', this.healthPincodes)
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

  getHealthPlans (e: any) {
    let postData = {
      insurerId: e
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getHealthPlans', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.healthPlansData = result['data']['plans'].map((x: any) => {
            return {
              ...x,
              name: x['plan']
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

  selectedPincode (e: any) {
    let filteredArr = this.pincodeResultArr.find((x: any) => x.Pin_Code == e)
    this.form_II.get('stateId')?.setValue(filteredArr.stateId)
    this.form_II.get('cityId')?.setValue(filteredArr.cityId)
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

  getAgent (e: any) {
    this.api.IsLoading()
    this.api.HttpGet('v1/business-login/SR/get_agents?rm_id=' + e).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.filterAr['agents'] = result['data']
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

  getProductByInsId (id: any) {
    if (this.activeLob == 'Health') {
      this.api.IsLoading()
      this.api
        .HttpGet('v1/business-login/Other/getProductByInsId?ins_id=' + id)
        .then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == true) {
              this.filterAr['products'] = result['data']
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
  }

  getPolicyType (e: any) {
    this.filterAr['policy_type'] = []
    this.filterAr['tenure_category'] = []

    this.form_I.get('policy_type')?.setValue(null)
    this.form_I.get('tenure_category')?.setValue(null)

    const formData = new FormData()
    formData.append('file_type', this.form_One.get('file_type')?.value)
    formData.append('lob', this.form_I.get('lob')?.value)
    formData.append('ins_id', this.form_I.get('ins_id')?.value)
    formData.append('product', e)

    this.api.IsLoading()
    this.api.HttpPost('v1/business-login/Other/policy_type', formData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.filterAr['policy_type'] = result['data']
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
    formData.append('file_type', this.form_One.get('file_type')?.value)
    formData.append('lob', this.form_I.get('lob')?.value)
    formData.append('ins_id', this.form_I.get('ins_id')?.value)
    formData.append('product', this.form_I.get('product')?.value)
    //formData.append('policy_type',this.form_I.get('policy_type')?.value);
    formData.append('policy_type', e)
    // formData.append('policy_type',this.form_I.get('policy_type')?.value);
    // formData.append('sub_product',e);

    this.api.IsLoading()
    this.api.HttpPost('v1/business-login/Other/tenure_category', formData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.filterAr['tenure_category'] = result['data']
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

  changeDate (e: any, type: string) {
    console.log(e.target.value)

    if (type == 'rsd') {
      // Get the current date
      const todayDate = new Date(e.target.value)
      // Number of days that we want to
      // add in current date
      const days = this.filterAr['od_days']

      // Function call to add days
      const newDate = this.addDays(todayDate, days)

      console.log('New RED Date OD: ', newDate)

      // this.form_I.get('red_od')?.setValue(newDate)
      this.form_I.get('red')?.updateValueAndValidity()
    }
  }

  addDays (date: any, days: any) {
    const newDate = new Date(date)
    newDate.setDate(date.getDate() + days)

    var d = newDate.getDate()
    var m = newDate.getMonth() + 1
    var y = newDate.getFullYear()

    var dateString =
      y + '-' + (m <= 9 ? '0' + m : m) + '-' + (d <= 9 ? '0' + d : d)
    return dateString
  }

  Calculation (type: any) {
    var LOB = this.form_I.value['lob']
    var Product_Id = this.form_I.value['product']
    var Policy_Type = this.form_I.value['policy_type']

    var form_4 = this.form_IV.value

    var Net_Premium = form_4['net'] ? form_4['net'] : 0
    var Estimated_Gross_Premium = form_4['gross'] ? form_4['gross'] : 0

    console.log('Net_Premium : ' + Net_Premium)
    console.log('Estimated_Gross_Premium : ' + Estimated_Gross_Premium)

    var Net_Premium_Control = this.form_IV.get('net')
    var Estimated_Gross_Premium_Control = this.form_IV.get('gross')

    if (type == 'Net_Premium') {
      var Total_Amt = parseInt(Net_Premium)
      console.log(Total_Amt)

      var GST_AMT = (Total_Amt * 18) / 100
      var Gross_Premium = Total_Amt + GST_AMT

      Estimated_Gross_Premium_Control?.setValue(Math.round(Gross_Premium))
      Estimated_Gross_Premium_Control?.updateValueAndValidity()
    } else if (type == 'Estimated_Gross_Premium') {
      var Total_Amt = parseInt(Estimated_Gross_Premium)
      console.log(Total_Amt)

      var GST_AMT = (Total_Amt * 100) / 118
      var Gross_Premium = Total_Amt + GST_AMT

      Net_Premium_Control?.setValue(Math.round(GST_AMT))
      Net_Premium_Control?.updateValueAndValidity()
    }
  }

  submitFormOne () {
    this.isSubmitted_One = true
    if (this.form_One.invalid) {
      return
    } else {
      let postFormData1: { [key: string]: any } = {}
      postFormData1['id'] = this.id
      Object.keys(this.form_One.controls).forEach(key => {
        const control = this.form_One.get(key)
        if (control) {
          postFormData1[key] = control.value
        }
      })

      this.api.IsLoading()
      this.api
        .HttpPost('v1/bpm/checkHealthBusinessLoginValidation', postFormData1)
        .then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.stepOne = 0
              this.stepI = 1
              this.stepII = 0
              this.stepIII = 0
              this.stepIV = 0
              this.stepV = 0
              this.stepVI = 0

              this.stepDone_One = 1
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
  }

  submitForm1 () {
    this.isSubmitted_I = true
    if (this.form_I.invalid) {
      return
    } else {
      this.stepI = 0
      this.stepII = 1
      this.stepIII = 0
      this.stepIV = 0
      this.stepV = 0
      this.stepVI = 0

      this.stepDone_1 = 1
    }
  }

  submitForm2 () {
    this.isSubmitted_II = true
    if (this.form_II.invalid) {
      return
    } else {
      if (this.fileType == 'Fresh') {
        this.stepI = 0
        this.stepII = 0
        this.stepIII = 0
        this.stepIV = 1
        this.stepV = 0
        this.stepVI = 0

        this.stepDone_2 = 1
      } else {
        this.stepI = 0
        this.stepII = 0
        this.stepIII = 1
        this.stepIV = 0
        this.stepV = 0
        this.stepVI = 0

        this.stepDone_2 = 1
      }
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
      this.stepVI = 0

      this.stepDone_3 = 1

      //this.Calculation('Net_Premium_Auto');
    }
  }

  submitForm4 () {
    console.log('Form 1', this.form_One)
    console.log('Form 2', this.form_I)
    console.log('Form 3', this.form_II)
    console.log('Form 4', this.form_III)
    console.log('Form 5', this.form_IV)
    if (this.id != 0) {
      this.apiURL = 'editHealthBusinessLogin'
    } else {
      this.apiURL = 'addHealthBusinessLogin'
    }

    this.isSubmitted_IV = true
    if (this.form_IV.invalid) {
      console.log('kajsdhfasdf', this.form_IV)
      return
    } else {
      var form_0 = this.form_One.value
      var form_1 = this.form_I.value
      var form_2 = this.form_II.value
      var form_3 = this.form_III.value
      var form_4 = this.form_IV.value

      let postData = {
        ...form_0,
        ...form_1,
        ...form_2,
        ...form_3,
        ...form_4,
        id: this.id
      }

      postData['Previous_Policy_Copy'] = this.Previous_Policy_Copy || ''
      postData['Cheque_Payment_Recipt'] = this.Cheque_Payment_Recipt || ''
      postData['Policy_PDF'] = this.Policy_PDF || ''
      postData['Invoice'] = this.Invoice || ''
      postData['Other'] = this.Other || ''

      console.log('Post Data Step 4: ', postData)

      this.api.IsLoading()
      this.api.HttpPost(`v1/bpm/${this.apiURL}`, postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.api.toast('success', 'SR Added Successfully')
            this.router.navigate([
              '/business-login/qc-report/' + this.activeLob
            ])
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
  }

  submitForm5 () {
    this.stepI = 0
    this.stepII = 0
    this.stepIII = 0
    this.stepIV = 0
    this.stepV = 0
    this.stepVI = 1
    this.stepDone_5 = 1

    //console.log(this.addForm.value);
    this.isSubmitted_V = true
    if (this.form_V.invalid) {
      return
    } else {
      // RC_Copy_Front: [''],
      // RC_Copy_Back: [''],
      // Previous_Policy_Copy: [''],
      // Cheque_Payment_Recipt: [''],
      // Policy_PDF: [''],
      // Invoice: [''],
      // Other: ['']

      const formData = new FormData()

      formData.append('id', this.id)

      Object.keys(this.form_One.controls).forEach(key => {
        const control = this.form_One.get(key)
        if (control) {
          formData.append(key, control.value)
        }
      })

      Object.keys(this.form_I.controls).forEach(key => {
        const control = this.form_I.get(key)
        if (control) {
          formData.append(key, control.value)
        }
      })
      Object.keys(this.form_II.controls).forEach(key => {
        const control = this.form_II.get(key)
        if (control) {
          formData.append(key, control.value)
        }
      })
      Object.keys(this.form_III.controls).forEach(key => {
        const control = this.form_III.get(key)
        if (control) {
          formData.append(key, control.value)
        }
      })

      Object.keys(this.form_IV.controls).forEach(key => {
        const control = this.form_IV.get(key)
        if (control) {
          formData.append(key, control.value)
        }
      })

      Object.keys(this.form_V.controls).forEach(key => {
        const control = this.form_V.get(key)
        if (control) {
          formData.append(key, control.value)
        }
      })

      formData.append('Previous_Policy_Copy', this.Previous_Policy_Copy)
      formData.append('Cheque_Payment_Recipt', this.Cheque_Payment_Recipt)
      formData.append('Policy_PDF', this.Policy_PDF)
      formData.append('Invoice', this.Invoice)
      formData.append('Other', this.Other)

      this.api.IsLoading()
      this.api.HttpPost('v1/business-login/Other/index', formData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            this.stepI = 0
            this.stepII = 0
            this.stepIII = 0
            this.stepIV = 0
            this.stepV = 0
            this.stepVI = 1
            this.stepDone_5 = 1

            this.id = result['sr_id']

            this.srData = result['data']

            //this.api.toast('success',result['message']);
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

        if (Total_Size >= 1024 * 3) {
          this.api.toast('error', 'File size is greater than 3 MB')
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
                  console.log('Policy PDF Success', this.Policy_PDF)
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
    const control = this.form_IV.get(Type)
    if (control) control.setValue('')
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

  submitForm6 () {
    this.stepI = 0
    this.stepII = 0
    this.stepIII = 0
    this.stepIV = 0
    this.stepV = 1

    this.stepDone_6 = 1

    //console.log(this.addForm.value);
    this.isSubmitted_VI = true
    if (this.form_VI.invalid) {
      return
    } else {
      const formData = new FormData()

      formData.append('id', this.id)

      // formData.append('lob',this.form_I.get('lob')?.value);
      // formData.append('policy_type',this.form_I.get('policy_type')?.value);
      formData.append('remark', this.form_VI.get('remark')?.value)

      this.api.IsLoading()
      this.api.HttpPost('v1/business-login/Other/final_submit', formData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            this.api.toast('success', result['message'])

            this.router.navigate([
              '/business-login/qc-report/' + this.activeLob
            ])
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
  }
}
