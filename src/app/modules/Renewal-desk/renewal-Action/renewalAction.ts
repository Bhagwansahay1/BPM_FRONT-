import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'
import { Location } from '@angular/common'
import { Router, ActivatedRoute } from '@angular/router'
import * as CryptoJS from 'crypto-js'
import moment from 'moment'
import { trigger, transition, style, animate } from '@angular/animations'

interface ExtractedData {
  vehicleTypes: string[]
  fuelTypes: string[]
  insurers: string[]
  payoutModes: string[]
  cpValues: any[]
}
@Component({
  selector: 'renewal-action',
  templateUrl: './renewalAction.html',
  styleUrls: ['./renewalAction.css'],
  animations: [
    trigger('slideInPage', [
      transition(':enter', [
        style({ transform: 'translateX(-24px)', opacity: 0 }),
        animate(
          '500ms ease-out',
          style({ transform: 'translateX(0)', opacity: 1 })
        )
      ])
    ])
  ]
})
export class RenewalActionComponent implements OnInit {
  form_I: FormGroup
  isSubmitted_I = false

  remarkData: any

  row: any
  filterArr: any = []

  id: any = 0
  type: any = ''
  selectedFiles!: File
  searchTxt: string = ''
  policyDoc!: any
  paymentConfirmationDoc!: any
  endorsement_letter!: any
  quoteDoc!: any
  payoutModes!: any
  today!: any
  fieldArr: any = []
  ruleDetails: any
  payload: any
  item: any
  companyPremiumArr: { company: string | null; premium: string | null }[] = []
  postFormData: { [key: string]: any } = {}
  fileData: { [key: string]: any } = {}
  updateOtherDocsData: { [key: string]: any } = {}
  docFields: any[] = []
  otherDocPayload: any[] = []
  updateOtherDocs: any[] = []
  documentsData: any[] = []
  otherDocDataLength: number = 0
  brokerName: any
  url_type: any
  user_type: any
  endorsementFields: any[] = []
  leadStatus: string = ''
  endorsementTypeName: string = ''
  remarkList: any = []
  visibleFields: any
  remarkField: any
  insurerLoadError: string = ''
  insurersData: any[] = []
  companyDetail: any
  renewalStatusData: any = []
  settlementTypeData: any = []
  expandedSections: { [key: string]: boolean } = {}
  minDateTimeLocal = ''
  timePickerFormat: 12 | 24 = 12
  settledInData: any = []
  groupedFields: any
  loadingInsurers: any = []
  kycDocuments: any = []
  claimDocuments: any = []
  timePickerRefs: { [key: string]: any } = {}
  encryptedDoc: any = []
  timeOptions: { value: string; label: string }[] = []
  minDate = new Date().toISOString().split('T')[0]

  // Custom time picker state and helpers
  hourList: string[] = Array.from({ length: 12 }, (_, i) =>
    (i + 1).toString().padStart(2, '0')
  )
  minuteList: string[] = Array.from({ length: 60 }, (_, i) =>
    i.toString().padStart(2, '0')
  )
  meridiemList: ('AM' | 'PM')[] = ['AM', 'PM']

  timePanelOpen = false
  selectedHour = '12'
  selectedMinute = '00'
  selectedMeridiem: 'AM' | 'PM' = 'AM'

  constructor (
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder,
    public activatedRoute: ActivatedRoute,
    public router: Router,
    private location: Location
  ) {
    this.id = this.activatedRoute.snapshot.paramMap.get('id')
    this.type = this.activatedRoute.snapshot.paramMap.get('type')

    if (this.type == 'add') {
    }

    this.form_I = this.formBuilder.group({
      status: ['', Validators.required],
      remark: ['', Validators.required],
      companies: this.formBuilder.array([])
    })
  }

  ngOnInit () {
    this.user_type = this.api.GetUserData('Type')
    if (this.user_type == 1 || this.user_type == 3) {
      this.url_type = '/employee'
    } else {
      this.url_type = '/cp'
    }

    this.getLeadDetails()
    this.getFilter()
    this.getInsurers()
    const now = new Date()
    this.minDateTimeLocal = now.toISOString().slice(0, 16)
    this.today = now.toISOString().split('T')[0]

    if (!this.form_I.get('follow_up_date')) {
      this.form_I.addControl('follow_up_date', this.formBuilder.control(null))
    }
    if (!this.form_I.get('follow_up_time')) {
      this.form_I.addControl('follow_up_time', this.formBuilder.control(null))
    }

    this.generateTimeOptions()

    // Toggle validators based on status
    this.form_I.get('status')?.valueChanges.subscribe(status => {
      this.updateFollowUpValidators(status)
    })

    // Initialize validators for current status
    this.updateFollowUpValidators(this.form_I.get('status')?.value)
  }

  get formControls () {
    return this.form_I.controls
  }

  goBack (): void {
    this.location.back()
  }

  private generateTimeOptions () {
    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`)

    const toLabel = (h24: number, m: number) => {
      const suffix = h24 >= 12 ? 'PM' : 'AM'
      const h12 = h24 % 12 === 0 ? 12 : h24 % 12
      return `${h12}:${pad(m)} ${suffix}`
    }

    const options: { value: string; label: string }[] = []
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m++) {
        const value = `${pad(h)}:${pad(m)}`
        const label = toLabel(h, m)
        options.push({ value, label })
      }
    }
    this.timeOptions = options
  }

  selectHour (h: string) {
    this.selectedHour = h
    this.updateTimeControl()
  }
  selectMinute (m: string) {
    this.selectedMinute = m
    this.updateTimeControl()
  }
  selectMeridiem (mer: 'AM' | 'PM') {
    this.selectedMeridiem = mer
    this.updateTimeControl()
  }

  updateTimeControl () {
    const ctrl = this.form_I?.get('follow_up_time')
    if (!ctrl) return
    const v = this.to24h(
      this.selectedHour,
      this.selectedMinute,
      this.selectedMeridiem
    )
    ctrl.setValue(v)
  }

  openTimePanel () {
    this.timePanelOpen = true
  }
  closeTimePanel () {
    this.timePanelOpen = false
  }
  toggleTimePanel () {
    this.timePanelOpen = !this.timePanelOpen
  }

  getFilter () {
    let postData = {}
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', postData).then(
      (result: any) => {
        console.log(result, 'getFilters')
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.filterArr = result['data']
          this.renewalStatusData = Object.keys(
            this.filterArr['RenewalStatus'] || {}
          ).map(key => ({
            key: key,
            value: this.filterArr['RenewalStatus'][key]
          }))
          console.log(this.renewalStatusData, 'renewalStatusData')
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
      }
    )
  }

  onDateOrTimeChange () {
    const date = this.form_I.get('follow_up_date')?.value
    const time = this.form_I.get('follow_up_time')?.value
    const dtCtrl = this.form_I.get('follow_up_dt')

    if (!dtCtrl) return

    if (date && time) {
      // Compose local datetime in HTML5 datetime-local format
      const combined = `${date}T${time}`
      dtCtrl.setValue(combined, { emitEvent: false }) // keep hidden but ready for submit
    } else {
      dtCtrl.setValue(null, { emitEvent: false })
    }
  }

  getSelectedTimeLabel (): string | null {
    const val = this.form_I?.get('follow_up_time')?.value as string | undefined
    if (!val) return null
    const m = val.match(/^(\d{2}):(\d{2})$/)
    if (!m) return val || null
    this.from24hTo12h(val) // sync UI state when reading label
    return `${Number.parseInt(this.selectedHour, 10)}:${this.selectedMinute} ${
      this.selectedMeridiem
    }`
  }

  private pad (n: number) {
    return n < 10 ? `0${n}` : `${n}`
  }

  private to24h (hour12: string, minute: string, mer: 'AM' | 'PM'): string {
    let h = Number.parseInt(hour12, 10) % 12
    if (mer === 'PM') h += 12
    const hh = this.pad(h)
    return `${hh}:${minute}`
  }

  private from24hTo12h (time24?: string) {
    if (!time24) return
    const m = time24.match(/^(\d{2}):(\d{2})$/)
    if (!m) return
    const hh = Number.parseInt(m[1], 10)
    const mm = m[2]
    const mer: 'AM' | 'PM' = hh >= 12 ? 'PM' : 'AM'
    const h12 = hh % 12 || 12
    this.selectedHour = this.pad(h12)
    this.selectedMinute = mm
    this.selectedMeridiem = mer
  }

  getTimePickerRef (keyName: string): any {
    return this.timePickerRefs[keyName] || null
  }

  setTimePickerRef (keyName: string, ref: any): void {
    this.timePickerRefs[keyName] = ref
  }

  getCurrentTime12Hour (): string {
    const now = new Date()
    const hours = now.getHours()
    const minutes = now.getMinutes()
    const ampm = hours >= 12 ? 'PM' : 'AM'
    const displayHours = hours % 12 || 12

    return `${displayHours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')} ${ampm}`
  }

  createForm () {
    this.form_I = this.formBuilder.group({
      status: ['', Validators.required],
      remark: ['', Validators.required]
    })
    console.log(this.form_I, 'form_I')
    console.log(this.fieldArr, 'fieldArr')
    this.fieldArr.forEach((field: any) => {
      const validators = []
      if (field.isMandatory) {
        validators.push(Validators.required)
      }
      if (field.min) {
        validators.push(Validators.minLength(Number(field.min)))
      }
      if (field.max) {
        validators.push(Validators.maxLength(Number(field.max)))
      }
      if (field.regex) {
        validators.push(Validators.pattern(field.regex))
      }

      this.form_I.addControl(
        field.keyName,
        this.formBuilder.control('', validators)
      )
    })

    if (!this.form_I.contains('company')) {
      this.form_I.addControl(
        'company',
        this.formBuilder.control('', Validators.required)
      )
    }

    console.log(this.fieldArr, 'fields arr')

    // this.visibleFields = this.fieldArr.filter(
    //   (f: any) => f.keyName !== 'follow_up_date' && f.keyName !== 'follow_up_time'
    // );

    // // inject one new UI field
    // this.visibleFields.push({
    //   keyName: 'follow_up_dt',
    //   label: 'Follow-up Date & Time',
    //   inputType: 'datetime-local',
    //   isMandatory: true,
    //   subDivision: 'FOLLOW_UP'
    // });

    this.visibleFields = this.fieldArr

    console.log(this.fieldArr, 'fieldArr')
    console.log(this.visibleFields, 'visibleFields')

    console.log('this.formControls:- ', this.formControls)
  }

  toDateTimeLocal (d: Date): string {
    // returns "YYYY-MM-DDTHH:mm" in local time
    const pad = (n: number) => n.toString().padStart(2, '0')
    const yyyy = d.getFullYear()
    const mm = pad(d.getMonth() + 1)
    const dd = pad(d.getDate())
    const hh = pad(d.getHours())
    const mi = pad(d.getMinutes())
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}`
  }
  combineToDateTimeLocal (dateStr?: string, timeStr?: string): string | null {
    if (!dateStr || !timeStr) return null
    return `${dateStr}T${timeStr.slice(0, 5)}`
  }

  addDocField (): void {
    if (this.type == 'edit') {
      this.otherDocDataLength += 1
    }
    const newDocField = {
      id:
        this.type == 'edit'
          ? this.otherDocDataLength
          : this.docFields.length + 1, // Incremental ID
      current_uri: '/epc/leads',
      label: 'Other Docs',
      inputType: 'input',
      type: 'file',
      keyName: 'other_doc',
      excludedCharacters: [],
      isMandatory: false
    }
    this.docFields.push(newDocField)
  }

  removeDocField (): void {
    if (this.docFields.length > 0) {
      if (this.type == 'edit') {
        this.otherDocDataLength -= 1
      }
      this.docFields.pop()
    }
  }

  private reorderFields (status: string): void {
    if (!this.fieldArr || !this.fieldArr.length) return

    // filter out ALL remark fields
    const remarks = this.fieldArr.filter(
      (f: any) => f.keyName?.toLowerCase() === 'remark'
    )

    // remove them from main array
    this.fieldArr = this.fieldArr.filter(
      (f: any) => f.keyName?.toLowerCase() !== 'remark'
    )

    if (remarks.length) {
      // always enforce textarea
      const updatedRemarks = remarks.map((r: any) => ({
        ...r,
        inputType: 'textarea'
      }))

      // push them to the end
      this.fieldArr.push(...updatedRemarks)

      console.log('✅ Remark moved to last:', updatedRemarks)
    }
  }

  toggleSection (sectionKey: string) {
    this.expandedSections[sectionKey] = !this.expandedSections[sectionKey]
  }

  sanitizeInput (event: Event, name: string, regex: string): void {
    const inputElement = event.target as HTMLInputElement

    let actualRegex: RegExp

    if (typeof regex === 'string') {
      const match = regex.match(/\/(.+)\/([a-z]*)/) // Extract pattern and flags
      if (match) {
        actualRegex = new RegExp(match[1], match[2]) // Create new RegExp object
      } else {
        console.error('Invalid regex format:', regex)
        return // Exit function if regex is invalid
      }
    } else {
      actualRegex = regex // If already a RegExp, use it directly
    }
  }

  formatFieldName (key: string): string {
    return key
      .replace(/_/g, ' ') // Replace underscores with spaces
      .replace(/\b\w/g, c => c.toUpperCase()) // Capitalize first letter of each word
  }

  async getLeadDetails () {
    this.api.IsLoading()

    try {
      // 1. Get lead data
      const leadResult: any = await this.api.HttpPost(
        `v1/bpm/renewal/getLead`,
        { id: this.id },
        'renewal/action'
      )
      this.api.HideLoading()

      if (leadResult['status'] !== 'success') {
        this.api.toast('warning', leadResult['message'])
        return
      }

      const data = leadResult['data']['data']
      const mmvData = { ...data }
      const leadValues = { ...data?.srData, ...mmvData }
      const documents = data.documents || {}
      this.companyDetail = data.company
      try {
        this.remarkList = data?.remarks ? JSON.parse(data.remarks) : []
        this.remarkList.reverse()
      } catch (e) {
        console.error('Invalid remark JSON:', data?.remark, e)
      }
      this.leadStatus = data.status || ''

      // 2. Define field groups
      const companyFields = ['company', 'premium']
      const customerFields = [
        'customer_name',
        'customer_mobile_no',
        'customer_email'
      ]

      const policyFields = [
        'policy_number',
        'expiry_date',
        'renewal_created_dt',
        'renewal_updated_dt',
        'dealer_name',
        'status',
        'updated_by'
      ]

      const vehicleFields = [
        'make_name',
        'model_name',
        'variant_name',
        'vehicle_type',
        'reg_no',
        'product'
      ]

      // 3. Create groupedFields
      this.groupedFields = {
        'Customer Details': [],
        'Policy Details': [],
        'Vehicle Details': [],
        'Company Details': [],
        Other: []
      }

      const excludedKeys = [
        'id',
        'sr_master_id',
        'variant',
        'model',
        'make',
        'insurer_id',
        'cp_id',
        'agent_id',
        'broker_id',
        'ins_id',
        'rm_id',
        'rto_id',
        'user_id',
        'sr_no',
        'state_id',
        'status',
        'source',
        'pyp_status',
        'pyp_ins_id',
        'action_user_id'
      ]

      Object.entries(leadValues).forEach(([key, value]) => {
        if (excludedKeys.includes(key)) return

        // Skip invalid values
        if (
          value === null ||
          value === undefined ||
          value === '' ||
          value === 0 ||
          typeof value === 'object'
        )
          return

        if (
          typeof value === 'string' &&
          /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)
        ) {
          const m = moment(value)
          if (m.isValid()) {
            value = m.format('DD-MMM-YYYY') // e.g., 11-Oct-2025
          }
        }

        const fieldObj = {
          key,
          label: this.api.toTitleCase(key.replace(/_/g, ' ')),
          value
        }

        if (customerFields.includes(key)) {
          this.groupedFields['Customer Details'].push(fieldObj)
        } else if (policyFields.includes(key)) {
          this.groupedFields['Policy Details'].push(fieldObj)
        } else if (vehicleFields.includes(key)) {
          this.groupedFields['Vehicle Details'].push(fieldObj)
        } else {
          if (key !== 'remarks') this.groupedFields['Other'].push(fieldObj)
        }
      })
      if (Array.isArray(this.companyDetail) && this.companyDetail.length > 0) {
        this.companyDetail.forEach((comp: any, index: number) => {
          const companyName = comp?.company ?? comp?.name ?? 'Unknown'
          const premium = comp?.premium ?? comp?.amount ?? ''
          this.groupedFields['Company Details'].push({
            key: `company_${index + 1}`,
            label: `${index + 1}. ${companyName}`,
            value: premium
          })
        })
      }

      this.groupedFields = Object.fromEntries(
        Object.entries(this.groupedFields).filter(
          ([section, arr]) =>
            section === 'Other' || (Array.isArray(arr) && arr.length > 0)
        )
      )
      console.log('Grouped Fields:', this.groupedFields)

      // 4. Handle documents
      this.claimDocuments = []
      this.kycDocuments = []
      this.documentsData = []

      const documentEntries = Object.entries(documents || {})
      console.log(documentEntries, 'entries')

      documentEntries.forEach(([key, value]) => {
        if (!value || (Array.isArray(value) && value.length === 0)) return

        const fieldMeta = this.fieldArr.find(
          (field: any) => field.keyName === key
        )
        const label = fieldMeta?.label || this.api.toTitleCase(key)
        const subDivision = fieldMeta?.subDivision || 'Claim Documents'

        const pushToGroup = (
          targetArr: any[],
          docLabel: string,
          docValue: string
        ) => {
          targetArr.push({ key: docLabel, value: docValue })
        }

        if (key === 'other_doc' && Array.isArray(value)) {
          value.forEach((docValue: string, index: number) => {
            const docLabel = `Other Document ${index + 1}`
            pushToGroup(this.claimDocuments, docLabel, docValue)
          })
        } else if (Array.isArray(value)) {
          value.forEach((docValue: string, index: number) => {
            const docLabel = `${label} ${index + 1}`
            if (subDivision === 'KYC Documents') {
              pushToGroup(this.kycDocuments, docLabel, docValue)
            } else {
              pushToGroup(this.claimDocuments, docLabel, docValue)
            }
          })
        } else {
          if (subDivision === 'KYC Documents') {
            pushToGroup(this.kycDocuments, label, value as string)
          } else {
            pushToGroup(this.claimDocuments, label, value as string)
          }
        }
      })

      // 5. Refresh form fields if required
      this.getFormFields('')
    } catch (err) {
      this.api.HideLoading()
      console.error('Error in getLeadDetails:', err)
    }
  }

  getGroupKeys (obj: any): string[] {
    return Object.keys(obj)
  }

  // async getFields (status: any): Promise<void> {
  //   return new Promise(resolve => {
  //     let postData = {}
  //     this.api.IsLoading()
  //     this.api.HttpPost('v1/bpm/claim/fields', postData, 'claim/add').then(
  //       (result: any) => {
  //         this.api.HideLoading()
  //         if (result['status'] == 'success') {
  //           this.fieldArr = result['data']['data']
  //           resolve()
  //         } else {
  //           this.api.toast('warning', result['message'])
  //           resolve()
  //         }
  //       },
  //       err => {
  //         this.api.HideLoading()
  //         this.api.toast('error', err.error.errors[0].displayMessage)
  //         resolve()
  //       }
  //     )
  //   })
  // }
  async getFormFields (status: any): Promise<void> {
    return new Promise(resolve => {
      let postData = {}
      this.api.IsLoading()
      this.api
        .HttpPost('v1/bpm/renewal/fields', postData, 'renewal/action')
        .then(
          (result: any) => {
            this.api.HideLoading()
            if (result['status'] === 'success') {
              const fields = result['data']['data']
              console.log(status, 'Selected Status')

              // 1. Build base fields (excluding company/premium)
              let filteredFields = fields.filter((x: any) => {
                const isDefault = !x.subDivision || x.subDivision.trim() === ''
                const isMatched = status && x.subDivision === status
                return (
                  (isDefault || isMatched) &&
                  x.keyName !== 'company' &&
                  x.keyName !== 'premium'
                )
              })

              // 2. Handle inputType
              this.fieldArr = filteredFields.map((x: any) => {
                if (x.type === 'file') {
                  return { ...x, inputType: 'file' }
                }
                return x
              })

              // 3. Replace follow_up_date + follow_up_time with follow_up_dt (only for FOLLOW_UP subdivision)
              // if (status === 'FOLLOW_UP') {
              //   // remove old fields
              //   this.fieldArr = this.fieldArr.filter(
              //     (f: any) =>
              //       f.keyName !== 'follow_up_date' &&
              //       f.keyName !== 'follow_up_time'
              //   )

              //   // push our combined field
              //   this.fieldArr.push({
              //     keyName: 'follow_up_dt',
              //     label: 'Follow-up Date & Time',
              //     inputType: 'datetime-local',
              //     isMandatory: true,
              //     subDivision: 'FOLLOW_UP'
              //   })
              // }

              // 4. Company & Premium fields
              const companyFields = fields.filter((x: any) => {
                const isDefault = !x.subDivision || x.subDivision.trim() === ''
                const isMatched = status && x.subDivision === status
                return (
                  (isDefault || isMatched) &&
                  (x.keyName === 'company' || x.keyName === 'premium')
                )
              })

              this.companyPremiumArr = []
              if (companyFields.length) {
                this.companyPremiumArr.push({ company: null, premium: null })
              }

              // 5. Reorder & Create form
              this.reorderFields(status)
              this.createForm()

              // set status value inside form
              this.form_I.get('status')?.setValue(status)

              resolve()
            } else {
              this.api.toast('warning', result['message'])
              resolve()
            }
          },
          err => {
            this.api.HideLoading()
            this.api.toast('error', err.error.errors[0].displayMessage)
            resolve()
          }
        )
    })
  }

  // Add a new pair
  addCompanyPremium () {
    this.companyPremiumArr.push({ company: null, premium: null })
  }

  // Remove a pair
  removeCompanyPremium (index: number) {
    this.companyPremiumArr.splice(index, 1)
  }

  private updateFollowUpValidators (status: string) {
    const dateCtrl = this.form_I.get('follow_up_date')
    const timeCtrl = this.form_I.get('follow_up_time')
    const dtCtrl = this.form_I.get('follow_up_dt')

    if (!dateCtrl || !timeCtrl || !dtCtrl) return

    if (status === 'FOLLOW_UP') {
      // Date & Time required, combined follow_up_dt computed
      dateCtrl.addValidators([Validators.required])
      timeCtrl.addValidators([Validators.required])
      dateCtrl.updateValueAndValidity({ emitEvent: false })
      timeCtrl.updateValueAndValidity({ emitEvent: false })

      // Make the combined field not required when split is active
      dtCtrl.clearValidators()
      dtCtrl.updateValueAndValidity({ emitEvent: false })

      // Recompute combined datetime if possible
      this.onDateOrTimeChange()
    } else {
      // Default path: single datetime-local is required
      dateCtrl.clearValidators()
      timeCtrl.clearValidators()
      dateCtrl.setValue(null, { emitEvent: false })
      timeCtrl.setValue(null, { emitEvent: false })
      dateCtrl.updateValueAndValidity({ emitEvent: false })
      timeCtrl.updateValueAndValidity({ emitEvent: false })

      dtCtrl.addValidators([Validators.required])
      dtCtrl.updateValueAndValidity({ emitEvent: false })
    }
  }

  getSelectedOption (e: any, keyName: any) {
    let value = e?.value
    if (keyName == 'status') {
      this.getFormFields(value)
    }
    if (keyName === 'status') {
      this.updateFollowUpValidators(e?.value)
    }
  }

  getOptionChange (e: any, keyName: any) {}

  getInsurers () {
    this.loadingInsurers = true
    const postData = {}
    this.api.HttpPost('v1/bpm/getOfflineInsurer', postData).then(
      (result: any) => {
        this.loadingInsurers = false
        if (result?.status === 'success') {
          const rows = result?.data?.insurers
          console.log(rows, 'Insurers List')

          // normalize to { name: string }[]
          this.insurersData = (rows as any[])
            .map((r: any) => {
              const name = r?.name ?? r?.insurerName ?? r?.company ?? r
              return { name: String(name) }
            })
            .filter(x => !!x.name && x.name !== 'undefined')
          // enable the company control if we deferred it
          const companyCtrl = this.form_I.get('company')
          if (companyCtrl && this.insurersData.length > 0) {
            companyCtrl.enable()
          }
          if (!this.insurersData.length) {
            this.insurerLoadError = 'No companies found.'
          }
        } else {
          this.insurerLoadError = result?.message || 'Failed to load companies.'
        }
      },
      (_err: any) => {
        this.loadingInsurers = false
        this.insurerLoadError = 'Failed to load companies.'
      }
    )
  }

  onTimeChanged (event: any, fieldName: string): void {
    // Handle both string and event object
    const time =
      typeof event === 'string'
        ? event
        : event?.target?.value || event?.time || event

    if (time) {
      const formattedTime =
        this.timePickerFormat === 12 ? time : this.convertTo24Hour(time)
      this.form_I.get(fieldName)?.setValue(formattedTime)
    }
  }

  convertTo24Hour (time: string): string {
    // ngx-material-timepicker gives strings like "02:30 PM" or "14:30"
    if (!time) return time

    const match = time.match(/(\d+):(\d+)\s?(AM|PM)?/i)
    if (!match) return time

    let hours = parseInt(match[1], 10)
    const minutes = match[2]
    const ampm = match[3]

    if (ampm) {
      if (ampm.toUpperCase() === 'PM' && hours < 12) hours += 12
      if (ampm.toUpperCase() === 'AM' && hours === 12) hours = 0
    }

    return `${hours.toString().padStart(2, '0')}:${minutes}`
  }

  submitForm1 () {
    this.isSubmitted_I = true

    if (!this.validateMandatoryFields()) {
      return
    }

    console.log(this.form_I, 'form_I')
    const formData = {
      ...this.form_I.value,
      company: this.companyPremiumArr,
      currentlyOperatedAt: 'BPM'
    }

    formData['id'] = this.id
    console.log('FormData:- ', this.form_I)

    if (formData['follow_up_dt']) {
      const dt = new Date(formData['follow_up_dt'])

      if (!isNaN(dt.getTime())) {
        // extract date part (YYYY-MM-DD)
        formData['follow_up_date'] = moment(dt).format('YYYY-MM-DD')

        // extract time part (HH:mm in 24h)
        formData['follow_up_time'] = moment(dt).format('HH:mm')
      }

      delete formData['follow_up_dt'] // remove combined field
    }

    console.log('Final FormData:', formData)

    let finalData: any = formData

    this.encryptedDoc.forEach((item: any) => {
      const keys = Object.keys(item)
      finalData[keys[0]] = item[keys[0]]
    })

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/renewal/update', formData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['data']['message'])
          this.location.back()
          // this.router.navigate([`/report/${this.url_type}`])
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

  async UploadDocss (event: any, formName: any, type: any) {
    this.selectedFiles = event.target.files[0]
    if (event.target.files && this.selectedFiles) {
      const str = this.selectedFiles.name
      const ar = str.split('.')
      const ext = ar[ar.length - 1].toLowerCase()

      // Define allowed extensions based on formName
      const isMIS = formName === 'mis'
      const allowedExtensions = isMIS
        ? ['xls', 'xlsx', 'csv', 'xlsm', 'xlsb', 'ods']
        : ['png', 'jpeg', 'jpg', 'pdf']

      if (allowedExtensions.includes(ext)) {
        const file_size = this.selectedFiles.size
        const Total_Size = Math.round(file_size / 1024)
        if (Total_Size >= 1024 * 15) {
          this.api.toast('error', 'File size is greater than 15 MB')
          this.clearFileControl(formName)
        } else {
          try {
            const encryptedString = await this.api.encryptAPI(
              this.selectedFiles
            )
            console.log('Encrypted Files:- ', encryptedString)
            if (encryptedString != '') {
              if (type == 'other') {
                this.otherDocPayload.push(encryptedString)
              } else {
                this.encryptedDoc.push({ [formName]: encryptedString })
                console.log('encryptedDoc:- ', this.encryptedDoc)
              }
            }
          } catch (error) {
            this.api.toast('error', 'File encryption failed')
            this.clearFileControl(formName)
          }
        }
      } else {
        if (isMIS) {
          this.api.toast(
            'error',
            'Please choose a valid file! Example: xls, xlsx , csv ,xlsm , xlsb ,ods'
          )
        } else {
          this.api.toast(
            'error',
            'Please choose a valid file! Example: PNG, JPEG, JPG, PDF'
          )
        }
        this.clearFileControl(formName)
      }
    }
  }

  clearFileControl (Type: string) {
    const control = this.form_I.get(Type)
    if (control) control.setValue('')
  }

  readFileAsDataURL (file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
      reader.readAsDataURL(file)
    })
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
      // Open the decrypted URL in a new tab
      window.open(decryptedUrl, '_blank')
    } else {
      console.error('Failed to decrypt URL:', decryptedUrl)
    }
  }

  async copyClickBoard (encryptedUrl: string) {
    let secretKey = this.api.secretKey
    const decryptedUrl = await this.decryptString(secretKey, encryptedUrl)
    if (!decryptedUrl.startsWith('Error')) {
      navigator.clipboard.writeText(decryptedUrl)
      this.api.toast('success', 'Payment Link Copied')
    }
  }

  validateMandatoryFields (): boolean {
    const missingFields: string[] = []

    // 1. Check main form fields with isMandatory: true
    const missingMainFields = this.fieldArr
      .filter((f: any) => f.isMandatory)
      .filter((f: any) => {
        const value = this.form_I.get(f.keyName)?.value
        return (
          value === null ||
          value === undefined ||
          value === '' ||
          (Array.isArray(value) && value.length === 0)
        )
      })
      .map((f: any) => f.label || f.keyName)

    missingFields.push(...missingMainFields)

    // 2. Check company and premium fields if they are mandatory based on current status
    const currentStatus = this.form_I.get('status')?.value
    if (currentStatus && this.companyPremiumArr.length > 0) {
      const companyField = this.fieldArr.find(
        (f: any) => f.keyName === 'company'
      )
      const premiumField = this.fieldArr.find(
        (f: any) => f.keyName === 'premium'
      )

      const isCompanyMandatory = companyField?.isMandatory
      const isPremiumMandatory = premiumField?.isMandatory

      this.companyPremiumArr.forEach((cp, index) => {
        if (isCompanyMandatory && (!cp.company || cp.company.trim() === '')) {
          missingFields.push(`Company ${index + 1}`)
        }
        if (
          isPremiumMandatory &&
          (!cp.premium || cp.premium === null || cp.premium === '')
        ) {
          missingFields.push(`Premium ${index + 1}`)
        }
      })
    }

    if (missingFields.length > 0) {
      this.api.toast(
        'warning',
        `Please fill all mandatory fields: ${missingFields.join(', ')}`
      )
      return false
    }

    return true
  }

  isCompanyMandatory (): boolean {
    const companyField = this.fieldArr.find((f: any) => f.keyName === 'company')
    return companyField?.isMandatory || false
  }

  isPremiumMandatory (): boolean {
    const premiumField = this.fieldArr.find((f: any) => f.keyName === 'premium')
    return premiumField?.isMandatory || false
  }
}
