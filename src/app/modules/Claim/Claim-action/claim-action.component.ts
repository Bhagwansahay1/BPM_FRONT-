import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  SimpleChanges,
  AfterViewInit,
  ElementRef,
  ViewChild
} from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import moment from 'moment'
import { Router } from '@angular/router'
import * as CryptoJS from 'crypto-js'

@Component({
  selector: 'ClaimCreate',
  templateUrl: './claim-action.component.html',
  styleUrls: ['./claim-action.component.css']
})
export class ClaimCreateComponent implements OnInit {
  @Input() isDrawerOpen: boolean = true
  @Input() formType: any
  @Input() editRuleData: any
  @Input() cpId: any
  @Input() isEditMode: boolean = false
  @Output() closeDrawer = new EventEmitter<any>()
  @ViewChild('searchPolicy') searchPolicy!: ElementRef

  form_I: FormGroup
  formReady = false
  groupedFields: { [key: string]: any[] } = {}
  isSubmitted_I = false
  searchTxt: string = ''
  fieldArr: any = []
  vehicleType: any = ''
  maxDate: any = ''
  isEdit: boolean = false
  ruleEditData!: any
  formInitialized = false
  fieldsLoaded = false
  policyData: any = []
  showSubmitButton = false
  endorsementFields: any = []
  endorsementOtherDoc: any = []
  endorsementType: any = []
  lossTypes: any = []
  allOtherDocs: any = []
  selectedFiles: any = []
  otherDocPayload: any = []
  encryptedDoc: any = []
  endorsementFieldsForm: any = []
  matchedFields: any = []
  matchedFieldsdoc: any = []
  financerData: any = []
  isQCManager: any
  selectedBankId: any = null
  selectedBank: any = null
  banksAr: any = [{ Id: 0, Name: 'NA' }]
  mmvData: any = []
  claimfields: any = false
  selectedMakeIdNew: any = ''
  selectedMakeIdOld: any = ''
  rtoCodeIdNew: any = ''
  rtoCodeIdold: any = ''
  searchTextMap: { [key: string]: string } = {}
  debouncedFetchFinancerData: any
  rtoData!: any
  districtAr: any = [{ id: 0, name: 'NA' }]
  manufacturingYears: any[] = []
  // selectedYear: number | null = null;
  policyPdf: any = ''
  selectEndors: any = {}
  selectPolicy: any = {}
  pinCodeArr: any = []
  fullPinCodeArr: any = []
  cityArr: any = []
  stateArr: any = []
  pinCodes: any = []
  debounceFetchPinCodeData: any
  matchedFieldsCurrent: any[] = []
  matchedFieldsNew: any[] = []
  visibleFields: any[] = []
  remarkField: any[] = []
  typeOfLosses: any[] = []
  selectedPincode: any = ''
  selectedSearchType: number | null = null
  searchValue: string = ''
  isSearching: boolean = false
  searchResults: any[] = []
  user_type: any
  selectedPolicyNumber: any
  cpBankDetails: any = []
  blockedDateRanges: {
    [agentId: string]: { startDate: Date; endDate: Date }[]
  } = {}
  cp_id: any
  rm_id: any
  row: any
  documentsData: any
  id: any
  remarkList: any
  workshopPincodeArr: any[] = []
  initialOtherDocs: any[] = []
  policy_type: any
  registrationNumber: any
  orderedSubdivisions: string[] = [
    'Vehicle Details',
    'Customer Details',
    'Driver Details',
    'Incident Details',
    'Workshop Details',
    'Claim Details',
    'Other'
  ]
  policyDetails: any
  isPreviousClaims: any = false

  validationMap: {
    [key: string]: { replacePattern: RegExp; maxLength: number }
  } = {
    utr_number: { replacePattern: /[^A-Z0-9]/g, maxLength: 22 },
    state: { replacePattern: /[^a-zA-Z\s]/g, maxLength: 15 },
    payout: { replacePattern: /[^0-9]/g, maxLength: 50 },
    mobile_no: { replacePattern: /[^0-9]/g, maxLength: 10 }
  }

  constructor (
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router
  ) {
    this.maxDate = new Date()

    this.form_I = this.formBuilder.group({
      searchValue: ['', Validators.required],
      selectedPolicy: ['', Validators.required]
    })
  }

  async ngOnChanges (changes: SimpleChanges) {
    this.formType = changes['formType']['currentValue']
    await this.getFormFields()

    if (
      changes['isDrawerOpen'] &&
      changes['isDrawerOpen'].currentValue === false
    ) {
      this.resetForm()
    }

    if (
      changes['isDrawerOpen'] &&
      changes['isDrawerOpen'].currentValue === true
    ) {
      if (this.searchPolicy) {
        this.searchPolicy.nativeElement.focus()
        this.maxDate = moment().format('YYYY-MM-DDTHH:mm')
      }
      // this.searchPolicy.nativeElement.focus()
    }

    console.log('****########', changes)

    if (
      changes['isDrawerOpen'] &&
      changes['isDrawerOpen']?.currentValue === true &&
      changes['isEditMode']?.currentValue &&
      changes['formType'].currentValue === 'edit'
    ) {
      this.ruleEditData = changes['editRuleData']['currentValue']
      this.id = changes['editRuleData']['currentValue']['claim_id']
      // this.getLeadDetails(id)
      this.processEditData()
      this.updateFormWithEditData()
    }

    if (
      changes['isDrawerOpen'] &&
      changes['isDrawerOpen'].currentValue === true &&
      changes['formType'].previousValue === 'edit'
    ) {
      this.resetForm()
    }
  }

  getLeadDetails (id: any) {
    this.api.IsLoading()
    this.api.HttpPost(`v1/bpm/claim/getLead`, { id: id }, 'claim/action').then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          let data = result['data']['data']

          this.form_I.patchValue(result['data']['data'])
          this.searchPinCodes(data?.pincode, 'pincode')
          this.searchPinCodes(data?.workshop_pincode, 'workshop_pincode')

          this.form_I.get('pincode')?.setValue(data?.pincode.toString())
          this.form_I
            .get('workshop_pincode')
            ?.setValue(data?.workshop_pincode.toString())

          let utcDate = moment
            .utc(result['data']['data']['date_time_of_loss'])
            .local()
            .format('YYYY-MM-DDTHH:mm')

          this.form_I.get('date_time_of_loss')?.setValue(utcDate)

          // Object.entries(result['data']['data']['documents']).forEach(([key, value]) => {
          //   if (key === 'other_doc') return // skip other_doc

          //   if (this.form_I.get(key)) {
          //     this.form_I.get(key)?.setValue(value)
          //   }
          // })

          this.row = Object.entries(data)
            .filter(
              ([key, value]) =>
                key !== 'remark' &&
                value !== null &&
                value !== undefined &&
                value !== ''
            )
            .map(([key, value]) => ({
              key: this.api.toTitleCase(key),
              value
            }))

          this.documentsData = []

          const documentEntries = Object.entries(data.documents || {})
          this.initialOtherDocs = data?.documents?.other_doc || []

          // Loop through document entries
          for (const [key, value] of documentEntries) {
            if (
              value === null ||
              value === undefined ||
              value === '' ||
              (Array.isArray(value) && value.length === 0)
            ) {
              continue // Skip invalid or empty
            }

            if (Array.isArray(value)) {
              // Handle arrays like other_doc
              value.forEach((item: string, index: number) => {
                this.documentsData.push({
                  key: `${key} ${index + 1}`, // e.g., "Other Doc 1"
                  value: item,
                  label: `${this.api.toTitleCase(key)} ${index + 1}`
                })
              })
            } else {
              // Handle normal single string documents
              this.documentsData.push({
                key: key,
                value: value,
                label: this.api.toTitleCase(key)
              })
            }
          }

          this.mergeDocumentsWithFields(this.documentsData)

          console.log('Final Fields:- ', this.fieldArr)

          console.log('documentsData:- ', this.documentsData)

          this.remarkList = data?.remark || []
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err?.error?.errors[0]?.displayMessage)
      }
    )
  }

  resetForm () {
    this.form_I.reset()
    this.fieldArr = []
    this.isEdit = false
    this.formInitialized = false
    this.fieldsLoaded = false
    this.vehicleType = ''
    this.policyData = []
    this.endorsementType = []
    this.endorsementFields = []
    this.endorsementOtherDoc = []
    this.allOtherDocs = []
    this.endorsementFieldsForm = []
    this.matchedFields = []
    this.matchedFieldsdoc = []
    this.financerData = []
    this.pinCodeArr = []
    this.searchValue = ''
    this.cpBankDetails = []
    this.remarkField = []
    this.visibleFields = []
  }

  ngOnInit () {
    console.log('This.ID:- ', this.id)
    this.user_type = this.api.GetUserData('Type')
  }

  isInvalidDate = (date: any): boolean => {
    const blocked = this.blockedDateRanges[this.cpId] || []
    const check = new Date(date.toDate())
    check.setHours(0, 0, 0, 0)

    return blocked.some(
      range => check >= range.startDate && check <= range.endDate
    )
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    const fieldRule = this.validationMap[name]

    if (fieldRule) {
      let value = inputElement.value

      // Use the replacePattern directly
      value = value.toUpperCase()
      value = value.replace(fieldRule.replacePattern, '')

      // Apply max length
      value = value.substring(0, fieldRule.maxLength)

      inputElement.value = value
      this.form_I.get(name)?.setValue(value, { emitEvent: false })
    }
  }

  processEditData = async () => {
    if (this.editRuleData) {
      this.isEdit = true
      await this.getFormFields()
      try {
        this.nextStep().then(() => {
          this.getLeadDetails(this.id)
        })
      } catch (e) {
        console.error('Error processing edit data:', e)
        this.ruleEditData = this.editRuleData
      }
    }
  }

  selectManufacturingYear (): Promise<void> {
    return new Promise(resolve => {
      const currentYear = new Date().getFullYear()
      const startYear = 1950
      this.manufacturingYears = []

      for (let year = currentYear; year >= startYear; year--) {
        this.manufacturingYears.push({ name: year.toString(), value: year })
      }

      const optionIndexNew = this.matchedFields.findIndex(
        (item: any) => item.keyName === 'manufacturing_year'
      )
      if (optionIndexNew !== -1) {
        this.matchedFields[optionIndexNew]['option'] = this.manufacturingYears
      }

      const optionIndexOld = this.matchedFields.findIndex(
        (item: any) => item.keyName === 'manufacturing_year_old'
      )
      if (optionIndexOld !== -1) {
        this.matchedFields[optionIndexOld]['option'] = this.manufacturingYears
      }

      resolve() // ✅ Resolved after setting years
    })
  }

  onOptionSelected (event: any, keyName: any) {
    console.log('Option selected:', event, keyName)
  }

  initializeForm () {
    this.getFormFields().then(() => {
      this.createForm()
      this.fieldsLoaded = true

      // If we have edit data, fetch filters before updating the form
      if (this.isEdit && this.ruleEditData) {
        // this.filters().then(() => {
        //   this.updateFormWithEditData();
        // });
      }
    })
  }

  updateFormWithEditData () {
    console.log('formInitialized:- ', this.formInitialized)
    console.log('fieldsLoaded:- ', this.fieldsLoaded)
    console.log('ruleEditData:- ', this.ruleEditData)
    // if (!this.formInitialized || !this.fieldsLoaded || !this.ruleEditData) {
    //   console.warn('Cannot update form: not initialized or no edit data')
    //   return
    // }

    console.log('ruleEditData:- ', this.ruleEditData)

    // First set the search value from the policy number
    if (this.ruleEditData.policy_number) {
      this.form_I.patchValue({
        searchValue: this.ruleEditData.policy_number
      })

      // Trigger search to get policy data
      this.searchClick().then(() => {
        // After search completes, set the selected policy
        const matchingPolicy = this.policyData.find(
          (policy: any) => policy.policy_no === this.ruleEditData.policy_number
        )

        if (matchingPolicy) {
          this.form_I.patchValue({
            selectedPolicy: matchingPolicy.id
          })
        }
      })
    }

    // Set any additional fields from the edit data
    if (this.ruleEditData.remark) {
      this.form_I.patchValue({
        remark: this.ruleEditData.remark
      })
    }

    // Handle documents if they exist in edit data
    if (this.ruleEditData.other_doc) {
      this.otherDocPayload = this.ruleEditData.other_doc
    }

    if (this.ruleEditData.documents) {
      this.encryptedDoc = Object.entries(this.ruleEditData.documents).map(
        ([key, value]) => ({
          [key]: value
        })
      )
    }
  }

  get formControls () {
    return this.form_I.controls
  }

  createForm () {
    // debugger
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

    this.visibleFields = this.fieldArr

    this.groupedFields = {}

    this.visibleFields.forEach(field => {
      const division = field.subDivision || 'General'
      if (!this.groupedFields[division]) {
        this.groupedFields[division] = []
      }
      this.groupedFields[division].push(field)
    })

    console.log('Grouped Fields:---', this.groupedFields)
  }

  hasVisibleFields (subDivision: string): boolean {
    return this.visibleFields?.some(
      field => field.subDivision === subDivision && field.inputType !== 'file'
    )
  }

  SelectPolicy (e: any) {
    this.selectedPolicyNumber = e?.value?.policy_no
    this.cp_id = e?.value?.agent_id
    this.rm_id = e?.value?.rm_id
    this.policy_type = e?.value?.policy_type
    this.policyDetails = e?.value
    this.policyPdf = this.policyDetails?.srDocument.find((doc: any) => doc?.doc_name === "Policy_PDF");
    console.log('Selected Policy Details:- ', this.policyPdf)
    if(Array.isArray(this.policyDetails?.claims) && this.policyDetails?.claims?.length > 0){
      this.isPreviousClaims = true
      return
    }
    if (e?.value?.reg_no != 'NEW') {
      this.registrationNumber = e?.value?.reg_no
      this.form_I.get('vehicle_number')?.setValue(this?.registrationNumber)
      this.form_I.get('customer_name')?.setValue(e?.value?.customer_name)
    }
    this.nextStep()
  }

  // nextStep (): Promise<void> {
  //   return new Promise(resolve => {
  //     let postData = {}
  //     this.api.IsLoading()
  //     this.api.HttpPost('v1/bpm/getFilters', postData, '/claim/new-case').then(
  //       (result: any) => {
  //         this.api.HideLoading()
  //         if (result['status'] == 'success') {
  //           this.claimfields = true
  //           this.lossTypes = result['data']['LossTypes'].map((x: any) => {
  //             return { id: x, name: x }
  //           })
  //           this.fullPinCodeArr = result['data']['Pincode'].map((x: any) => {
  //             return { ...x, name: x.Pin_Code }
  //           })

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

  nextStep (): Promise<void> {
    return new Promise(resolve => {
      let postData = { policy_type: this.policy_type }
      this.api.IsLoading()

      this.api.HttpPost('v1/bpm/getFilters', postData, '/claim/new-case').then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] === 'success') {
            this.claimfields = true

            this.lossTypes = result['data']['LossTypes'].map((x: any) => ({
              id: x,
              name: x
            }))

            this.fullPinCodeArr = result['data']['Pincode'].map((x: any) => ({
              ...x,
              Pin_Code: x.Pin_Code.toString(), // Always string for comparison
              name: x.Pin_Code.toString()
            }))

            // Preload initial pinCodeArr with selected values
            this.searchPinCodes('', 'pincode')
            this.searchPinCodes('', 'workshop_pincode')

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

  searchPinCodes (term: string, key: string) {
    const termStr = term.toString()
    const selectedValue = this.form_I.get(key)?.value?.toString()

    let filtered = this.fullPinCodeArr.filter((x: any) =>
      x.Pin_Code.toString().includes(termStr)
    )

    // Slice first 49 (leave room for 1 selected value)
    filtered = filtered.slice(0, 49)

    // If current selected value exists and is NOT in filtered
    if (selectedValue) {
      const selectedObj = this.fullPinCodeArr.find(
        (x: any) => x.Pin_Code.toString() === selectedValue
      )

      if (
        selectedObj &&
        !filtered.some((x: any) => x.Pin_Code.toString() === selectedValue)
      ) {
        filtered.unshift(selectedObj) // push selected to top
      }
    }

    if (key == 'pincode') {
      this.pinCodeArr = filtered
    } else {
      this.workshopPincodeArr = filtered
    }
  }

  async endorsnextStep () {
    console.log('Endorse Next Step Function:- ', true)
    const selectedPolicy = this.policyData.find(
      (value: any) =>
        value.id === this.form_I.value.selectedPolicy ||
        value.policy_no === this.form_I.value.selectedPolicy
    )
    this.selectPolicy = selectedPolicy
    if (!this.form_I) {
      this.form_I = this.formBuilder.group({}) // Initialize if not defined
    }
    // Fetch the endorsement type key from form fields
    // const selectedEndorsementType = this.form_I.get('endorsement_type')?.value;

    const selectedEndorse = this.form_I.get('selectedEndorse')?.value

    this.selectEndors = selectedEndorse

    if (selectedEndorse) {
      const endorsementField = this.endorsementType.find(
        (value: any) => value.id === selectedEndorse
      )

      if (endorsementField) {
        this.endorsementFields =
          endorsementField.required_fields.text_fields || []
        this.endorsementOtherDoc =
          endorsementField.required_fields.file_fields || []

        // Get the existing form controls
        const formGroup = this.form_I.controls
        // Store matched fields in a new variable
        this.matchedFields = this.endorsementFieldsForm.filter(
          (formField: any) => this.endorsementFields.includes(formField.keyName)
        )

        // Add new text field controls dynamically
        this.matchedFields.forEach((matchedField: any) => {
          if (!formGroup[matchedField.keyName]) {
            const validators = []
            if (matchedField.isMandatory) {
              validators.push(Validators.required)
            }
            this.form_I.addControl(
              matchedField.keyName,
              this.formBuilder.control('', validators)
            )
            // // Add old value control
            // this.form_I.addControl(
            //   ${matchedField.keyName}_old,
            //   this.formBuilder.control('')
            // )
          }
        })
        // this.createForm()

        // Add new text field controls without resetting the form
        // this.endorsementFields.forEach((field: any) => {
        //   if (!formGroup[field]) {
        //     this.form_I.addControl(field, this.formBuilder.control(''))
        //     // Add old value control
        //     this.form_I.addControl(`${field}_old`, this.formBuilder.control(''))
        //   }
        // })

        this.matchedFieldsdoc = this.endorsementFieldsForm.filter(
          (formField: any) =>
            this.endorsementOtherDoc.includes(formField.keyName)
        )

        this.matchedFieldsCurrent = this.matchedFields.filter((field: any) =>
          field.subDivision?.toLowerCase().includes('current')
        )
        this.matchedFieldsNew = this.matchedFields.filter((field: any) =>
          field.subDivision?.toLowerCase().includes('new')
        )

        // Add new file field controls without resetting the form
        this.matchedFieldsdoc.forEach((field: any) => {
          if (!formGroup[field.keyName]) {
            this.form_I.addControl(field.keyName, this.formBuilder.control(''))
          }
        })
        if (endorsementField.type == 'Hypothication Endorsement') {
          // this.form_I.patchValue({
          //   'finencer_name_old': selectedPolicy.insurerName,
          // })
          // this.searchBank()
        } else if (endorsementField.type == 'Salutation Endorsement') {
        } else if (endorsementField.type == 'Nominee Endorsement') {
          // this.nomineeSelect()
        } else if (endorsementField.type == 'RTO Endorsement') {
          if (!this.isEdit) {
            // this.getRTO()
          }
          // this.getDistrict()
        } else if (endorsementField.type == 'Name Endorsement') {
          this.form_I.patchValue({
            user_name_old: selectedPolicy.customer_name
          })
        } else if (
          endorsementField.type == 'Chassis and Engine Number Endorsement'
        ) {
          this.form_I.patchValue({
            chassis_number_old: selectedPolicy.chasis_no,
            engine_number_old: selectedPolicy.engine_no
          })
        } else if (endorsementField.type == 'IDV Endorsement') {
          this.form_I.patchValue({
            idv_old: selectedPolicy.idv
          })
        } else if (endorsementField.type == 'Mobile Number Endorsement') {
          this.form_I.patchValue({
            mobile_number_old: selectedPolicy.customer_mobile_no
          })
        } else if (endorsementField.type == 'Manufacturing Year Endorsement') {
          await this.selectManufacturingYear()
          const findSelectedCurrentMFGYear = this.matchedFields[2][
            'option'
          ].find((x: any) => x.name == this.selectPolicy.manufacture_year)
          this.form_I.patchValue({
            manufacturing_year_old: findSelectedCurrentMFGYear
          })
        } else if (endorsementField.type == 'Mobile Number Endorsement') {
          this.form_I.patchValue({
            mobile_number_old: selectedPolicy.customer_mobile_no
          })
        } else if (endorsementField.type == 'Address Endorsement') {
          // await this.getPinCode()
          // const pinCodeFind = this.pinCodes['Pin_Code'].find(
          //   (item: any) => item.Pin_Code === this.selectPolicy['Pincode']['Pin_Code']
          // )
        }
      }
    }

    // this.createForm()
  }

  searchClick (): Promise<void> {
    const searchvalueData = this.form_I.get('searchValue')?.value
    return new Promise(resolve => {
      const postData = {
        search: searchvalueData,
        module: 'claim'
      }
      this.api.IsLoading()
      this.api
        .HttpPost(
          'v1/bpm/getBusinessLogin',
          postData,
          '/business-login/qc-report/Motor'
        )
        .then(
          (result: any) => {
            this.api.HideLoading()
            if (result['status'] == 'success') {
              this.policyData = result['data']['srData']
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

  getPolicySearch (): Promise<void> {
    return new Promise(resolve => {
      let postData = {}
      this.api.IsLoading()
      this.api
        .HttpPost(
          'v1/bpm/getBusinessLogin',
          postData,
          '/business-login/qc-report/Motor'
        )
        .then(
          (result: any) => {
            this.api.HideLoading()
            if (result['status'] == 'success') {
              this.fieldArr = result['data']['data']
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

  async getFormFields (): Promise<void> {
    return new Promise(resolve => {
      let postData = {}
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/claim/fields', postData, 'claim/add').then(
        (result: any) => {
          this.api.HideLoading()
          if (result['status'] == 'success') {
            this.fieldArr = result['data']['data'].map((x: any) => {
              if (x.type == 'file') {
                return { ...x, inputType: 'file' }
              } else if (
                x.keyName == 'workshop_pincode' ||
                x.keyName == 'pincode'
              ) {
                return { ...x, inputType: 'dropDown' }
              }
              return x
            })
            console.log('Claim Fields:- ', this.fieldArr)
            // this.endorsementFieldsForm = result['data']['data']
            // this.endorsnextStep()
            this.createForm()
            // if (this?.registrationNumber != '') {
            //   this.form_I
            //     .get('vehicle_number')
            //     ?.setValue(this?.registrationNumber)
            // }

            this.formReady = true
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

  mergeDocumentsWithFields (documents: any[]) {
    const matchedKeys: string[] = []

    this.fieldArr = this.fieldArr.map((field: any) => {
      if (field.inputType === 'file') {
        const docMatch = documents.find(doc => doc.key === field.keyName)
        if (docMatch) {
          matchedKeys.push(docMatch.key)
          return {
            ...field,
            existingFileBase64: docMatch.value,
            existingFileLabel: docMatch.label
          }
        }
      }
      return field
    })

    const extraDocs = documents.filter(doc => !matchedKeys.includes(doc.key))

    const extraFields = extraDocs.map(doc => ({
      keyName: doc.key,
      label: doc.label || this.toLabel(doc.key),
      inputType: 'file',
      existingFileBase64: doc.value,
      existingFileLabel: doc.label
    }))

    this.fieldArr = [...this.fieldArr, ...extraFields]
  }

  // Optional helper
  toLabel (key: string): string {
    return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
  }

  parseDDMMYYYY (dateStr: string): Date {
    const [day, month, year] = dateStr.split('/').map(Number)
    return new Date(year, month - 1, day)
  }

  debounce (func: (...args: any[]) => void, wait: number) {
    let timeout: any
    return (...args: any[]) => {
      clearTimeout(timeout)
      timeout = setTimeout(() => {
        func(...args)
      }, wait)
    }
  }

  getOptionChange (e: any, keyName: any) {
    if (keyName == 'workshop_pincode' || keyName == 'pincode') {
      this.searchPinCodes(e, keyName)
    }
  }

  getSelectedOption (e: any, keyName: any) {
    const selectedPincode = e?.value?.toString()

    const matchedObject = this.fullPinCodeArr.find(
      (item: any) => item.Pin_Code.toString() === selectedPincode
    )

    if (keyName === 'workshop_pincode') {
      this.form_I
        .get('workshop_pincode')
        ?.setValue(matchedObject?.Pin_Code.toString())
      this.form_I.get('workshop_city')?.setValue(matchedObject?.City || '')
      this.form_I.get('workshop_state')?.setValue(matchedObject?.State || '')
    } else if (keyName === 'pincode') {
      this.form_I.get('pincode')?.setValue(matchedObject?.Pin_Code.toString())
      this.form_I.get('city')?.setValue(matchedObject?.City || '')
      this.form_I.get('state')?.setValue(matchedObject?.State || '')
    }
  }

  addDocField (): void {
    const otherDocs = 'otherDocs_' + Number(this.allOtherDocs.length + 1)

    this.allOtherDocs.push(otherDocs)
  }

  removeDocField (): void {
    if (this.allOtherDocs.length > 0) {
      this.allOtherDocs.pop()
    }
  }

  clearFileControl (formName: string) {
    const control = this.form_I.get(formName)
    if (control) control.setValue('')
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

  close (data?: any) {
    this.resetForm()
    if (this.user_type == 1 || this.user_type == 3) {
      this.router.navigate(['/claim/new-case'])
    } else {
      this.router.navigate(['/claim/new-case'])
    }

    // Emit to parent
    this.closeDrawer.emit(data)
  }

  transformData (formData: Record<string, any>) {
    const transformedData: Record<string, any> = {}

    Object.keys(formData).forEach(key => {
      if (key.endsWith('_old')) {
        const baseKey = key.replace('_old', '')
        // const checkObjectNew = typeof formData[baseKey] === 'object' && formData[baseKey] !== null && !Array.isArray(formData[baseKey]);
        // const checkObjectOld = typeof formData[key] === 'object' && formData[key] !== null && !Array.isArray(formData[key]);

        // const nameKeys = ['make','model','variant']
        // const checkNameKey = nameKeys.includes(baseKey)
        // const fachKey= checkNameKey ? 'id' : 'name'
        transformedData[baseKey] = {
          // old: checkObjectOld ? formData[key][fachKey]  || '' : formData[key] || '',
          // new: checkObjectNew ? formData[baseKey][fachKey]  || '' : formData[baseKey] || '',
          old: formData[key] || '',
          new: formData[baseKey] || ''
        }
      }
    })

    return { data: transformedData }
  }
  onEnterKey (event: any): void {
    event.preventDefault() // prevent form submission
    if (this.formControls['searchValue']?.value && !this.showSubmitButton) {
      this.searchClick()
    }
  }

  formatDateToCustomString (date: string | Date): string {
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const year = d.getFullYear()
    return `${day}/${month}/${year}` // <-- Corrected to dd/mm/yyyy
  }

  submitForm1 () {
    this.isSubmitted_I = true

    console.log('Form Submission:- ', this.form_I)

    if (!this.isEdit) {
      if (this.form_I.invalid) {
        this.api.toast('warning', 'Please fill in all required fields')
        return
      }
    }

    this.api.IsLoading()
    const formData = this.form_I.value
    console.log('FormData:- ', this.form_I)

    let finalData: any = formData

    this.encryptedDoc.forEach((item: any) => {
      const keys = Object.keys(item)
      finalData[keys[0]] = item[keys[0]]
    })

    console.log('Encruypted DOc:- ', this.encryptedDoc)

    if (this.isEdit) {
      finalData['other_doc'] = [
        ...this.otherDocPayload,
        ...this.initialOtherDocs
      ]
    } else {
      finalData['other_doc'] = this.otherDocPayload
    }
    finalData['id'] = 0

    finalData['policy_number'] = this.selectedPolicyNumber
    finalData['cp_id'] = this.cp_id
    finalData['rm_cp'] = this.rm_id

    if (this.isEdit) {
      finalData['status'] = 'Updated Documents'
      finalData['id'] = this.ruleEditData?.claim_id
    }

    finalData['policy_doc'] = this.policyPdf?.doc_link || ''

    const url = this.isEdit
      ? 'v1/bpm/claim/updateLead'
      : 'v1/bpm/claim/raise-claim'
    this.api.HttpPost(url, finalData).then(
      (result: any) => {
        this.api.HideLoading()

        console.log('Result:- ', result)
        if (result['status'] == 'success') {
          this.api.toast('success', result['data']['data'])
          this.close({ success: true })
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
      window.URL.revokeObjectURL(decryptedUrl)
    } else {
      console.error('Failed to decrypt URL:', decryptedUrl)
    }
  }
}
