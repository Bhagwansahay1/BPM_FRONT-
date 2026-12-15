import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { Router, ActivatedRoute } from '@angular/router'
import moment from 'moment'
import * as CryptoJS from 'crypto-js'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'
interface TenureCategory {
  product: string
  id: number
  class: string
  name: string
  tenure_category: string
}
interface MmvDetails {
  variantId: any
}
@Component({
  selector: 'app-sr',
  templateUrl: './sr.component.html',
  styleUrls: ['./sr.component.css']
})
export class SrComponent implements OnInit {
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
  isActiveStep = 1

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
  classAr: any = []
  mmvDetailsAr: any = []
  rm_ar: any = []
  tenureData: any = []
  fileType: any = ''
  products: any
  class: string = ''

  tpMismatch: any
  grossMismatch: any
  paMismatch: any
  netMismatch: any

  selectedFiles!: File

  RC_Copy_Front!: any
  RC_Copy_Back!: any
  Previous_Policy_Copy!: any
  Cheque_Payment_Recipt!: any
  Policy_PDF!: any
  Invoice!: any
  Other!: any
  policyDoc!: SafeResourceUrl

  srData: any = []

  KYC_DOB_MinDate: any
  KYC_DOB_MaxDate: any

  Basic_TP: any = 0
  TP_Premium: any = 0
  Per_Passenger_Cost: any = 0

  activeLob: any = ''

  host: any
  isReadOnly: boolean = false

  maxDate: string = ''
  stateData!: any
  rtoData!: any
  insurData!: any
  maxFeatureDate: string = ''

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

    this.form_One = this.formBuilder.group({
      file_type: ['', [Validators.required]],
      Registration_State_Code: [''],
      Registration_District_Code: [''],
      Registration_City_Code: [''],
      Registration_Code: [''],
      engine_no: ['', [Validators.required, Validators.maxLength(21)]],
      chasis_no: ['', [Validators.required, Validators.maxLength(21)]],
      policy_no: ['', [Validators.required]]
    })

    this.form_I = this.formBuilder.group({
      broker_id: ['', [Validators.required]],
      rm_id: ['', [Validators.required]],
      rm_name: [''],
      agent_id: ['', [Validators.required]],
      lob: [this.activeLob, [Validators.required]],
      insurer_renewal: [''],
      pa_owner: ['No', [Validators.required]],
      pa_owner_tenure: [''],
      product: ['', [Validators.required]],
      policy_type: ['', [Validators.required]],
      sub_product: [''],
      tenure_category: ['', [Validators.required]],
      class: [''],
      make: ['', [Validators.required]],
      model: ['', [Validators.required]],
      variant: ['', [Validators.required]],
      body_type: ['', [Validators.required]],
      fuel_type: ['', [Validators.required]],
      seating_capacity: ['', [Validators.required]],
      gvw_cc: ['', [Validators.required]],
      purchase_date: [''],
      manufacture_year: [
        '',
        [
          Validators.required,
          Validators.pattern('^[0-9]*.?[0-9]*$'),
          Validators.minLength(4),
          Validators.maxLength(4)
        ]
      ],
      vehicle_type: ['Normal', [Validators.required]]

      // Registration_State_Code : ['RJ',[Validators.required,Validators.pattern("[a-zA-Z ]*$"),Validators.minLength(2), Validators.maxLength(2)]],
      // Registration_District_Code : ['14',[Validators.required,Validators.pattern("^[0-9]*$"),Validators.minLength(2), Validators.maxLength(2)]],
      // Registration_City_Code : ['GJ',[Validators.required,Validators.pattern("^$|^[A-Za-z0-9]+"), Validators.maxLength(3)]],
      // Registration_Code : ['1234',[Validators.required,Validators.pattern("^^[0-9]*$"),Validators.minLength(4), Validators.maxLength(4)]],
    })

    this.form_II = this.formBuilder.group({
      state_id: [''],
      rto_id: ['', [Validators.required]],
      ins_id: ['', [Validators.required]],
      policy_issuing_branch_name: [''],
      insured_type: [''],
      customer_name: [
        '',
        [Validators.required, Validators.pattern('[a-zA-Z ]*$')]
      ],
      customer_mobile_no: [
        '',
        [Validators.pattern('^((\\+91-?)|0)?[0-9]{10}$')]
      ],
      whatsapp_no: [''],
      customer_email: [
        '',
        [Validators.pattern('^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,4}$')]
      ],
      policy_status: ['Issued', [Validators.required]],
      issuance_date: ['', [Validators.required]],
      rsd_tp: ['', [Validators.required]],
      red_tp: ['', [Validators.required]],
      rsd_od: ['', [Validators.required]],
      red_od: ['', [Validators.required]],
      kyc_method: [''],
      kyc_no: [''],
      kyc_dob: ['']
    })

    this.form_III = this.formBuilder.group({
      pyp_status: ['', [Validators.required]],
      pyp_ins_id: [''],
      pyp_policy_no: [''],
      pyp_expiry_date: ['']
    })

    this.form_IV = this.formBuilder.group({
      payment_favour: [''],
      payment_mode: [''],
      payment_ref_no: [''],
      payout_mode: [''],
      commissionPayoutType: [''],
      commissionReceivablePercentage: [''],
      commissionPayablePercentage: [''],
      // tppd: ['', [Validators.pattern('^[0-9]*.?[0-9]*$')]],
      // od: ['', [Validators.pattern('^[0-9]*.?[0-9]*$')]],
      // tp: ['', [Validators.pattern('^[0-9]*.?[0-9]*$')]],
      // other_tp: ['', [Validators.pattern('^[0-9]*.?[0-9]*$')]],
      // pa_cover: ['', [Validators.pattern('^[0-9]*.?[0-9]*$')]],
      // net: ['', [Validators.pattern('^[0-9]*.?[0-9]*$')]],
      // gross: ['', [Validators.pattern('^[0-9]*.?[0-9]*$')]],
      // idv: ['', [Validators.pattern('^[0-9]*.?[0-9]*$')]],
      tppd: [''],
      od: [''],
      tp: [''],
      other_tp: [''],
      pa_cover: [''],
      net: [''],
      gross: [''],
      idv: [''],
      ncb: [''],
      RC_Copy_Front: [''],
      RC_Copy_Back: [''],
      Previous_Policy_Copy: [''],
      Cheque_Payment_Recipt: [''],
      Policy_PDF: [''],
      Invoice: [''],
      Other: [''],
      remark: ['', [Validators.required]]
    })

    this.form_V = this.formBuilder.group({
      RC_Copy_Front: [''],
      RC_Copy_Back: [''],
      Previous_Policy_Copy: [''],
      Cheque_Payment_Recipt: [''],
      Policy_PDF: [''],
      Invoice: [''],
      Other: ['']
    })

    this.form_VI = this.formBuilder.group({
      remark: ['', [Validators.required]]
    })

    //SR id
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

  sanitizeUrl (url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url)
  }

  isPdf (url: string): boolean {
    return url.toLowerCase().endsWith('.pdf')
  }

  ngOnInit () {
    this.host = window.location.hostname
    this.filters()
    this.getAllRMs()
    if (this.id == 0) {
      //this.submitForm1();
    }
    const today = new Date()
    this.maxDate = today.toISOString().split('T')[0]
    today.setFullYear(2099)
    // this.maxFeatureDate = today.toISOString().split('T')[0]
    this.maxFeatureDate = moment().format('YYYY-MM-DD')

    if (
      this.host == 'bpm.insurefast.com' ||
      this.host == 'bpm.insurance24.in'
    ) {
      this.isReadOnly = true
    }
    this.fileType = this.form_One.get('file_type')?.value
    this.getRTO()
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

  async policyReader () {
    this.api.IsLoading()
    this.api.HttpGet('v1/business-login/SR/get_agents?rm_id=').then(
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

  filters () {
    let postData = {}
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr = result['data']
          this.fileType =
            this.form_One.get('file_type')?.value ||
            result['data']['forms']['form_one']['file_type']
          this.stateData = this.filterAr['states'].map((x: any) => {
            return {
              name: x['state'],
              ...x
            }
          })
          this.insurData = this.filterAr['insurer'].map((x: any) => {
            return {
              name: x['insurerName'],
              ...x
            }
          })

          this.KYC_DOB_MinDate = result['data']['DatePickerDates']['min']
          this.KYC_DOB_MaxDate = result['data']['DatePickerDates']['max']

          if (this.id != 0) {
            this.getPolicyDoc()
            this.getPolicyType(result['data']['forms']['form_1']['product'])
            // this.getMake(result['data']['forms']['form_1']['class'])
            this.getMake()
            this.getModel(result['data']['forms']['form_1']['make'])
            this.getVariant(result['data']['forms']['form_1']['model'])
            this.getTenureCategory(
              result['data']['forms']['form_1']['policy_type']
            )

            this.form_One.patchValue(result['data']['forms']['form_one'])
            this.form_I.patchValue(result['data']['forms']['form_1'])

            this.form_II.patchValue(result['data']['forms']['form_2'])
            this.form_III.patchValue(result['data']['forms']['form_3'])
            this.form_IV.patchValue(result['data']['forms']['form_4'])

            let date = moment(
              result['data']['forms']['form_1']['purchase_date']
            ).format('YYYY-MM-DD')
            this.form_I.get('purchase_date')?.setValue(date)
            let issuance_date = moment(
              result['data']['forms']['form_2']['issuance_date']
            ).format('YYYY-MM-DD')
            this.form_II.get('issuance_date')?.setValue(issuance_date)
            if (issuance_date) {
              let selectedDate = new Date(issuance_date)
              this.changeDate(selectedDate, 'issuance_date')
            }
          } else {
            this.form_I
              .get('broker_id')
              ?.setValue(this.filterAr['brokers'][0]['id'])
            this.form_I.get('broker_id')?.updateValueAndValidity()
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
    console.log('Step:- ', step)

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
      if (this.form_One.get('file_type')?.value == 'New') {
        this.stepOne = 0
        this.stepI = 0
        this.stepII = 1
        this.stepIII = 0
        this.stepIV = 0
        this.stepV = 0
        this.stepVI = 0

        this.stepDone_3 = 0
      } else {
        this.stepOne = 0
        this.stepI = 0
        this.stepII = 0
        this.stepIII = 1
        this.stepIV = 0
        this.stepV = 0
        this.stepVI = 0

        this.stepDone_3 = 0
      }
    } else if (step == 4) {
      this.stepOne = 0
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 1
      this.stepV = 0
      this.stepVI = 0

      this.stepOne = 0
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 1
      this.stepV = 0
      this.stepVI = 0

      this.stepDone_4 = 0
    } else if (step == 5) {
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

  isChangeFile_Type () {
    var lob = this.form_I.value['lob']
    var file_type = this.form_One.value['file_type']
    this.fileType = this.form_One.value['file_type']
    console.log(this.form_One.value['file_type'], 'File Type')
    var vehicle_type = this.form_I.value['vehicle_type']

    // console.log(lob);

    if (lob == 'Motor') {
      this.filterAr['policy_type'] = []
      this.filterAr['tenure_category'] = []
      this.filterAr['class'] = []
      this.filterAr['make'] = []
      this.filterAr['model'] = []
      this.filterAr['variant'] = []

      this.form_I.get('product')?.setValue(null)
      this.form_I.get('policy_type')?.setValue(null)
      this.form_I.get('tenure_category')?.setValue(null)
      this.form_I.get('class')?.setValue(null)
      this.form_I.get('make')?.setValue(null)
      this.form_I.get('model')?.setValue(null)
      this.form_I.get('variant')?.setValue(null)

      this.form_I.get('product')?.updateValueAndValidity()
      this.form_I.get('policy_type')?.updateValueAndValidity()
      this.form_I.get('tenure_category')?.updateValueAndValidity()
      this.form_I.get('class')?.updateValueAndValidity()
      this.form_I.get('make')?.updateValueAndValidity()
      this.form_I.get('model')?.updateValueAndValidity()
      this.form_I.get('variant')?.updateValueAndValidity()

      if (file_type == 'New') {
        this.form_I.get('insurer_renewal')?.setValidators(null)

        // this.form_I.get('Registration_State_Code')?.setValidators(null);
        // this.form_I.get('Registration_District_Code')?.setValidators(null);
        // this.form_I.get('Registration_City_Code')?.setValidators(null);
        this.form_One.get('Registration_Code')?.setValidators(null)

        this.isChangePypStatus('4', 'auto')

        this.form_III.get('pyp_status')?.setValue('4')
        this.form_III.get('pyp_status')?.disable()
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

        this.form_One
          .get('Registration_Code')
          ?.setValidators([
            Validators.required,
            Validators.pattern('^$|^[A-Za-z0-9]+'),
            Validators.maxLength(11)
          ])

        if (file_type == 'Renewal' || file_type == 'Rollover') {
          this.form_I
            .get('insurer_renewal')
            ?.setValidators([Validators.required])

          this.isChangePypStatus('', 'auto')

          this.form_III.get('pyp_status')?.setValue('')
          this.form_III.get('pyp_status')?.enable()
        } else {
          this.isChangePypStatus('4', 'auto')

          this.form_III.get('pyp_status')?.setValue('4')
          this.form_III.get('pyp_status')?.disable()
        }
      }

      //this.form_I.get('Registration_Code')?.setValue(null);

      this.form_I.get('insurer_renewal')?.updateValueAndValidity()

      // this.form_I.get('Registration_State_Code')?.updateValueAndValidity();
      // this.form_I.get('Registration_District_Code')?.updateValueAndValidity();
      // this.form_I.get('Registration_City_Code')?.updateValueAndValidity();
      this.form_One.get('Registration_Code')?.updateValueAndValidity()

      this.form_III.get('pyp_status')?.updateValueAndValidity()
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
      this.form_II.get(inputName)?.setValue(newValue)
      this.form_II.get(inputName)?.updateValueAndValidity()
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

  isChange_PA_Owner () {
    //console.log(e.target.value);

    var PAOwner = this.form_I.value['pa_owner']

    if (PAOwner == 'Yes') {
      this.form_I.get('pa_owner_tenure')?.setValidators([Validators.required])
    } else {
      this.form_I.get('pa_owner_tenure')?.setValidators(null)
    }
    this.form_I.get('pa_owner_tenure')?.updateValueAndValidity()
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

  getPolicyType (e: any) {
    this.filterAr['policy_type'] = []
    this.filterAr['tenure_category'] = []
    this.filterAr['class'] = []
    this.filterAr['make'] = []
    this.filterAr['model'] = []
    this.filterAr['variant'] = []

    this.form_I.get('policy_type')?.setValue(null)
    this.form_I.get('tenure_category')?.setValue(null)
    this.form_I.get('class')?.setValue(null)
    this.form_I.get('make')?.setValue(null)
    this.form_I.get('model')?.setValue(null)
    this.form_I.get('variant')?.setValue(null)

    this.form_I.get('policy_type')?.updateValueAndValidity()
    this.form_I.get('tenure_category')?.updateValueAndValidity()
    this.form_I.get('class')?.updateValueAndValidity()
    this.form_I.get('make')?.updateValueAndValidity()
    this.form_I.get('model')?.updateValueAndValidity()
    this.form_I.get('variant')?.updateValueAndValidity()

    // const formData = new FormData()
    // formData.append('file_type', this.form_One.get('file_type')?.value)
    // formData.append('lob', this.form_I.get('lob')?.value)
    // formData.append('product', e)

    let postData = {
      lob: this.form_I.get('lob')?.value,
      product: e,
      file_type: this.form_One.get('file_type')?.value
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

  getTenureCategory (e: any) {
    this.filterAr['class'] = []
    this.filterAr['make'] = []
    this.filterAr['model'] = []
    this.filterAr['variant'] = []

    this.form_I.get('class')?.setValue(null)
    this.form_I.get('make')?.setValue(null)
    this.form_I.get('model')?.setValue(null)
    this.form_I.get('variant')?.setValue(null)

    this.form_I.get('class')?.updateValueAndValidity()
    this.form_I.get('make')?.updateValueAndValidity()
    this.form_I.get('model')?.updateValueAndValidity()
    this.form_I.get('variant')?.updateValueAndValidity()

    const formData = new FormData()
    formData.append('file_type', this.form_One.get('file_type')?.value)
    formData.append('lob', this.form_I.get('lob')?.value)
    formData.append('product', this.form_I.get('product')?.value)
    formData.append('policy_type', e)

    let postData = {
      lob: this.form_I.get('lob')?.value,
      product:
        this.form_I.get('product')?.value ||
        this.filterAr['forms']['form_1']['product'],
      policy_type: e
    }

    if (e == 'CP' || e == 'OD') {
      this.form_IV
        .get('idv')
        ?.setValidators([
          Validators.required,
          Validators.pattern('^[0-9]*.?[0-9]*$')
        ])
      this.form_IV.get('ncb')?.setValidators(null)
    } else {
      this.form_IV.get('idv')?.setValidators(null)
      this.form_IV.get('ncb')?.setValidators(null)
    }

    this.form_IV.get('idv')?.updateValueAndValidity()
    this.form_IV.get('ncb')?.updateValueAndValidity()

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getTenureByPolicyType', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.products = result['data']['data']
          this.filterAr['tenure_category'] = Array.from(
            new Map(
              result['data']['data'].map((x: any) => [
                x['tenure_category'],
                { name: x['tenure_category'], ...x }
              ])
            ).values()
          )

          // this.filterAr['tenure_category'] = [...new Set(this.tenureData.map((item: any) => item.tenure_category))];
          // console.log('*****', this.filterAr['tenure_category'])
          if (this.id != 0) {
            this.getClass(this.filterAr['forms']['form_1']['tenure_category'])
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
    this.getMake()
    if (this.id == 0) {
      this.filterAr['class'] = []
      this.filterAr['make'] = []
      this.filterAr['model'] = []
      this.filterAr['variant'] = []

      this.form_I.get('class')?.setValue(null)
      this.form_I.get('make')?.setValue(null)
      this.form_I.get('model')?.setValue(null)
      this.form_I.get('variant')?.setValue(null)

      this.form_I.get('class')?.updateValueAndValidity()
      this.form_I.get('make')?.updateValueAndValidity()
      this.form_I.get('model')?.updateValueAndValidity()
      this.form_I.get('variant')?.updateValueAndValidity()
    }

    const formData = new FormData()
    formData.append('lob', this.form_I.get('lob')?.value)
    formData.append('product', this.form_I.get('product')?.value)
    formData.append('policy_type', this.form_I.get('policy_type')?.value)
    formData.append('sub_product', this.form_I.get('sub_product')?.value)
    formData.append('tenure_category', e)

    let reques: TenureCategory[] = this.products
    console.log('reques', reques)
    let vFilter = this.form_I.get('product')?.value
    console.log('vFilter', vFilter)
    let tcFilter = e
    console.log('tcFilter', tcFilter)

    this.classAr = reques
      .filter(
        (item: TenureCategory) =>
          item.product == vFilter && item.tenure_category == tcFilter
      )
      .map(item => ({ name: item.class }))

    console.log('classAr', this.classAr)
  }

  getMake () {
    this.filterAr['make'] = []
    this.filterAr['model'] = []
    this.filterAr['variant'] = []

    this.form_I.get('make')?.setValue(null)
    this.form_I.get('model')?.setValue(null)
    this.form_I.get('variant')?.setValue(null)

    this.form_I.get('make')?.updateValueAndValidity()
    this.form_I.get('model')?.updateValueAndValidity()

    this.form_I.get('variant')?.updateValueAndValidity()

    let postData = {
      vehicleType:
        this.form_I.get('product')?.value ||
        this.filterAr['forms']['form_1']['product']
      // class: e
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getAllMakeData', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['make'] = result['data'].map((x: any) => {
            return {
              name: x['make'],
              ...x
            }
          })

          if (this.id != 0) {
            let a = Number(this.filterAr['forms']['form_1']['make'])
            this.form_I.get('make')?.setValue(a)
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

  getModel (e: any) {
    this.filterAr['variant'] = []

    let postData = {
      vehicleType:
        this.form_I.get('product')?.value ||
        this.filterAr['forms']['form_1']['product'],
      makeId: e
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getAllModelData', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['model'] = result['data'].map((x: any) => {
            return {
              name: x['model'],
              ...x
            }
          })

          if (this.id != 0) {
            let a = Number(this.filterAr['forms']['form_1']['model'])
            this.form_I.get('model')?.setValue(a)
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

  getVariant (e: any) {
    let postData = {
      vehicleType:
        this.form_I.get('product')?.value ||
        this.filterAr['forms']['form_1']['product'],
      makeId:
        this.form_I.get('make')?.value ||
        this.filterAr['forms']['form_1']['make'],
      modelId: e
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getAllVariantData', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['variant'] = result['data'].map((x: any) => {
            return {
              name: x['variant'],
              ...x
            }
          })

          if (this.id != 0) {
            let a = Number(this.filterAr['forms']['form_1']['variant'])
            this.form_I.get('variant')?.setValue(a)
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

  get_mmv_details (e: any) {
    console.log('get_mmv_details', e)

    this.mmvDetailsAr = this.filterAr['variant']
      .filter((item: MmvDetails) => item.variantId == e)
      .map((item: MmvDetails) => item)

    console.log('mmvDetailsAr', this.mmvDetailsAr)

    this.form_I.get('body_type')?.setValue(this.mmvDetailsAr[0]['bodyType'])
    this.form_I.get('fuel_type')?.setValue(this.mmvDetailsAr[0]['fuelType'])
    this.form_I.get('seating_capacity')?.setValue(this.mmvDetailsAr[0]['seats'])
    this.form_I.get('gvw_cc')?.setValue(this.mmvDetailsAr[0]['cc'])
    if (this.mmvDetailsAr[0]['class'] != '') {
      this.form_I.get('class')?.setValue(this.mmvDetailsAr[0]['class'])
    }

    this.form_I.get('body_type')?.updateValueAndValidity()
    this.form_I.get('fuel_type')?.updateValueAndValidity()
    this.form_I.get('seating_capacity')?.updateValueAndValidity()
    this.form_I.get('gvw_cc')?.updateValueAndValidity()
    if (this.mmvDetailsAr[0]['class'] != '') {
      this.form_I.get('class')?.updateValueAndValidity()
    }
  }

  getRTO () {
    // let postData = {
    //   stateId: e
    // }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getRto', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['rto'] = result['data']['rto']
          this.rtoData = this.filterAr['rto'].map((x: any) => {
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

  changeDate (e: any, type: string) {
    console.log(e.target.value)
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Reset time to midnight for accurate comparison
    const selectedDate = new Date(e.target.value)

    if (type == 'purchase_date') {
      const selectedYear = selectedDate.getFullYear()
      const currentYear = today.getFullYear()
      if (selectedYear > currentYear) {
        alert('Purchase Date cannot have a future year.')
        e.target.value = '' // Clear the input field
        this.form_I.get('purchase_date')?.setValue('') // Clear form control value
        return
      }

      var d = new Date(e.target.value)
      var Manufacture_Year = d.getFullYear()
      if (Manufacture_Year != 1970) {
        this.form_I.get('manufacture_year')?.setValue(Manufacture_Year)
        this.form_I.get('manufacture_year')?.updateValueAndValidity()
      }
    } else if (type == 'issuance_date') {
      let odDays = this.filterAr['od_days']
      let tpDays = this.filterAr['tp_days']
      let odRedNew = this.addDays(selectedDate, odDays)
      let tpRedNew = this.addDays(selectedDate, tpDays)

      this.form_II.get('rsd_od')?.setValue(e?.target?.value)
      this.form_II.get('red_od')?.setValue(odRedNew)
      this.form_II.get('rsd_tp')?.setValue(e?.target?.value)
      this.form_II.get('red_tp')?.setValue(tpRedNew)

      this.form_II.get('rsd_od')?.updateValueAndValidity()
      this.form_II.get('red_od')?.updateValueAndValidity()
      this.form_II.get('rsd_tp')?.updateValueAndValidity()
      this.form_II.get('red_tp')?.updateValueAndValidity()
    } else if (type == 'rsd_od') {
      const todayDate = new Date(e.target.value)
      const days = this.filterAr['od_days']
      const newDate = this.addDays(todayDate, days)

      console.log('New RED Date OD: ', newDate)

      this.form_II.get('red_od')?.setValue(newDate)
      this.form_II.get('red_od')?.updateValueAndValidity()
    } else if (type == 'rsd_tp') {
      const todayDate = new Date(e.target.value)
      const days = this.filterAr['tp_days']
      const newDate = this.addDays(todayDate, days)

      console.log('New RED Date TP', newDate)

      this.form_II.get('red_tp')?.setValue(newDate)
      this.form_II.get('red_tp')?.updateValueAndValidity()
    } else if (type == 'issuance_date' && this.fileType == 'New') {
      const todayDate = new Date(e.target.value)
      const tpDays = this.filterAr['tp_days']
      const odDays = this.filterAr['od_days']
      const newODEndDate = this.addDays(todayDate, odDays)
      const newTPEndDate = this.addDays(todayDate, tpDays)

      console.log('Issuance Date:- ', e.target.value)

      this.form_II.get('rsd_od')?.setValue(e.target.value)
      this.form_II.get('rsd_tp')?.setValue(e.target.value)
      this.form_II.get('red_od')?.setValue(newODEndDate)
      this.form_II.get('red_tp')?.setValue(newTPEndDate)
      this.form_II.get('rsd_od')?.updateValueAndValidity()
      this.form_II.get('rsd_tp')?.updateValueAndValidity()
      this.form_II.get('red_od')?.updateValueAndValidity()
      this.form_II.get('red_tp')?.updateValueAndValidity()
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

    var TPPD = form_4['tppd'] ? String(form_4['tppd']).replace(',', '') : '0'
    var CommisionPayablePer = form_4['commissionPayablePercentage']
      ? String(form_4['commissionPayablePercentage']).replace(',', '')
      : '0'
    var Basic_OD = form_4['od'] ? String(form_4['od']).replace(',', '') : '0'
    var Basic_TP = form_4['tp'] ? form_4['tp'] : 0 //this.Basic_TP;
    var Other_TP = form_4['other_tp']
      ? String(form_4['other_tp']).replace(/[,]/, '')
      : '0'
    var PA_Owner_Premium = form_4['pa_cover'] ? form_4['pa_cover'] : 0
    var Net_Premium = form_4['net'] ? form_4['net'] : 0
    var Estimated_Gross_Premium = form_4['gross'] ? form_4['gross'] : 0

    console.log('TPPD : ' + TPPD)
    console.log('Basic_OD : ' + Basic_OD)
    console.log('Basic_TP : ' + Basic_TP)
    console.log('Other_TP : ' + Other_TP)
    console.log('PA_Owner_Premium : ' + PA_Owner_Premium)
    console.log('Net_Premium : ' + Net_Premium)
    console.log('Estimated_Gross_Premium : ' + Estimated_Gross_Premium)

    var TPPD_Control = this.form_IV.get('tppd')
    var Basic_OD_Control = this.form_IV.get('od')
    var Basic_TP_Control = this.form_IV.get('tp')
    var Other_TP_Control = this.form_IV.get('other_tp')
    var PA_Owner_Premium_Control = this.form_IV.get('pa_cover')
    var Net_Premium_Control = this.form_IV.get('net')
    var Estimated_Gross_Premium_Control = this.form_IV.get('gross')
    var CommissionReceivablePercentage = this.form_IV.get(
      'commissionReceivablePercentage'
    )
    var CommissionPayablePercentage = this.form_IV.get(
      'commissionPayablePercentage'
    )

    if (type == 'Net_Premium' || type == 'Net_Premium_Auto') {
      if (Product_Id == 'GCV') {
        var Total_Amt =
          parseFloat(Basic_OD) + parseInt(Other_TP) + parseInt(PA_Owner_Premium)
        var Total_TP_Amt = parseInt(Basic_TP)

        var GST_AMT_TP = (Total_TP_Amt * 12) / 100
        var Gross_Premium_TP = Total_TP_Amt + GST_AMT_TP

        var GST_AMT = (Total_Amt * 18) / 100
        var Gross_Premium = Total_Amt + GST_AMT

        var Final_Total_Amt = Total_Amt + Total_TP_Amt
        var Gross_Total_Amt = Gross_Premium_TP + Gross_Premium

        console.log('Total Amt : ' + Total_Amt)
        console.log('Total_TP_Amt : ' + Total_TP_Amt)

        console.log('GST_AMT_TP :' + GST_AMT_TP)
        console.log('Gross_Premium_TP :' + Gross_Premium_TP)

        console.log('GST_AMT : ' + GST_AMT)
        console.log('Gross_Premium : ' + Gross_Premium)

        console.log('Final_Total_Amt : ' + Final_Total_Amt)
        console.log('Gross_Total_Amt : ' + Gross_Total_Amt)

        if (type == 'Net_Premium_Auto') {
          Net_Premium_Control?.setValue(Math.round(Final_Total_Amt))
          Net_Premium_Control?.updateValueAndValidity()
        }

        Estimated_Gross_Premium_Control?.setValue(Math.round(Gross_Total_Amt))
        Estimated_Gross_Premium_Control?.updateValueAndValidity()
      } else {
        //TW,PCV,PC,Misc D

        //var Total_Amt = (parseInt(Basic_OD)+parseInt(Basic_TP)+parseInt(Other_TP)+parseInt(PA_Owner_Premium));
        var Total_Amt =
          parseFloat(Basic_OD) +
          (parseInt(this.Basic_TP) - parseInt(TPPD)) +
          parseInt(Other_TP) +
          parseInt(PA_Owner_Premium)
        console.log(Total_Amt)

        var GST_AMT = (Total_Amt * 18) / 100
        var Gross_Premium = Total_Amt + GST_AMT

        Basic_TP_Control?.setValue(
          Math.round(parseInt(this.Basic_TP) - parseInt(TPPD))
        )
        Basic_TP_Control?.updateValueAndValidity()

        if (type == 'Net_Premium_Auto') {
          Net_Premium_Control?.setValue(Math.round(Total_Amt))
          Net_Premium_Control?.updateValueAndValidity()
        }

        Estimated_Gross_Premium_Control?.setValue(Math.round(Gross_Premium))
        Estimated_Gross_Premium_Control?.updateValueAndValidity()
      }
    } else if (type == 'Estimated_Gross_Premium') {
    } else if (type == 'commissionPayablePercentage') {
      var b = parseInt(CommisionPayablePer)
      if (b > 100) {
        this.api.toast('warning', 'More than 100 percentage is not allowed.')
        CommissionPayablePercentage?.setValue(0)
        CommissionPayablePercentage?.updateValueAndValidity()
        this.Calculation('commissionPayablePercentage')
        return
      }
    } else if (type == 'TPPD') {
      var a = parseInt(TPPD)
      if (a > 500) {
        this.api.toast('warning', 'Higher TPPD amount is not allowed.')
        TPPD_Control?.setValue(0)
        TPPD_Control?.updateValueAndValidity()
        this.Calculation('TPPD')
        return
      }

      var Total_Amt =
        parseFloat(Basic_OD) +
        (parseInt(this.Basic_TP) - parseInt(TPPD)) +
        parseInt(Other_TP) +
        parseInt(PA_Owner_Premium)
      console.log(Total_Amt)

      var GST_AMT = (Total_Amt * 18) / 100
      var Gross_Premium = Total_Amt + GST_AMT

      Basic_TP_Control?.setValue(
        Math.round(parseInt(this.Basic_TP) - parseInt(TPPD))
      )
      Basic_TP_Control?.updateValueAndValidity()

      Net_Premium_Control?.setValue(Math.round(Total_Amt))
      Net_Premium_Control?.updateValueAndValidity()

      Estimated_Gross_Premium_Control?.setValue(Math.round(Gross_Premium))
      Estimated_Gross_Premium_Control?.updateValueAndValidity()
    } else if (type == 'Basic_OD') {
      if (Product_Id == 'GCV') {
        var Total_Amt =
          parseFloat(Basic_OD) + parseInt(Other_TP) + parseInt(PA_Owner_Premium)
        var Total_TP_Amt = parseInt(Basic_TP)

        var GST_AMT_TP = (Total_TP_Amt * 12) / 100
        var Gross_Premium_TP = Total_TP_Amt + GST_AMT_TP

        var GST_AMT = (Total_Amt * 18) / 100
        var Gross_Premium = Total_Amt + GST_AMT

        var Final_Total_Amt = Total_Amt + Total_TP_Amt
        var Gross_Total_Amt = Gross_Premium_TP + Gross_Premium

        console.log('Total Amt : ' + Total_Amt)
        console.log('Total_TP_Amt : ' + Total_TP_Amt)

        console.log('GST_AMT_TP :' + GST_AMT_TP)
        console.log('Gross_Premium_TP :' + Gross_Premium_TP)

        console.log('GST_AMT : ' + GST_AMT)
        console.log('Gross_Premium : ' + Gross_Premium)

        console.log('Final_Total_Amt : ' + Final_Total_Amt)
        console.log('Gross_Total_Amt : ' + Gross_Total_Amt)

        Net_Premium_Control?.setValue(Math.round(Final_Total_Amt))
        Net_Premium_Control?.updateValueAndValidity()

        Estimated_Gross_Premium_Control?.setValue(Math.round(Gross_Total_Amt))
        Estimated_Gross_Premium_Control?.updateValueAndValidity()
      } else {
        //TW,PCV,PC,Misc D

        var Total_Amt =
          parseFloat(Basic_OD) +
          parseInt(Basic_TP) +
          parseInt(Other_TP) +
          parseInt(PA_Owner_Premium)
        console.log(Total_Amt)

        var GST_AMT = (Total_Amt * 18) / 100
        var Gross_Premium = Total_Amt + GST_AMT

        Net_Premium_Control?.setValue(Math.round(Total_Amt))
        Estimated_Gross_Premium_Control?.setValue(Math.round(Gross_Premium))

        Estimated_Gross_Premium_Control?.updateValueAndValidity()
        Net_Premium_Control?.updateValueAndValidity()
      }
    } else if (type == 'Other_TP') {
      if (Product_Id == 'GCV') {
        var Total_Amt =
          parseFloat(Basic_OD) + parseInt(Other_TP) + parseInt(PA_Owner_Premium)
        var Total_TP_Amt = parseInt(Basic_TP)

        var GST_AMT_TP = (Total_TP_Amt * 12) / 100
        var Gross_Premium_TP = Total_TP_Amt + GST_AMT_TP

        var GST_AMT = (Total_Amt * 18) / 100
        var Gross_Premium = Total_Amt + GST_AMT

        var Final_Total_Amt = Total_Amt + Total_TP_Amt
        var Gross_Total_Amt = Gross_Premium_TP + Gross_Premium

        console.log('Total Amt : ' + Total_Amt)
        console.log('Total_TP_Amt : ' + Total_TP_Amt)

        console.log('GST_AMT_TP :' + GST_AMT_TP)
        console.log('Gross_Premium_TP :' + Gross_Premium_TP)

        console.log('GST_AMT : ' + GST_AMT)
        console.log('Gross_Premium : ' + Gross_Premium)

        console.log('Final_Total_Amt : ' + Final_Total_Amt)
        console.log('Gross_Total_Amt : ' + Gross_Total_Amt)

        Net_Premium_Control?.setValue(Math.round(Final_Total_Amt))
        Net_Premium_Control?.updateValueAndValidity()

        Estimated_Gross_Premium_Control?.setValue(Math.round(Gross_Total_Amt))
        Estimated_Gross_Premium_Control?.updateValueAndValidity()
      } else {
        //TW,PCV,PC,Misc D

        var Total_Amt =
          parseFloat(Basic_OD) +
          parseInt(Basic_TP) +
          parseInt(Other_TP) +
          parseInt(PA_Owner_Premium)
        console.log(Total_Amt)

        var GST_AMT = (Total_Amt * 18) / 100
        var Gross_Premium = Total_Amt + GST_AMT

        Net_Premium_Control?.setValue(Math.round(Total_Amt))
        Estimated_Gross_Premium_Control?.setValue(Math.round(Gross_Premium))

        Estimated_Gross_Premium_Control?.updateValueAndValidity()
        Net_Premium_Control?.updateValueAndValidity()
      }
    } else if (type == 'Net_Premium_NM') {
      var Total_Amt = parseInt(Net_Premium)
      console.log(Total_Amt)

      var GST_AMT = (Total_Amt * 18) / 100
      var Gross_Premium = Total_Amt + GST_AMT

      Estimated_Gross_Premium_Control?.setValue(Math.round(Gross_Premium))
      Estimated_Gross_Premium_Control?.updateValueAndValidity()
    } else if (type == 'Estimated_Gross_Premium_NM') {
      var Total_Amt = parseInt(Estimated_Gross_Premium)
      console.log(Total_Amt)

      var GST_AMT = (Total_Amt * 100) / 118
      var Gross_Premium = Total_Amt + GST_AMT

      Net_Premium_Control?.setValue(Math.round(GST_AMT))
      Net_Premium_Control?.updateValueAndValidity()
    }
  }

  submitFormOne () {
    console.log('Form One Validation:- ', this.form_One)
    this.isSubmitted_One = true
    if (this.form_One.invalid) {
      return
    } else {
      // formData.append('id', this.id)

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
        .HttpPost('v1/bpm/checkBusinessLoginValidation', postFormData1)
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
    console.log('Form I Controls:- ', this.form_I)
    this.isSubmitted_I = true
    if (this.form_I.invalid) {
      return
    } else {
      let postData: { [key: string]: any } = {}
      postData['id'] = this.id

      this.appendFormDataObject(postData, this.form_One)
      this.appendFormDataObject(postData, this.form_I)

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/checkBusinessLoginStepOne', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            // if(this.id == 0){
            //   this.submitForm2();
            // }

            this.stepI = 0
            this.stepII = 1
            this.stepIII = 0
            this.stepIV = 0
            this.stepV = 0
            this.stepVI = 0

            this.stepDone_1 = 1

            this.filterAr['od_days'] = result['data']['data']['od_days']
            this.filterAr['tp_days'] = result['data']['data']['tp_days']

            this.filterAr['rsd_od'] = result['data']['data']['rsd_od']
            this.filterAr['red_od'] = result['data']['data']['red_od']

            this.filterAr['rsd_tp'] = result['data']['data']['rsd_tp']
            this.filterAr['red_tp'] = result['data']['data']['red_tp']

            this.filterAr['is_od_tp'] = result['data']['data']['is_od_tp']

            //
            this.TP_Premium = result['data']['data']['tp_details']['tp_premium']
            this.Per_Passenger_Cost =
              result['data']['data']['tp_details']['per_passenger_cost']

            var Basic_OD_Control = this.form_IV.get('od')
            var Basic_TP_Control = this.form_IV.get('tp')

            if (result['data']['data']['tp_details']) {
              this.Basic_TP = result['data']['data']['tp_details']['tp']
              Basic_TP_Control?.setValue(this.Basic_TP)
            } else {
              this.Basic_TP = parseFloat(this.filterAr['forms']['form_4']['tp'])
              Basic_TP_Control?.setValue(this.Basic_TP)
            }
            //Basic_TP_Control?.enable();

            //alert(this.StepData['Basic_TP']+'|'+this.Basic_TP);

            if (this.form_I.value['policy_type'] == 'CP') {
              Basic_OD_Control?.enable()
            } else if (this.form_I.value['policy_type'] == 'TP') {
              Basic_OD_Control?.setValue(0)
              Basic_OD_Control?.disable()
            } else if (this.form_I.value['policy_type'] == 'OD') {
              Basic_TP_Control?.disable()
            }

            Basic_OD_Control?.updateValueAndValidity()
            Basic_TP_Control?.updateValueAndValidity()

            if (this.Basic_TP != this.filterAr['forms']['form_4']['tp']) {
              this.tpMismatch = 'TP Premium Mismatch'
            }
            //

            // if (result['data']['data']['rto']['state_id'] > 0) {
            //   this.form_II
            //     .get('state_id')
            //     ?.setValue(result['data']['data']['rto']['state_id'])
            //   this.getRTO(result['data']['data']['rto']['state_id'])
            //   this.form_II
            //     .get('rto_id')
            //     ?.setValue(result['data']['data']['rto']['rto_id'])
            // }
            console.log('Filter Array', this.filterAr)
            this.form_II.get('rsd_od')?.setValue(this.filterAr['rsd_od'])
            this.form_II.get('red_od')?.setValue(this.filterAr['red_od'])

            this.form_II.get('rsd_tp')?.setValue(this.filterAr['rsd_tp'])
            this.form_II.get('red_tp')?.setValue(this.filterAr['red_tp'])

            this.form_II.get('state_id')?.updateValueAndValidity()
            this.form_II.get('rto_id')?.updateValueAndValidity()

            this.form_II.get('rsd_od')?.updateValueAndValidity()
            this.form_II.get('red_od')?.updateValueAndValidity()

            this.form_II.get('rsd_tp')?.updateValueAndValidity()
            this.form_II.get('red_tp')?.updateValueAndValidity()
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

  submitForm2 () {
    console.log('Form 2 data', this.form_II)
    this.isSubmitted_II = true
    // if (this.form_II.invalid) {
    //   console.log('Form 2 Error')
    //   return
    // } else {

    let postData: { [key: string]: any } = {}
    postData['id'] = this.id

    this.form_II.get('insured_type')?.setValue('Individual')

    this.appendFormDataObject(postData, this.form_I)
    this.appendFormDataObject(postData, this.form_II)

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/checkBusinessLoginStepTwo', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          if (this.fileType != 'New') {
            this.stepI = 0
            this.stepII = 0
            this.stepIII = 1
            this.stepIV = 0
            this.stepV = 0
            this.stepVI = 0
          } else {
            this.stepI = 0
            this.stepII = 0
            this.stepIII = 0
            this.stepIV = 1
            this.stepV = 0
            this.stepVI = 0
          }

          this.stepDone_2 = 1

          this.form_IV.get('pa_cover')?.setValue(result['data']['pa_cover'])
          this.form_IV.get('pa_cover')?.updateValueAndValidity()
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
    // }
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

      this.Calculation('Net_Premium_Auto')
    }
  }

  submitForm4 () {
    this.isSubmitted_IV = true
    console.log('FOrm Error 4', this.form_IV)
    if (this.form_IV.invalid) {
      return
    } else {
      const formData = new FormData()

      var form_1 = this.form_I.value
      var form_2 = this.form_II.value
      var form_3 = this.form_III.value

      formData.append('id', this.id)

      formData.append('file_type', this.form_One.value['file_type'])
      formData.append('insurer_renewal', form_1['insurer_renewal'])

      formData.append('policy_status', '') //form_2['policy_status']
      formData.append('policy_no', this.form_One.value['policy_no'])

      formData.append('pyp_status', form_3['pyp_status'])

      let postData: { [key: string]: any } = {}
      postData['id'] = this.id

      this.appendFormDataObject(postData, this.form_I)
      this.appendFormDataObject(postData, this.form_II)
      this.appendFormDataObject(postData, this.form_III)
      this.appendFormDataObject(postData, this.form_IV)

      if (
        this.form_One.value['file_type'] == 'New' ||
        this.form_One.value['file_type'] == 'Used'
      ) {
        postData['ncb'] = 0
      }

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/checkBusinessLoginStepFour', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.stepI = 0
            this.stepII = 0
            this.stepIII = 0
            this.stepIV = 0
            this.stepV = 1
            this.stepVI = 0
            this.stepDone_4 = 1

            if (this.id == 0) {
              this.filterAr['documents'] = result['data']['data']['documents']

              for (var i = 0; i < this.filterAr['documents'].length; i++) {
                if (this.filterAr['documents'][i]['required'] == true) {
                  this.form_V
                    .get(this.filterAr['documents'][i]['id'])
                    ?.setValidators([Validators.required])
                } else {
                  this.form_V
                    .get(this.filterAr['documents'][i]['id'])
                    ?.setValidators(null)
                }

                this.form_V
                  .get(this.filterAr['documents'][i]['id'])
                  ?.updateValueAndValidity()
              }
            }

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

  checkPolicyNumberFormat () {
    let policy_no = this.form_One.get('policy_no')?.value
    let ins_id = this.form_II.get('ins_id')?.value
    let policyNoFormat = this.api.checkPolicyNumberFormat(policy_no, ins_id)
    console.log('policyNoFormat', policyNoFormat, policy_no, ins_id)

    if (policyNoFormat == false) {
      this.api.toast(
        'warning',
        'Policy Number format is invalid for selected Insurer.'
      )
      return
    } else {
      this.FinalSubmission()
    }
  }

  FinalSubmission () {
    this.isSubmitted_IV = true
    console.log('FOrm Error 4', this.form_IV)
    if (this.form_IV.invalid) {
      return
    } else {
      const formData = new FormData()

      var form_1 = this.form_I.value
      var form_2 = this.form_II.value
      var form_3 = this.form_III.value

      formData.append('id', this.id)

      formData.append('file_type', this.form_One.value['file_type'])
      formData.append('insurer_renewal', form_1['insurer_renewal'])

      formData.append('policy_status', '') //form_2['policy_status']
      formData.append('policy_no', this.form_One.value['policy_no'])

      formData.append('pyp_status', form_3['pyp_status'])

      let postData: { [key: string]: any } = {}
      postData['id'] = this.id

      this.appendFormDataObject(postData, this.form_One)
      this.appendFormDataObject(postData, this.form_I)
      this.appendFormDataObject(postData, this.form_II)
      this.appendFormDataObject(postData, this.form_III)
      this.appendFormDataObject(postData, this.form_IV)

      postData['RC_Copy_Front'] = this.RC_Copy_Front
      postData['RC_Copy_Back'] = this.RC_Copy_Back
      postData['Previous_Policy_Copy'] = this.Previous_Policy_Copy
      postData['Cheque_Payment_Recipt'] = this.Cheque_Payment_Recipt
      postData['Policy_PDF'] = this.Policy_PDF
      postData['Invoice'] = this.Invoice
      postData['Other'] = this.Other

      if (
        this.form_One.value['file_type'] == 'New' ||
        this.form_One.value['file_type'] == 'Used'
      ) {
        postData['ncb'] = 0
      }

      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('v1/bpm/addBusinessLogin', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['message'])

              this.router.navigate([
                '/business-login/qc-report/' + this.activeLob
              ])

              this.id = result['data']['data']['id']

              this.srData = result['data']['data']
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
        this.api.HttpPost('v1/bpm/editBusinessLogin', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['message'])

              this.router.navigate([
                '/business-login/qc-report/' + this.activeLob
              ])

              this.id = result['data']['businessLogin']['id']

              this.srData = result['data']['businessLogin']
              this.form_VI
                .get('remark')
                ?.setValue(result['data']['businessLogin']['remark'])
              console.log('srData', this.srData)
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
  submitForm5 () {
    console.log('Form 5 Submission:- ', this.form_V)
    this.isSubmitted_V = true
    if (this.form_V.invalid) {
      return
    } else {
      let postData: { [key: string]: any } = {}
      postData['id'] = this.id

      this.appendFormDataObject(postData, this.form_One)
      this.appendFormDataObject(postData, this.form_I)
      this.appendFormDataObject(postData, this.form_II)
      this.appendFormDataObject(postData, this.form_III)
      this.appendFormDataObject(postData, this.form_IV)
      this.appendFormDataObject(postData, this.form_V)

      postData['RC_Copy_Front'] = this.RC_Copy_Front
      postData['RC_Copy_Back'] = this.RC_Copy_Back
      postData['Previous_Policy_Copy'] = this.Previous_Policy_Copy
      postData['Cheque_Payment_Recipt'] = this.Cheque_Payment_Recipt
      postData['Policy_PDF'] = this.Policy_PDF
      postData['Invoice'] = this.Invoice
      postData['Other'] = this.Other

      Object.keys(this.form_IV.controls).forEach(key => {
        const control = this.form_IV.get(key)
        if (control) {
          if (key === 'od' || key === 'tppd' || key === 'other_tp') {
            const value = String(control.value) || ''
            console.log('value.includes', value)
            if (value.includes(',') == true) {
              postData[key] = value?.replace(',', '')
            }
          } else {
            postData[key] = control.value
          }
        }
      })

      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('v1/bpm/addBusinessLogin', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.stepI = 0
              this.stepII = 0
              this.stepIII = 0
              this.stepIV = 0
              this.stepV = 0
              this.stepVI = 1
              this.stepDone_5 = 1

              this.id = result['data']['data']['id']

              this.srData = result['data']['data']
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
        this.api.HttpPost('v1/bpm/editBusinessLogin', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              console.log('Edit SRData:- ', result)
              this.stepI = 0
              this.stepII = 0
              this.stepIII = 0
              this.stepIV = 0
              this.stepV = 0
              this.stepVI = 1
              this.stepDone_5 = 1

              this.id = result['data']['businessLogin']['id']

              this.srData = result['data']['businessLogin']
              this.form_VI
                .get('remark')
                ?.setValue(result['data']['businessLogin']['remark'])
              console.log('srData', this.srData)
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

  // UploadDocs (event: any, Type: any) {
  //   this.selectedFiles = event.target.files[0]
  //   if (event.target.files && event.target.files[0]) {
  //     console.log(this.selectedFiles)
  //     console.log(this.selectedFiles.name)
  //     var str = this.selectedFiles.name
  //     var ar = str.split('.')
  //     console.log(ar)
  //     var ext
  //     for (var i = 0; i < ar.length; i++) ext = ar[i].toLowerCase()
  //     console.log(ext)

  //     if (ext == 'png' || ext == 'jpeg' || ext == 'jpg' || ext == 'pdf') {
  //       console.log('Extenstion is vaild !')
  //       var file_size = event.target.files[0]['size']
  //       const Total_Size = Math.round(file_size / 1024)

  //       console.log(Total_Size + ' kb')

  //       if (Total_Size >= 1024 * 3) {
  //         // allow only 2 mb

  //         this.api.toast('error', 'File size is greater than 3 mb')

  //         if (Type == 'RC_Copy_Front') {
  //           this.form_V.get('RC_Copy_Front')?.setValue('')
  //         }
  //         if (Type == 'RC_Copy_Back') {
  //           this.form_V.get('RC_Copy_Back')?.setValue('')
  //         }
  //         if (Type == 'Previous_Policy_Copy') {
  //           this.form_V.get('Previous_Policy_Copy')?.setValue('')
  //         }
  //         if (Type == 'Cheque_Payment_Recipt') {
  //           this.form_V.get('Cheque_Payment_Recipt')?.setValue('')
  //         }
  //         if (Type == 'Policy_PDF') {
  //           this.form_V.get('Policy_PDF')?.setValue('')
  //         }
  //         if (Type == 'Invoice') {
  //           this.form_V.get('Invoice')?.setValue('')
  //         }
  //         if (Type == 'Other') {
  //           this.form_V.get('Other')?.setValue('')
  //         }
  //       } else {
  //         if (Type == 'RC_Copy_Front') {
  //           this.RC_Copy_Front = this.selectedFiles
  //         }
  //         if (Type == 'RC_Copy_Back') {
  //           this.RC_Copy_Back = this.selectedFiles
  //         }
  //         if (Type == 'Previous_Policy_Copy') {
  //           this.Previous_Policy_Copy = this.selectedFiles
  //         }
  //         if (Type == 'Cheque_Payment_Recipt') {
  //           this.Cheque_Payment_Recipt = this.selectedFiles
  //         }
  //         if (Type == 'Policy_PDF') {
  //           this.Policy_PDF = this.selectedFiles
  //         }
  //         if (Type == 'Invoice') {
  //           this.Invoice = this.selectedFiles
  //         }
  //         if (Type == 'Other') {
  //           this.Other = this.selectedFiles
  //         }
  //       }
  //     } else {
  //       console.log('Extenstion is not vaild !')

  //       //this.api.Toast('Error','Please choose vaild file ! Example :- PNG,JPEG,JPG,PDF');
  //       this.api.toast(
  //         'error',
  //         'Please choose vaild file ! Example :- PNG,JPEG,JPG,PDF'
  //       )

  //       if (Type == 'RC_Copy_Front') {
  //         this.form_V.get('RC_Copy_Front')?.setValue('')
  //       }
  //       if (Type == 'RC_Copy_Back') {
  //         this.form_V.get('RC_Copy_Back')?.setValue('')
  //       }
  //       if (Type == 'Previous_Policy_Copy') {
  //         this.form_V.get('Previous_Policy_Copy')?.setValue('')
  //       }
  //       if (Type == 'Cheque_Payment_Recipt') {
  //         this.form_V.get('Cheque_Payment_Recipt')?.setValue('')
  //       }
  //       if (Type == 'Policy_PDF') {
  //         this.form_V.get('Policy_PDF')?.setValue('')
  //       }
  //       if (Type == 'Invoice') {
  //         this.form_V.get('Invoice')?.setValue('')
  //       }
  //       if (Type == 'Other') {
  //         this.form_V.get('Other')?.setValue('')
  //       }
  //     }
  //   }
  // }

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
    const control = this.form_IV.get(Type)
    if (control) control.setValue('')
  }

  submitForm6 () {
    this.isSubmitted_VI = true
    if (this.form_VI.invalid) {
      return
    } else {
      const formData = new FormData()

      formData.append('id', this.id)
      formData.append('remark', this.form_VI.get('remark')?.value)

      let postData = {
        id: this.id,
        remark: this.form_VI.get('remark')?.value
      }

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/addBusinessLoginSubmit', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.api.toast('success', result['message'])

            this.router.navigate([
              '/business-login/qc-report/' + this.activeLob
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
