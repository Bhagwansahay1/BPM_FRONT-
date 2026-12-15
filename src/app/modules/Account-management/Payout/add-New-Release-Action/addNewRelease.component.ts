import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  SimpleChanges
} from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import moment from 'moment'
import { Router } from '@angular/router'

@Component({
  selector: 'Add-New-Release',
  templateUrl: './addNewRelease.component.html',
  styleUrls: ['./addNewRelease.component.css']
})
export class AddNewReleaseComponent implements OnInit {
  @Input() isDrawerOpen: boolean = true
  @Input() formType: any
  @Input() editRuleData: any
  @Input() cpId: any
  @Input() isEditMode: boolean = false
  @Output() closeDrawer = new EventEmitter<any>()

  form_I: FormGroup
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
  selectEndors: any = {}
  selectPolicy: any = {}
  pinCodeArr: any = []
  cityArr: any = []
  stateArr: any = []
  pinCodes: any = []
  debounceFetchPinCodeData: any
  matchedFieldsCurrent: any[] = []
  matchedFieldsNew: any[] = []
  visibleFields: any[] = [];
  remarkField: any[] = [];

  selectedSearchType: number | null = null
  searchValue: string = ''
  isSearching: boolean = false
  searchResults: any[] = []
  user_type: any
  cpBankDetails: any = []
  blockedDateRanges: {
    [agentId: string]: { startDate: Date; endDate: Date }[]
  } = {}

  validationMap: {
    [key: string]: { replacePattern: RegExp; maxLength: number }
  } = {
      utr_number: { replacePattern: /[^A-Z0-9]/g, maxLength: 22 },
      state: { replacePattern: /[^a-zA-Z\s]/g, maxLength: 15 },
      payout: { replacePattern: /[^0-9]/g, maxLength: 50 },
      mobile_no: { replacePattern: /[^0-9]/g, maxLength: 10 }
    }

  constructor(
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router
  ) {
    


    this.debouncedFetchFinancerData = this.debounce(
      this.fetchFinancerData.bind(this),
      500
    )
    // this.debounceFetchPinCodeData = this.debounce(
    //   this.getPinCode.bind(this),500
    // )

    // Initialize with basic fields
    this.form_I = this.formBuilder.group({
      searchValue: ['', Validators.required],
      selectedPolicy: ['', Validators.required],
      selectedEndorse: ['', Validators.required]
    })
  }

  async ngOnChanges(changes: SimpleChanges) {
    this.maxDate = moment().format('YYYY-MM-DD');
    console.log(this.maxDate, '_____________________')
    console.log('ngOnChanges triggered', changes)
    this.resetForm()
    await this.getFormFields()
    await this.getFirm()
    await this.BlockedDates()
    console.log('Blocked ranges:', this.blockedDateRanges[this.cpId])
    // this.form_I = this.formBuilder.group({
    //   searchValue: [''],
    //   selectedPolicy: ['', Validators.required],
    //   selectedEndorse: ['', Validators.required]
    // })

    if (
      changes['isDrawerOpen'] &&
      changes['isDrawerOpen'].currentValue === false
    ) {
      this.resetForm()
    }

    if (
      changes['isDrawerOpen'] &&
      changes['isDrawerOpen'].currentValue === true &&
      changes['isEditMode'].currentValue &&
      changes['formType'].currentValue === 'edit'
    ) {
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

  resetForm() {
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

  ngOnInit() {
    this.user_type = this.api.GetUserData('Type')
    console.log('ngOnInit called')
    // this.selectManufacturingYear()
  }

  isInvalidDate = (date: any): boolean => {
    const blocked = this.blockedDateRanges[this.cpId] || []
    const check = new Date(date.toDate())
    check.setHours(0, 0, 0, 0)

    return blocked.some(
      range => check >= range.startDate && check <= range.endDate
    )
  }

  sanitizeInput(event: Event, name: string): void {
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
        this.ruleEditData =
          typeof this.editRuleData === 'string'
            ? JSON.parse(decodeURIComponent(this.editRuleData))
            : this.editRuleData
        console.log('Processed rule data:', this.ruleEditData)

        // Load endorsement types immediately when in edit mode
        this.nextStep().then(() => {
          if (this.ruleEditData.endorsement_type) {
            const matchingEndorsement = this.endorsementType.find(
              (type: any) => type.type === this.ruleEditData.endorsement_type
            )

            console.log(matchingEndorsement, 'matchingEndorsement')

            if (matchingEndorsement) {
              this.form_I.patchValue({
                selectedEndorse: matchingEndorsement.id
              })

              // Load endorsement fields
              this.endorsnextStep()
              console.log(this.ruleEditData, 'this.ruleEditData')

              // Set field values after fields are loaded
              setTimeout(async () => {
                if (this.ruleEditData.data) {
                  this.form_I.patchValue({
                    searchValue: this.ruleEditData.policy_number
                  })
                  this.searchClick()
                  this.form_I.patchValue({
                    remark: this.ruleEditData.remark[0].remark
                  })
                  this.form_I.patchValue({
                    selectedPolicy: this.ruleEditData.policy_number
                  })
                  Object.keys(this.ruleEditData.data).forEach(key => {
                    const oldValue = this.ruleEditData.data[key].old
                    const newValue = this.ruleEditData.data[key].new

                    if (this.form_I.contains(key)) {
                      this.form_I.patchValue({
                        [`${key}_old`]: oldValue,
                        [key]: newValue
                      })
                    }
                  })
                  console.log(this.ruleEditData.data, '+++++++++++++++')

                  if (
                    this.ruleEditData['endorsement_type'] ===
                    'Salutation Endorsement'
                  ) {
                    console.log('_________________')
                  }

                  if (
                    this.ruleEditData['endorsement_type'] ===
                    'Manufacturing Year Endorsement'
                  ) {
                    console.log('*****************')
                    const manufacturingYearNew = this.manufacturingYears.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['manufacturing_year']['new'][
                        'name'
                        ]
                    )
                    const manufacturingYearOld = this.manufacturingYears.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['manufacturing_year']['old'][
                        'name'
                        ]
                    )
                    console.log(
                      manufacturingYearNew,
                      manufacturingYearOld,
                      ' manufacturingYearData'
                    )

                    this.form_I.patchValue({
                      ['manufacturing_year']: manufacturingYearNew,
                      [`manufacturing_year_old`]: manufacturingYearOld
                    })
                  }

                  if (
                    this.ruleEditData['endorsement_type'] ===
                    'Nominee Endorsement'
                  ) {
                    console.log('_________________')
                  }

                  if (
                    this.ruleEditData['endorsement_type'] === 'RTO Endorsement'
                  ) {
                    console.log('*****************')
                    // await this.getRTO()
                    console.log(this.rtoData, 'data')

                    const rtoCodeNew = this.rtoData.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['rto_code']['new']['name']
                    )
                    const rtoCodeOld = this.rtoData.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['rto_code']['old']['name']
                    )

                    console.log(rtoCodeNew, rtoCodeOld, ' rtoCodeNew')

                    this.form_I.patchValue({
                      ['rto_code']: rtoCodeNew,
                      [`rto_code_old`]: rtoCodeOld
                    })
                    this.rtoCodeIdNew = rtoCodeNew.stateId
                    this.rtoCodeIdold = rtoCodeOld.stateId

                    // await this.getDistrict(rtoCodeNew.stateId, 'rto_code')
                    console.log(this.districtAr, '*********')

                    const districtNameNew = this.districtAr.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['district_name']['new'][
                        'name'
                        ]
                    )
                    // await this.getDistrict(rtoCodeOld.stateId, 'rto_code_old')
                    const districtNameOld = this.districtAr.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['district_name']['old'][
                        'name'
                        ]
                    )
                    console.log(
                      districtNameNew,
                      districtNameOld,
                      ' districtNameNew'
                    )

                    this.form_I.patchValue({
                      ['district_name']: districtNameNew,
                      [`district_name_old`]: districtNameOld
                    })
                  }

                  if (
                    this.ruleEditData['endorsement_type'] ===
                    'Make Model Endorsement'
                  ) {
                    console.log('_________________', this.editRuleData)

                    const makeDataName = this.mmvData['make'].find(
                      (item: any) =>
                        item.id ===
                        this.editRuleData['data']['make']['new']['makeId']
                    )
                    const makeDataOld = this.mmvData['make'].find(
                      (item: any) =>
                        item.id ===
                        this.editRuleData['data']['make']['old']['makeId']
                    )

                    console.log(makeDataName, makeDataOld, ' makeDataName')

                    this.form_I.patchValue({
                      ['make']: makeDataName,
                      [`make_old`]: makeDataOld
                    })
                    this.selectedMakeIdNew = makeDataName.id
                    this.selectedMakeIdOld = makeDataOld.id
                    await this.getModel(makeDataName.id, 'make')
                    const modelDataName = this.mmvData['model'].find(
                      (item: any) =>
                        item.id ===
                        this.editRuleData['data']['model']['new']['id']
                    )
                    await this.getModel(makeDataOld.id, 'make_old')
                    const modelDataOld = this.mmvData['model'].find(
                      (item: any) =>
                        item.id ===
                        this.editRuleData['data']['model']['old']['id']
                    )

                    console.log(modelDataName, modelDataOld, ' modelDataName')

                    this.form_I.patchValue({
                      ['model']: modelDataName,
                      [`model_old`]: modelDataOld
                    })

                    await this.getVariant(modelDataName.id, 'model')
                    const variantDataName = this.mmvData['variant'].find(
                      (item: any) =>
                        item.id ===
                        this.editRuleData['data']['variant']['new']['id']
                    )
                    await this.getVariant(modelDataOld.id, 'model_old')
                    const variantDataOld = this.mmvData['variant'].find(
                      (item: any) =>
                        item.id ===
                        this.editRuleData['data']['variant']['old']['id']
                    )
                    console.log(
                      variantDataName,
                      variantDataOld,
                      ' variantDataName'
                    )

                    this.form_I.patchValue({
                      ['variant']: variantDataName,
                      [`variant_old`]: variantDataOld
                    })
                  }

                  if (
                    this.ruleEditData['endorsement_type'] ===
                    'Hypothication Endorsement'
                  ) {
                    console.log(
                      this.editRuleData['data']['finencer_name']['new'],
                      'this run rule edit data'
                    )
                    const search_1 = this.editRuleData['data']['finencer_name'][
                      'new'
                    ]['name'].substring(0, 4)
                    const search_2 = this.editRuleData['data']['finencer_name'][
                      'old'
                    ]['name'].substring(0, 4)
                    await this.handelSearchFinencer(search_1, 'finencer_name')
                    await this.handelSearchFinencer(
                      search_2,
                      'finencer_name_old'
                    )
                    const optionIndexNew = this.matchedFields.findIndex(
                      (item: any) => item.keyName === 'finencer_name'
                    )
                    const optionIndexOld = this.matchedFields.findIndex(
                      (item: any) => item.keyName === 'finencer_name_old'
                    )
                    console.log(optionIndexNew, optionIndexOld, '++++++++++++')
                    console.log(
                      this.financerData,
                      "this.matchedFields[optionIndexNew]['option']"
                    )

                    const findFinancerName = this.financerData.find(
                      (x: any) =>
                        x.name ===
                        this.ruleEditData['data']['finencer_name']['new'][
                        'name'
                        ]
                    )
                    const findOldFinancerName = this.financerData.find(
                      (x: any) =>
                        x.name ===
                        this.ruleEditData['data']['finencer_name']['old'][
                        'name'
                        ]
                    )
                    console.log(findFinancerName, 'findFinancerName')
                    console.log(findOldFinancerName, 'findOldFinancerName')
                    if (optionIndexNew !== -1)
                      this.matchedFields[optionIndexNew]['option'] =
                        this.financerData
                    console.log(
                      optionIndexNew,
                      this.matchedFields,
                      optionIndexOld,
                      'optionIndexNew'
                    )

                    this.form_I.patchValue({
                      ['finencer_name']: findFinancerName,
                      [`finencer_name_old`]: findOldFinancerName
                    })
                  }
                  if (
                    this.ruleEditData['endorsement_type'] ===
                    'Address Endorsement'
                  ) {
                    console.log('________address_________', this.editRuleData)

                    // await this.getPinCode()
                    console.log(
                      this.pinCodeArr,
                      'dataaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
                    )

                    const pinCodeDataNew = this.pinCodeArr.find(
                      (item: any) =>
                        item.Pin_Code ===
                        this.editRuleData['data']['pincode']['new']['Pin_Code']
                    )
                    const pinCodeDataOld = this.pinCodeArr.find(
                      (item: any) =>
                        item.Pin_Code ===
                        this.editRuleData['data']['pincode']['old']['Pin_Code']
                    )

                    console.log(
                      pinCodeDataNew,
                      pinCodeDataOld,
                      ' pinCodeDataNew'
                    )

                    const stateDataNew = pinCodeDataNew.State
                    const stateCodeDataOld = pinCodeDataOld.State

                    console.log(
                      stateDataNew,
                      stateCodeDataOld,
                      ' stateCodeDataOld'
                    )

                    const cityDataNew = pinCodeDataNew.City
                    const cityCodeDataOld = pinCodeDataOld.City

                    console.log(
                      cityDataNew,
                      cityCodeDataOld,
                      ' cityCodeDataOld'
                    )

                    this.form_I.patchValue({
                      ['pincode']: pinCodeDataNew,
                      [`pincode_old`]: pinCodeDataOld,
                      ['city']: cityDataNew,
                      [`city_old`]: cityCodeDataOld,
                      ['state']: stateDataNew,
                      [`state_old`]: stateCodeDataOld
                    })
                  }
                }
              }, 200)
            }
          }
        })
      } catch (e) {
        console.error('Error processing edit data:', e)
        this.ruleEditData = this.editRuleData
      }
    }
  }

  selectManufacturingYear(): Promise<void> {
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

      console.log(this.matchedFields, optionIndexOld, 'index')
      console.log(this.manufacturingYears, 'manufacturing*****************')

      resolve() // ✅ Resolved after setting years
    })
  }

  onOptionSelected(event: any, keyName: any) {
    console.log('Option selected:', event, keyName)
  }

  initializeForm() {
    console.log('Initializing form')
    this.getFormFields().then(() => {
      console.log('Form fields received:', this.fieldArr)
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

  updateFormWithEditData() {
    if (!this.formInitialized || !this.fieldsLoaded || !this.ruleEditData) {
      console.warn('Cannot update form: not initialized or no edit data')
      return
    }

    console.log('Updating form with edit data:', this.ruleEditData)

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

          // // Get endorsement types
          // this.nextStep().then(() => {
          //   // Set the endorsement type if available
          //   if (this.ruleEditData.endorsement_type) {
          //     const matchingEndorsement = this.endorsementType.find(
          //       (type: any) => type.type === this.ruleEditData.endorsement_type
          //     );

          //     if (matchingEndorsement) {
          //       this.form_I.patchValue({
          //         selectedEndorse: matchingEndorsement.id
          //       });

          //       // Trigger endorsement fields setup
          //       this.endorsnextStep();

          //       // Set the field values after fields are added
          //       if (this.ruleEditData.data) {
          //         Object.keys(this.ruleEditData.data).forEach(key => {
          //           const oldValue = this.ruleEditData.data[key].old;
          //           const newValue = this.ruleEditData.data[key].new;

          //           // Set both old and new values
          //           this.form_I.patchValue({
          //             [`${key}_old`]: oldValue,
          //             [key]: newValue
          //           });
          //         });
          //       }
          //     }
          //   }
          // });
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

    console.log('Form after update:', this.form_I.value)
  }

  get formControls() {
    return this.form_I.controls
  }

  createForm() {
    const formGroup: Record<string, any> = {} // Explicitly define the type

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

      formGroup[field.keyName] = ['', validators]
    })
    this.visibleFields = this.fieldArr.filter((f: any) => f.keyName !== 'remark');
    this.remarkField = this.fieldArr.filter((f: any) => f.keyName === 'remark');
    this.form_I = this.formBuilder.group(formGroup)
  }

  nextStep(): Promise<void> {
    console.log('Next step clicked', this.form_I.value)
    return new Promise(resolve => {
      let postData = {}
      this.api.IsLoading()
      this.api
        .HttpPost(
          'v1/bpm/getFilters',
          postData,
          '/endorsement/raise-endorsement'
        )
        .then(
          (result: any) => {
            this.api.HideLoading()
            if (result['status'] == 'success') {
              console.log(
                'Form fields received  from filter to endorsement Type:',
                result['EndorsementTypes']
              )
              this.endorsementType = result['data']['EndorsementTypes']
              // this.financerData = result['data']['FinancerData']['bank'].map((x: any, index: any) => {
              //   return { id: x.financerId, name: x.financer }
              // });
              console.log(
                this.endorsementType,
                '(((((((((((_______________))))))))))))))))))))'
              )
              // this.getBank()
              // this.setSelectedBank()
              // this.searchBank()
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
    // if (this.form_I.get('selectedPolicy')?.valid) {
    //   console.log("Selected Policy:", this.form_I.value.selectedPolicy);

    //   // Proceed to the next step
    // }
  }

  async endorsnextStep() {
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
    console.log(this.form_I.value, ' value ')

    this.selectEndors = selectedEndorse
    console.log(
      this.selectEndors,
      this.selectPolicy,
      '{{{{{{{{{{{{}}}}}}}}}}}}}}}}}}}}}}'
    )

    if (selectedEndorse) {
      const endorsementField = this.endorsementType.find(
        (value: any) => value.id === selectedEndorse
      )

      if (endorsementField) {
        this.endorsementFields =
          endorsementField.required_fields.text_fields || []
        this.endorsementOtherDoc =
          endorsementField.required_fields.file_fields || []

        console.log(this.endorsementFields, 'endorsement Fields')
        console.log(this.endorsementFieldsForm, 'endorsement Fields Form')

        // Get the existing form controls
        const formGroup = this.form_I.controls
        // Store matched fields in a new variable
        this.matchedFields = this.endorsementFieldsForm.filter(
          (formField: any) => this.endorsementFields.includes(formField.keyName)
        )
        console.log(this.matchedFields, 'Matched Fields')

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
        console.log(this.matchedFieldsdoc, 'matchedFieldsdoc')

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
          this.getBank()
          this.setSelectedBank()

          // this.searchBank()
        } else if (endorsementField.type == 'Make Model Endorsement') {
          await this.getMake()
          const makeDataCurrent = this.mmvData['make'].find(
            (item: any) => item.make === this.selectPolicy['mmvData']['make']
          )
          this.selectedMakeIdOld = makeDataCurrent.makeId
          await this.getModel(makeDataCurrent.makeId, 'make_old')
          const modelDataCurrent = this.mmvData['model'].find(
            (item: any) => item.model === this.selectPolicy['mmvData']['model']
          )
          await this.getVariant(modelDataCurrent.modelId, 'model_old')
          const variantDataCurrent = this.mmvData['variant'].find(
            (item: any) =>
              item.variant === this.selectPolicy['mmvData']['variant']
          )
          this.form_I.patchValue({
            make_old: makeDataCurrent,
            model_old: modelDataCurrent,
            variant_old: variantDataCurrent
          })
          console.log(endorsementField.type, 'endorsementField.type')
          // this.getMake()
          // this.getModel()
          // this.getVariant()
        } else if (endorsementField.type == 'Salutation Endorsement') {
        } else if (endorsementField.type == 'Nominee Endorsement') {
          // this.nomineeSelect()
        } else if (endorsementField.type == 'RTO Endorsement') {
          console.log(endorsementField.type, 'endorsementField.type')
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
          console.log(this.selectPolicy, 'manufactions matchedFields}}}}}}}}}')
          const findSelectedCurrentMFGYear = this.matchedFields[2][
            'option'
          ].find((x: any) => x.name == this.selectPolicy.manufacture_year)
          console.log(findSelectedCurrentMFGYear, 'selectedCurrentMFGYear')
          this.form_I.patchValue({
            manufacturing_year_old: findSelectedCurrentMFGYear
          })
        } else if (endorsementField.type == 'Mobile Number Endorsement') {
          this.form_I.patchValue({
            mobile_number_old: selectedPolicy.customer_mobile_no
          })
        } else if (endorsementField.type == 'Address Endorsement') {
          // await this.getPinCode()
          console.log(this.pinCodeArr, '(pincode in endorsement)')

          // const pinCodeFind = this.pinCodes['Pin_Code'].find(
          //   (item: any) => item.Pin_Code === this.selectPolicy['Pincode']['Pin_Code']
          // )
          // console.log(pinCodeFind,"pincode");
        }
      }
    }

    // this.createForm()
    console.log(this.form_I.value, 'Updated Form Values')
  }

  searchClick(): Promise<void> {
    console.log('search click')

    const searchvalueData = this.form_I.get('searchValue')?.value
    console.log(searchvalueData, 'search value')
    return new Promise(resolve => {
      const postData = {
        search: searchvalueData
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
              console.log(
                'Form fields received from business login in srData:',
                result['data']['srData']
              )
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

  getPolicySearch(): Promise<void> {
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
              console.log(
                'Form fields received from business login :',
                result['data']['data']
              )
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

  getFormFields(): Promise<void> {
    return new Promise(resolve => {
      let postData = {}
      this.api.IsLoading()
      this.api
        .HttpPost('v1/bpm/accounts/fields', postData, '/accounts/add')
        .then(
          (result: any) => {
            this.api.HideLoading()
            if (result['status'] == 'success') {
              console.log(
                'Form fields received from endorsement fields:',
                result['data']['data']
              )
              this.fieldArr = result['data']['data'].map((x: any) => {
                if (x.type == 'file') {
                  return { ...x, inputType: 'file' }
                } else if (x.keyName == 'payout_release_duration') {
                  return { ...x, inputType: 'dateDuration' }
                }
                return x
              })
              // this.endorsementFieldsForm = result['data']['data']
              // this.endorsnextStep()
              this.createForm()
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
  parseDDMMYYYY(dateStr: string): Date {
    const [day, month, year] = dateStr.split('/').map(Number);
    return new Date(year, month - 1, day);
  }

  BlockedDates(): Promise<void> {
    return new Promise(resolve => {
      const postData = {
        cp: this.cpId
      }

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/getFilters', postData, 'accounts/add').then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            const dateRanges = result.data.blockedDates
            this.cpBankDetails = result.data.cpBank
            const branchNames = this.cpBankDetails.map((bank: any) => { return { accountNo: bank.accountNo, pan_no: bank.pan_no } });
            console.log(this.cpBankDetails, " bank data");

            const optionIndex = this.fieldArr.findIndex(
              (item: any) => item.keyName === 'cp_bank'
            )
            if (optionIndex !== -1) {
              this.fieldArr[optionIndex]['option'] =
                branchNames
            }
            console.log(
              this.fieldArr,
              optionIndex,
              this.cpBankDetails,
              branchNames,
              'in make option and matchedFields'
            )
            const parsedRanges = dateRanges.map((rangeStr: string) => {
              const [startStr, endStr] = rangeStr
                .replace(/'/g, '') // remove single quotes
                .split(' - ')
                .map(s => s.trim());

              const startDate = this.parseDDMMYYYY(startStr);
              const endDate = this.parseDDMMYYYY(endStr);

              startDate.setHours(0, 0, 0, 0);
              endDate.setHours(0, 0, 0, 0);

              return { startDate, endDate };
            });
            this.blockedDateRanges[this.cpId] = parsedRanges
            this.createForm()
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

  getFirm(): Promise<void> {
    return new Promise(resolve => {
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/getFirm', {}).then(
        (result: any) => {
          this.api.HideLoading()
          if (result['status'] == 'success') {
            console.log('result::::', result['data']['firm'])
            const findFirmFieldIndex = this.fieldArr.findIndex((item: any) => {
              return item.keyName == 'firm'
            })
            this.fieldArr[findFirmFieldIndex]['option'] = result['data'][
              'firm'
            ].map((item: any) => {
              return { name: item.firm_name, id: item.id, ...item }
            })
            const findTdsIndex = this.fieldArr.findIndex((item: any) => {
              return item.keyName == 'tds_percentage'
            })
            // this.form_I.patchValue({
            //   tds: result['data']['firm'][0].id
            // })  // ye code jab select firm hoga na tab ye code use me lena h
            this.fieldArr[findTdsIndex]['option'] = result['data']['firm'].map(
              (item: any) => {
                return { name: item.tds_percentage, id: item.id, ...item }
              }
            )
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
  getBank() {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getBank', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.financerData = result['data']['bank'].map((x: any) => {
            return { id: x.financerId, name: x.financer }
          })

          const optionIndexNew = this.matchedFields.findIndex((item: any) => {
            return item.keyName == 'finencer_name'
          })
          this.matchedFields[optionIndexNew]['option'] = this.financerData

          const optionIndexOld = this.matchedFields.findIndex((item: any) => {
            return item.keyName == 'finencer_name_old'
          })
          this.matchedFields[optionIndexOld]['option'] = this.financerData
          console.log(this.matchedFields, optionIndexOld, 'index')

          this.banksAr = [...this.banksAr, ...this.financerData]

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

  setSelectedBank() {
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

  debounce(func: (...args: any[]) => void, wait: number) {
    let timeout: any
    return (...args: any[]) => {
      clearTimeout(timeout)
      timeout = setTimeout(() => {
        func(...args)
      }, wait)
    }
  }

  searchBank(e: any, keyName: any) {
    this.searchTextMap[keyName] = e
    console.log('searchBank', e, keyName, `e ${e}`)
    if (
      (keyName === 'finencer_name' || keyName === 'finencer_name_old') &&
      e !== ''
    ) {
      this.debouncedFetchFinancerData(e, keyName)
    }
  }

  fetchFinancerData(e: any, keyName: any) {
    let postData = {
      search: e
    }
    console.log(postData, keyName, 'searchBank postData')

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getBank', postData).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.financerData = result['data']['bank'].map((x: any) => {
            return { id: x.financerId, name: x.financer }
          })

          if (keyName == 'finencer_name') {
            const optionIndexNew = this.matchedFields.findIndex(
              (item: any) => item.keyName === 'finencer_name'
            )
            if (optionIndexNew !== -1)
              this.matchedFields[optionIndexNew]['option'] = this.financerData
            // this.banksAr = [...this.banksAr, ...this.financerData];
          } else if (keyName === 'finencer_name_old') {
            const optionIndexOld = this.matchedFields.findIndex(
              (item: any) => item.keyName === 'finencer_name_old'
            )
            if (optionIndexOld !== -1)
              this.matchedFields[optionIndexOld]['option'] = this.financerData
            // this.banksAr = [...this.banksAr, ...this.financerData];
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

    console.log('this.banksAr', this.banksAr, this.matchedFields)
  }

  handelSearchFinencer = (searchKey: any, keyName: any): Promise<void> => {
    return new Promise((resolve, reject) => {
      const postData = { search: searchKey }
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/getBank', postData).then(
        (result: any) => {
          this.api.HideLoading()
          if (result['status'] === 'success') {
            const newFinencerData = result['data']['bank'].map((x: any) => ({
              id: x.financerId,
              name: x.financer
            }))
            this.financerData = [...this.financerData, ...newFinencerData]
            console.log(this.financerData, '{{{{{{{{{{{{{{{{{{')

            const index = this.matchedFields.findIndex(
              (item: any) => item.keyName === keyName
            )
            if (index !== -1) {
              this.matchedFields[index]['option'] = newFinencerData
            }

            resolve() // ✅ Resolves only after everything is done
          } else {
            this.api.toast('warning', result['message'])
            reject() // Fail case
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
          reject() //  API error
        }
      )
    })
  }

  onBankChange(event: any) {
    console.log('Selected Bank ID:', event.value)
    this.selectedBank =
      this.banksAr.find((b: any) => b.financerId === event.value) || null
  }

  getMake(): Promise<void> {
    this.mmvData['make'] = []
    this.mmvData['model'] = []
    this.mmvData['variant'] = []

    this.form_I.get('make')?.setValue(null)
    this.form_I.get('model')?.setValue(null)
    this.form_I.get('variant')?.setValue(null)

    this.form_I.get('make')?.updateValueAndValidity()
    this.form_I.get('model')?.updateValueAndValidity()
    this.form_I.get('variant')?.updateValueAndValidity()

    console.log(this.selectPolicy, 'selected policy in make')

    let postData: any = {}

    if (this.isEdit) {
      postData = {
        vehicleType: this.editRuleData?.product
        // class: this.editRuleData?.class || '> 75 CC and <= 150 CC'
      }
    } else {
      postData = {
        vehicleType: this.selectPolicy.product,
        class: this.selectPolicy.class
      }
    }

    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost('v1/bpm/getAllMakeData', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] === 'success') {
            this.mmvData['make'] = result['data'].map((x: any) => ({
              name: x['make'],
              id: x['makeId'],
              ...x
            }))

            console.log(this.mmvData, 'mmvdata first')

            const optionIndexNew = this.matchedFields.findIndex(
              (item: any) => item.keyName === 'make'
            )
            if (optionIndexNew !== -1) {
              this.matchedFields[optionIndexNew]['option'] =
                this.mmvData['make']
            }

            const optionIndexOld = this.matchedFields.findIndex(
              (item: any) => item.keyName === 'make_old'
            )
            if (optionIndexOld !== -1) {
              this.matchedFields[optionIndexOld]['option'] =
                this.mmvData['make']
            }

            console.log(
              optionIndexOld,
              this.matchedFields,
              'in make option and matchedFields'
            )

            resolve() //  Done
          } else {
            this.api.toast('warning', result['message'])
            reject(new Error(result['message']))
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
          reject(err)
        }
      )
    })
  }

  getModel(id: any, keyName: any): Promise<void> {
    this.mmvData['variant'] = []

    // const selectedPolicy = this.policyData.find(
    //   (value: any) =>
    //     value.id === this.form_I.value.selectedPolicy ||
    //     value.policy_no === this.form_I.value.selectedPolicy
    // );

    let postData = {}
    if (this.isEdit) {
      postData = {
        vehicleType: this.editRuleData?.product,
        makeId: id
      }
    } else {
      postData = {
        vehicleType: this.selectPolicy.product,
        makeId: id
      }
    }

    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost('v1/bpm/getAllModelData', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] === 'success') {
            this.mmvData['model'] = result['data'].map((x: any) => {
              return {
                name: x['model'],
                id: x['modelId'],
                ...x
              }
            })

            console.log(this.mmvData, 'mmvdata')

            if (keyName === 'make') {
              const optionIndexNew = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'model'
              )
              if (optionIndexNew !== -1) {
                this.matchedFields[optionIndexNew]['option'] =
                  this.mmvData['model']
              }
            } else if (keyName === 'make_old') {
              const optionIndexOld = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'model_old'
              )
              if (optionIndexOld !== -1) {
                this.matchedFields[optionIndexOld]['option'] =
                  this.mmvData['model']
              }
            }

            resolve() // Done successfully
          } else {
            this.api.toast('warning', result['message'])
            reject(new Error(result['message']))
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
          reject(err)
        }
      )
    })
  }

  getVariant(id: any, keyName: any): Promise<void> {
    // const selectedPolicy = this.policyData.find(
    //   (value: any) =>
    //     value.id === this.form_I.value.selectedPolicy ||
    //     value.policy_no === this.form_I.value.selectedPolicy
    // );

    let postData: any = {
      makeId:
        keyName === 'model' ? this.selectedMakeIdNew : this.selectedMakeIdOld,
      modelId: id
    }
    if (this.isEdit) {
      postData = {
        ...postData,
        vehicleType: this.editRuleData?.product
      }
    } else
      postData = {
        ...postData,
        vehicleType: this.selectPolicy.product
      }

    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost('v1/bpm/getAllVariantData', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] === 'success') {
            this.mmvData['variant'] = result['data'].map((x: any) => ({
              name: x['variant'],
              id: x['variantId'],
              ...x
            }))

            console.log(this.mmvData, 'mmvdata')

            if (keyName === 'model') {
              const optionIndexNew = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'variant'
              )
              if (optionIndexNew !== -1) {
                this.matchedFields[optionIndexNew]['option'] =
                  this.mmvData['variant']
              }
            } else if (keyName === 'model_old') {
              const optionIndexOld = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'variant_old'
              )
              if (optionIndexOld !== -1) {
                this.matchedFields[optionIndexOld]['option'] =
                  this.mmvData['variant']
              }
            }

            resolve() // success
          } else {
            this.api.toast('warning', result['message'])
            reject(new Error(result['message']))
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
          reject(err)
        }
      )
    })
  }

  getOptionChange(e: any, keyName: any) {
    console.log(e, 'event value')
    if (keyName == 'firm') {
      const tdsPercentage = e.value.tds_percentage
      const tdsAmount = (tdsPercentage / 100) * this.form_I.get('payout')?.value
      const paidAmount = this.form_I.get('payout')?.value - tdsAmount
      this.form_I.patchValue({
        tds_percentage: e.value.tds_percentage,
        tds_amount: tdsAmount,
        paid_amount: paidAmount
      })
    }
  }

  onPayOutChange(event: any, keyName: any) {
    console.log(event.target.value, 'event value', keyName)
    // 1. First sanitize the input properly based on keyName
    this.sanitizeInput(event, keyName)

    if (keyName == 'payout') {
      const tdsPercentage = this.form_I.get('tds_percentage')?.value
      const tdsAmount = (tdsPercentage / 100) * event.target.value
      const paidAmount = event.target.value - tdsAmount
      console.log(tdsPercentage, 'tdsPercentage', tdsAmount, 'tdsAmount')
      console.log(this.form_I, 'form !')
      this.form_I.patchValue({
        // tds_percentage:tdsPercentage,
        tds_amount: tdsAmount,
        paid_amount: paidAmount
      })
    }
  }

  addDocField(): void {
    const otherDocs = 'otherDocs_' + Number(this.allOtherDocs.length + 1)

    this.allOtherDocs.push(otherDocs)
  }

  removeDocField(): void {
    if (this.allOtherDocs.length > 0) {
      this.allOtherDocs.pop()
    }
  }

  clearFileControl(formName: string) {
    const control = this.form_I.get(formName)
    if (control) control.setValue('')
  }

  async UploadDocss(event: any, formName: any, type: any) {
    this.selectedFiles = event.target.files[0]
    if (event.target.files && this.selectedFiles) {
      const str = this.selectedFiles.name
      const ar = str.split('.')
      const ext = ar[ar.length - 1].toLowerCase()

      // Define allowed extensions based on formName
      const isMIS = formName === 'mis';
      const allowedExtensions = isMIS ? ['xls', 'xlsx', 'csv', 'xlsm', 'xlsb', 'ods'] : ['png', 'jpeg', 'jpg', 'pdf'];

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
            console.log(encryptedString, 'encryptedString')
            if (encryptedString != '') {
              if (type == 'other') {
                this.otherDocPayload.push(encryptedString)
              } else {
                this.encryptedDoc.push({ [formName]: encryptedString })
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

  close(data?: any) {
    console.log('Closing drawer')
    this.resetForm()
    if (this.user_type == 1 || this.user_type == 3) {
      this.router.navigate(['/payout/new-release'])
    } else {
      this.router.navigate(['/payout/new-release'])
    }

    // Emit to parent
    this.closeDrawer.emit(data)
  }

  transformData(formData: Record<string, any>) {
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
  onEnterKey(event: any): void {
    event.preventDefault() // prevent form submission
    if (this.formControls['searchValue']?.value && !this.showSubmitButton) {
      this.searchClick()
    }
  }

  formatDateToCustomString(date: string | Date): string {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`; // <-- Corrected to dd/mm/yyyy
  }

  submitForm1() {
    console.log('FormControl:------------', this.form_I.value)
    console.log('encryptedDoc:---------', this.encryptedDoc)

    this.isSubmitted_I = true

    if (this.form_I.invalid) {
      this.api.toast('warning', 'Please fill in all required fields')
      return
    }

    this.api.IsLoading()
    const formData = this.form_I.value
    console.log(formData.data, 'formData')

    if (
      formData.payout_release_duration?.startDate &&
      formData.payout_release_duration?.endDate
    ) {
      const rawStart = formData.payout_release_duration.startDate.startOf('day').toDate();
      const rawEnd = formData.payout_release_duration.endDate.startOf('day').toDate();

      rawStart.setUTCHours(0, 0, 0, 0);
      rawEnd.setUTCHours(0, 0, 0, 0);

      const start = this.formatDateToCustomString(rawStart);
      const end = this.formatDateToCustomString(rawEnd);
      formData.payout_release_duration = `'${start}' - '${end}'`;
    }

    const selectedBank = this.form_I.get('cp_bank')?.value;  // This is { accountNo, pan_no }

    if (selectedBank && selectedBank.accountNo && selectedBank.pan_no !== undefined) {
      const matchedBank = this.cpBankDetails.find((bank: any) =>
        bank.accountNo === selectedBank.accountNo &&
        bank.pan_no === selectedBank.pan_no
      );

      if (matchedBank) {
        formData.cp_bank = matchedBank;
      } 
    }

    let finalData: any = {
      ...formData,
      cp: this.cpId,
      firm: this.form_I.get('firm')?.value.firm_name,
      // cp_bank:matchedBanks
    }
    this.encryptedDoc.forEach((item: any) => {
      const keys = Object.keys(item)
      finalData[keys[0]] = item[keys[0]]
    })

    console.log('Final data:', finalData)

    if (this.isEdit) {
      finalData = {
        ...finalData,
        id: this.ruleEditData.id
      }
    }

    const url = this.isEdit
      ? 'v1/bpm/accounts/createPayoutRealese'
      : 'v1/bpm/accounts/createPayoutRealese'
    this.api.HttpPost(url, finalData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          const agentId = this.form_I.get('agent_id')?.value
          const [startStr, endStr] = finalData.payout_release_duration
            .replace(/'/g, '')
            .split(' - ')
          // const startDate = new Date(startStr)
          // const endDate = new Date(endStr)

          if (agentId) {
            if (!this.blockedDateRanges[agentId]) {
              this.blockedDateRanges[agentId] = []
            }
            this.blockedDateRanges[agentId].push({
              startDate: new Date(startStr),
              endDate: new Date(endStr)
            })
          }
          this.api.toast('success', result['data']['message'])
          this.close({ success: true })
        } else {
          this.api.toast('warning', result['data']['message'])
        }
      },
      err => {
        console.log('Error:', err)
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }
}
