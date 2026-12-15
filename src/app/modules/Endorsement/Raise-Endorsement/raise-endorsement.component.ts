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
import * as CryptoJS from 'crypto-js'
import moment from 'moment'
import { Router } from '@angular/router'

@Component({
  selector: 'raise-endorsement',
  templateUrl: './raise-endorsement.component.html',
  styleUrls: ['./raise-endorsement.component.css']
})
export class RaiseEndorsementComponent implements OnInit {
  @Input() isDrawerOpen: boolean = true
  @Input() formType: any
  @Input() editRuleData: any
  @Input() isEditMode: boolean = false
  @Output() closeDrawer = new EventEmitter<any>()

  form_I: FormGroup
  isSubmitted_I = false
  searchTxt: string = ''
  fieldArr: any = []
  vehicleType: any = ''
  maxDate: Date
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
  selectedPinCodeId:any =null
  selectedPinCode:any = null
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
  pdfDoc: any
  documentsData: any = []

  salutation = [
    { id: 1, name: 'Mr' },
    { id: 2, name: 'Miss' },
    { id: 3, name: 'Mrs' },
    { id: 4, name: 'Ms' },
    { id: 5, name: 'Dr' },
    { id: 6, name: 'Prof' }
  ]

  nomineeRelation = [
    { id: 1, name: 'Father' },
    { id: 2, name: 'Mother' },
    { id: 3, name: 'Spouse' },
    { id: 4, name: 'Son' },
    { id: 5, name: 'Daughter' },
    { id: 6, name: 'Brother' },
    { id: 7, name: 'Sister' },
    { id: 8, name: 'Grandfather' },
    { id: 9, name: 'Grandmother' },
    { id: 10, name: 'Uncle' },
    { id: 11, name: 'Aunt' },
    { id: 12, name: 'Nephew' },
    { id: 13, name: 'Niece' },
    { id: 14, name: 'Friend' },
    { id: 15, name: 'Other' }
  ]

  searchTypes = [
    { id: 1, name: 'Customer Name' },
    { id: 2, name: 'Vehicle Number' },
    { id: 3, name: 'Policy Number' }
  ]
  selectedSearchType: number | null = null
  searchValue: string = ''
  isSearching: boolean = false
  searchResults: any[] = []
  user_type: any

  constructor(
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router
  ) {
    this.maxDate = new Date()

    this.debouncedFetchFinancerData = this.debounce(
      this.fetchFinancerData.bind(this),
      500
    )
    this.debounceFetchPinCodeData = this.debounce(
      this.getPinCode.bind(this),
      500
    )

    // Initialize with basic fields
    this.form_I = this.formBuilder.group({
      searchValue: ['', Validators.required],
      selectedPolicy: ['', Validators.required],
      selectedEndorse: ['', Validators.required]
    })
  }

  ngOnChanges(changes: SimpleChanges) {
    console.log('ngOnChanges triggered', changes)
    this.resetForm()
    this.form_I = this.formBuilder.group({
      searchValue: [''],
      selectedPolicy: ['', Validators.required],
      selectedEndorse: ['', Validators.required]
    })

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
    // this.selectPolicy = {}
    this.searchValue = ''
    this.matchedFieldsCurrent = []
    this.matchedFieldsNew = []
  }

  ngOnInit() {
    console.log('****Documents******', this.editRuleData)
    this.user_type = this.api.GetUserData('Type')
    console.log('ngOnInit called')
    // this.selectManufacturingYear()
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
              console.log(this.ruleEditData, 'this.ruleEditData   in edit')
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

                  if (
                    this.ruleEditData['endorsement_type'] === 'Salutation Endorsement') {
                    const SalutationDataName = this.salutation.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['data']['salution']['new']['name']
                    )
                    const SalutationDataOld = this.salutation.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['data']['salution']['old']['name']
                    )
                    // const docDataInvoice = {label: 'Invoice', value: this.editRuleData['invoice'], keyName: 'invoice' }
                    // const docDataAadharFront = {label: 'Aadhar Front', value: this.editRuleData['customer_aadhar_front'], keyName: 'customer_aadhar_front' }
                    // const docDataAadharback = {label: 'Aadhar Back', value: this.editRuleData['customer_aadhar_back'], keyName: 'customer_aadhar_back' }
                    // const docDataAadharFront = this.editRuleData['customer_aadhar_back']
                    // const docDataAadharback = this.editRuleData['customer_aadhar_front']
                    // console.log(SalutationDataName,SalutationDataOld,docDataInvoice,docDataAadharback,docDataAadharFront,' SalutationData'
                    // )
                    // this.documentsData.push(docDataInvoice, docDataAadharback, docDataAadharFront)
                    console.log(this.form_I, "vashndgfajhsgfdhashdgfahsfdhf");


                    this.form_I.patchValue({
                      ['salution']: SalutationDataName,
                      [`salution_old`]: SalutationDataOld,
                      // ['invoice']:docDataInvoice,
                      // ['customer_aadhar_front']:docDataAadharFront,
                      // ['customer_aadhar_back']:docDataAadharback,
                    })
                  }

                  if (
                    this.ruleEditData['endorsement_type'] ===
                    'Manufacturing Year Endorsement'
                  ) {
                    console.log('*****************')
                    const manufacturingYearNew = this.manufacturingYears.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['data']['manufacturing_year']['new'][
                        'name'
                        ]
                    )
                    const manufacturingYearOld = this.manufacturingYears.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['data']['manufacturing_year']['old'][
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

                    const nomineeDataName = this.nomineeRelation.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['data']['nominee_relation']['new'][
                        'name'
                        ]
                    )
                    const nomineeDataOld = this.nomineeRelation.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['data']['nominee_relation']['old'][
                        'name'
                        ]
                    )
                    console.log(nomineeDataName, nomineeDataOld, ' nomineeData')

                    this.form_I.patchValue({
                      ['nominee_relation']: nomineeDataName,
                      [`nominee_relation_old`]: nomineeDataOld
                    })
                    this.form_I.patchValue({
                      ['nominee_name']: this.ruleEditData['data']['data'][
                        'nominee_name'
                      ]['new'],
                      [`nominee_name_old`]: this.ruleEditData['data']['data'][
                        'nominee_name'
                      ]['old']
                    })
                    this.form_I.patchValue({
                      ['nominee_age']: this.ruleEditData['data']['data'][
                        'nominee_age'
                      ]['new'],
                      [`nominee_age_old`]: this.ruleEditData['data']['data'][
                        'nominee_age'
                      ]['old']
                    })
                    this.form_I.patchValue({
                      ['nominee_dob']: this.ruleEditData['data']['data'][
                        'nominee_dob'
                      ]['new'],
                      [`nominee_dob_old`]: this.ruleEditData['data']['data'][
                        'nominee_dob'
                      ]['old']
                    })
                  }

                  if (
                    this.ruleEditData['endorsement_type'] === 'RTO Endorsement'
                  ) {
                    console.log('*****************')
                    await this.getRTO()
                    console.log(this.rtoData, 'data')

                    const rtoCodeNew = this.rtoData.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['data']['rto_code']['new']['name']
                    )
                    const rtoCodeOld = this.rtoData.find(
                      (item: any) =>
                        item.name ===
                        this.editRuleData['data']['data']['rto_code']['old']
                    )

                    console.log(rtoCodeNew, rtoCodeOld, ' rtoCodeNew')

                    this.form_I.patchValue({
                      ['rto_code']: rtoCodeNew,
                      [`rto_code_old`]: rtoCodeOld['name']
                    })
                    // this.rtoCodeIdNew = rtoCodeNew.stateId
                    // this.rtoCodeIdold = rtoCodeOld.stateId

                    // await this.getDistrict(rtoCodeNew.stateId, 'rto_code')
                    // console.log(this.districtAr, '*********')

                    // const districtNameNew = this.districtAr.find(
                    //   (item: any) =>
                    //     item.name ===
                    //     this.editRuleData['data']['district_name']['new'][
                    //       'name'
                    //     ]
                    // )
                    // await this.getDistrict(rtoCodeOld.stateId, 'rto_code_old')
                    // const districtNameOld = this.districtAr.find(
                    //   (item: any) =>
                    //     item.name ===
                    //     this.editRuleData['data']['district_name']['old'][
                    //       'name'
                    //     ]
                    // )
                    // console.log(
                    //   districtNameNew,
                    //   districtNameOld,
                    //   ' districtNameNew'
                    // )

                    this.form_I.patchValue({
                      ['city']: rtoCodeNew['registered_city_name'],
                      [`city_old`]: rtoCodeOld['registered_city_name']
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
                        this.editRuleData['data']['data']['make']['new']['makeId']
                    )
                    const makeDataOld = this.mmvData['make'].find(
                      (item: any) =>
                        item.id ===
                        this.editRuleData['data']['data']['make']['old']['makeId']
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
                        this.editRuleData['data']['data']['model']['new']['id']
                    )
                    await this.getModel(makeDataOld.id, 'make_old')
                    const modelDataOld = this.mmvData['model'].find(
                      (item: any) =>
                        item.id ===
                        this.editRuleData['data']['data']['model']['old']['id']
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
                        this.editRuleData['data']['data']['variant']['new']['id']
                    )
                    await this.getVariant(modelDataOld.id, 'model_old')
                    const variantDataOld = this.mmvData['variant'].find(
                      (item: any) =>
                        item.id ===
                        this.editRuleData['data']['data']['variant']['old']['id']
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
                    console.log(this.editRuleData['data'], 'data');
                    console.log(
                      this.editRuleData['data']['data']['finencer_name']['new'],
                      'this run rule edit data'
                    )
                    const search_1 = this.editRuleData['data']['data']['finencer_name'][
                      'new'
                    ]['name'].substring(0, 4)
                    const search_2 = this.editRuleData['data']['data']['finencer_name'][
                      'old'
                    ]['name'].substring(0, 4)
                    await this.handelSearchFinencer(search_1, 'finencer_name')

                    const optionIndexNew = this.matchedFields.findIndex(
                      (item: any) => item.keyName === 'finencer_name'
                    )

                    // console.log(optionIndexNew, optionIndexOld, '++++++++++++')
                    // console.log(
                    //   this.financerData,
                    //   "this.matchedFields[optionIndexNew]['option']"
                    // )

                    const findFinancerName = this.matchedFields[optionIndexNew]['option'].find(
                      (x: any) =>
                        x.name ===
                        this.ruleEditData['data']['data']['finencer_name']['new'][
                        'name'
                        ]
                    )


                    await this.handelSearchFinencer(
                      search_2,
                      'finencer_name_old'
                    )
                    const optionIndexOld = this.matchedFields.findIndex(
                      (item: any) => item.keyName === 'finencer_name_old'
                    )
                    const findOldFinancerName = this.matchedFields[optionIndexOld]['option'].find(
                      (x: any) =>
                        x.name ===
                        this.ruleEditData['data']['data']['finencer_name']['old'][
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

                    await this.getPinCode()
                    console.log(
                      this.pinCodeArr,
                      'dataaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
                    )

                    const pinCodeDataNew = this.pinCodeArr.find(
                      (item: any) =>
                        item.Pin_Code ===
                        this.editRuleData['data']['data']['pincode']['new']['Pin_Code']
                    )
                    const pinCodeDataOld = this.pinCodeArr.find(
                      (item: any) =>
                        item.Pin_Code ===
                        this.editRuleData['data']['data']['pincode']['old']['Pin_Code']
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
                    this.form_I.patchValue({
                      ['address_line_1']: this.ruleEditData['data']['data']['address_line_1']['new'],
                      [`address_line_1_old`]: this.ruleEditData['data']['data']['address_line_1']['old'],
                      ['address_line_2']: this.ruleEditData['data']['data']['address_line_2']['new'],
                      [`address_line_2_old`]: this.ruleEditData['data']['data']['address_line_2']['old'],
                      ['address_line_3']: this.ruleEditData['data']['data']['address_line_3']['new'],
                      [`address_line_3_old`]: this.ruleEditData['data']['data']['address_line_3']['old']
                    })
                  }
                  if (
                    this.ruleEditData['endorsement_type'] === 'Name Transfer') {
                    console.log('________address_________', this.editRuleData)
                    const userNameData = this.editRuleData['data']['data']['user_name']
                    this.form_I.patchValue({
                      ['user_name']: userNameData['new'],
                      [`user_name_old`]: userNameData['old'],
                    })
                    this.form_I.patchValue({
                      ['address_line_1']: this.ruleEditData['data']['data']['address_line_1']['new'],
                      [`address_line_1_old`]: this.ruleEditData['data']['data']['address_line_1']['old'],
                      ['address_line_2']: this.ruleEditData['data']['data']['address_line_2']['new'],
                      [`address_line_2_old`]: this.ruleEditData['data']['data']['address_line_2']['old'],
                      ['address_line_3']: this.ruleEditData['data']['data']['address_line_3']['new'],
                      [`address_line_3_old`]: this.ruleEditData['data']['data']['address_line_3']['old']
                    })

                    await this.getPinCode()

                    const pinCodeDataNew = this.pinCodeArr.find(
                      (item: any) =>
                        item.Pin_Code ===
                        this.editRuleData['data']['data']['pincode']['new']['Pin_Code']
                    )
                    const pinCodeDataOld = this.pinCodeArr.find(
                      (item: any) =>
                        item.Pin_Code ===
                        this.editRuleData['data']['data']['pincode']['old']['Pin_Code']
                    )
                    const stateDataNew = pinCodeDataNew.State
                    const stateCodeDataOld = pinCodeDataOld.State
                    const cityDataNew = pinCodeDataNew.City
                    const cityCodeDataOld = pinCodeDataOld.City
                    this.form_I.patchValue({
                      ['pincode']: pinCodeDataNew,
                      [`pincode_old`]: pinCodeDataOld,
                      ['city']: cityDataNew,
                      [`city_old`]: cityCodeDataOld,
                      ['state']: stateDataNew,
                      [`state_old`]: stateCodeDataOld
                    })

                  }
                  if (
                    this.ruleEditData['endorsement_type'] ===
                    'Name Endorsement'
                  ) {
                    const userNameData = this.editRuleData['data']['data']['user_name']

                    this.form_I.patchValue({
                      ['user_name']: userNameData['new'],
                      [`user_name_old`]: userNameData['old']
                    })
                  }
                  if (this.ruleEditData['endorsement_type'] === 'CC Endorsement') {
                    const ccData = this.editRuleData['data']['data']['cc']
                    this.form_I.patchValue({
                      ['cc']: ccData['new'],
                      [`cc_old`]: ccData['old']
                    })
                  }
                  if (this.ruleEditData['endorsement_type'] === 'Mobile Number Endorsement') {
                    const mobileData = this.editRuleData['data']['data']['mobile_number']
                    this.form_I.patchValue({
                      ['mobile_number']: mobileData['new'],
                      [`mobile_number_old`]: mobileData['old']
                    })
                  }
                  if (this.ruleEditData['endorsement_type'] === 'IDV Endorsement') {
                    const idvData = this.editRuleData['data']['data']['idv']
                    this.form_I.patchValue({
                      ['idv']: idvData['new'],
                      [`idv_old`]: idvData['old']
                    })
                  }
                  if (this.ruleEditData['endorsement_type'] === 'Chassis and Engine Number Endorsement') {
                    const chassisData = this.editRuleData['data']['data']['chassis_number']
                    const engineData = this.editRuleData['data']['data']['engine_number']
                    this.form_I.patchValue({
                      ['chassis_number']: chassisData['new'],
                      [`chassis_number_old`]: chassisData['old'],
                      ['engine_number']: engineData['new'],
                      [`engine_number_old`]: engineData['old']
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
      if (!this.isEdit && field.isMandatory) {
        validators.push(Validators.required)
      }
      if (!this.isEdit && field.min) {
        validators.push(Validators.minLength(Number(field.min)))
      }

      if (!this.isEdit && field.max) {
        validators.push(Validators.maxLength(Number(field.max)))
      }

      // if (field.regex) {
      //   try {
      //     const regexPattern = new RegExp(field.regex.slice(1, -1));
      //     validators.push(Validators.pattern(regexPattern));
      //   } catch (error) {
      //     console.error('Invalid regex pattern:', field.regex);
      //   }
      // }

      formGroup[field.keyName] = ['', validators] // Now TypeScript understands dynamic keys
    })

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
                result['data']['EndorsementTypes']
              )
              this.endorsementType = result['data']['EndorsementTypes']
              // this.financerData = result['data']['FinancerData']['bank'].map((x: any, index: any) => {
              //   return { id: x.financerId, name: x.financer }
              // });
              this.pinCodeArr = result['data']['Pincode'].map((x: any) => ({
                name: x['Pin_Code'],
                ...x
              }))
              console.log(this.pinCodeArr, "pin code of address");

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
    console.log(this.policyData, "data **************************");

    const selectedPolicy = this.policyData.find(
      (value: any) =>
        value.id === this.form_I.value.selectedPolicy ||
        value.policy_no === this.form_I.value.selectedPolicy ||
        value.policy_doc === this.form_I.value.selectedPolicy
    )
    this.selectPolicy = selectedPolicy;

    if (!this.form_I) {
      this.form_I = this.formBuilder.group({}) // Initialize if not defined
    }
    // Fetch the endorsement type key from form fields
    // const selectedEndorsementType = this.form_I.get('endorsement_type')?.value;

    const selectedEndorse = this.form_I.get('selectedEndorse')?.value
    console.log(this.form_I.value, ' value ')

    const currentValues = {
      searchValue: this.form_I?.get('searchValue')?.value,
      selectedEndorse: this.form_I?.get('selectedEndorse')?.value,
      selectedPolicy: this.form_I?.get('selectedPolicy')?.value
    };

    this.form_I = this.formBuilder.group({
      // Rebuild your form here
      searchValue: [currentValues.searchValue || ''],
      selectedEndorse: [currentValues.selectedEndorse || ''],
      selectedPolicy: [currentValues.selectedPolicy || ''],
    });

    this.selectEndors = selectedEndorse
    console.log(
      this.selectEndors, 'selectEndors ',
      this.selectPolicy,
      'selectPolicy'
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

        // const newMatchedFields = this.matchedFields.map((field: any) => {
        //   if(field.keyName === "district_name_old") {
        //     return {
        //       ...field,
        //       inputType: 'input'
        //     }
        //   }
        //   return field;
        // });
        // this.matchedFields = newMatchedFields

        // Add new text field controls dynamically
        this.matchedFields.forEach((matchedField: any) => {
          if (!formGroup[matchedField.keyName]) {
            const validators = []
            if (matchedField.isMandatory) {
              validators.push(Validators.required)
            }
            let initialValue = ''
            // if (
            //   this.selectPolicy &&
            //   this.selectPolicy[matchedField.keyName] != null
            // ) {
            //   initialValue = this.selectPolicy[matchedField.keyName]
            // }
            console.log(initialValue, "initialValue gsdfgafchagfd");

            const control = this.formBuilder.control(
              { value: initialValue, disabled: matchedField.isDisabled },
              validators
            )
            this.form_I.addControl(matchedField.keyName, control)
            console.log(control, "controls");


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

        console.log(this.matchedFieldsCurrent, 'matchedFieldsCurrent')
        console.log(this.matchedFieldsNew, 'matchedFieldsNew')

        // Add new file field controls without resetting the form
        this.matchedFieldsdoc.forEach((field: any) => {
          if (!formGroup[field.keyName]) {
            const validators = [];
            if (!this.isEdit && field.isMandatory) {
              validators.push(Validators.required);
            }
            const control = this.formBuilder.control(null, validators);
            this.form_I.addControl(field.keyName, control);
            console.log(field.keyName, "keyname", field.isMandatory, "is mandatry");
          }
        });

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
          console.log("-------========", this.mmvData['model']);
          console.log("-------======== new", this.selectPolicy['mmvData']['model']);

          const modelDataCurrent = this.mmvData['model'].find(
            (item: any) => item.model.toLowerCase() === this.selectPolicy['mmvData']['model'].toLowerCase()
          )

          await this.getVariant(modelDataCurrent.modelId, 'model_old')
          const variantDataCurrent = this.mmvData['variant'].find(
            (item: any) =>
              item.variant === this.selectPolicy['mmvData']['variant']
          )
          this.form_I.patchValue({
            make_old: makeDataCurrent,
            model_old: modelDataCurrent,
            variant_old: variantDataCurrent,
          })
          console.log(endorsementField.type, 'endorsementField.type')
          // this.getMake()
          // this.getModel()
          // this.getVariant()
        } else if (endorsementField.type == 'Salutation Endorsement') {
          this.salutationSelect()
        } else if (endorsementField.type == 'Nominee Endorsement') {
          this.nomineeSelect()
        } else if (endorsementField.type == 'RTO Endorsement' && this.selectPolicy.rto_id) {
          console.log(endorsementField.type, 'endorsementField.type')
          if (!this.isEdit) {
            await this.getRTO()
            const selectedRTO = this.rtoData.find((rto: any) => rto.id === this.selectPolicy.rto_id);
            if (selectedRTO) {
              this.form_I.patchValue({
                rto_code_old: selectedRTO['name'],
                city_old: selectedRTO['registered_city_name'],
              });
              this.form_I.get('rto_code_old')?.disable();
              this.form_I.get('city_old')?.disable();
              console.log(selectedRTO, 'Selected RTO patched into form');
            }
          }

          // this.getDistrict()
        } else if (endorsementField.type == 'Name Endorsement') {
          this.form_I.patchValue({
            user_name_old: selectedPolicy.customer_name
          })
        } else if (
          endorsementField.type == 'Chassis and Engine Number Endorsement' && selectedPolicy.chasis_no && selectedPolicy.engine_no
        ) {
          this.form_I.patchValue({
            chassis_number_old: selectedPolicy.chasis_no,
            engine_number_old: selectedPolicy.engine_no
          })
          this.form_I.get('chassis_number_old')?.disable();
          this.form_I.get('engine_number_old')?.disable();
        } else if (endorsementField.type == 'IDV Endorsement' && selectedPolicy.idv) {
          this.form_I.patchValue({
            idv_old: selectedPolicy.idv
          })
          this.form_I.get('idv_old')?.disable();
        } else if (endorsementField.type == 'CC Endorsement' && selectedPolicy.gvw_cc) {
          this.form_I.patchValue({
            cc_old: selectedPolicy.gvw_cc
          })
          this.form_I.get('cc_old')?.disable();
        } else if (endorsementField.type == 'Mobile Number Endorsement' && selectedPolicy.customer_mobile_no) {
          this.form_I.patchValue({
            mobile_number_old: selectedPolicy.customer_mobile_no
          })
          this.form_I.get('mobile_number_old')?.disable();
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
          await this.getPinCode()
          console.log(this.pinCodeArr, '(pincode in endorsement)')

          // const pinCodeFind = this.pinCodes['Pin_Code'].find(
          //   (item: any) => item.Pin_Code === this.selectPolicy['Pincode']['Pin_Code']
          // )
          // console.log(pinCodeFind,"pincode");
        } else if (endorsementField.type == 'Name Transfer') {
          this.form_I.patchValue({
            user_name_old: selectedPolicy.customer_name
          })
          await this.getPinCode()
          console.log(this.pinCodeArr, '(pincode in endorsement)')

          // const pinCodeFind = this.pinCodes['Pin_Code'].find(
          //   (item: any) => item.Pin_Code === this.selectPolicy['Pincode']['Pin_Code']
          // )
          // console.log(pinCodeFind,"pincode");
        }
        console.log("this is for testing ===>>", this.form_I.getRawValue());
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
        search: searchvalueData,
        isEndorsement: true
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
        .HttpPost(
          'v1/bpm/endorsement/fields',
          postData,
          '/endorsement/raise-endorsement'
        )
        .then(
          (result: any) => {
            this.api.HideLoading()
            if (result['status'] == 'success') {
              console.log(
                'Form fields received from endorsement fields:',
                result['data']['data']
              )
              this.endorsementFieldsForm = result['data']['data']
              this.endorsnextStep()
              // this.createForm()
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

  salutationSelect() {
    const optionIndexNew = this.matchedFields.findIndex((item: any) => {
      return item.keyName == 'salution'
    })
    this.matchedFields[optionIndexNew]['option'] = this.salutation

    const optionIndexOld = this.matchedFields.findIndex((item: any) => {
      return item.keyName == 'salution_old'
    })
    this.matchedFields[optionIndexOld]['option'] = this.salutation
    console.log(this.matchedFields, optionIndexOld, 'index')
  }

  getBank() {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getBank', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          // Original financer data (without N/A)
          const originalFinancerData = result['data']['bank'].map((x: any) => {
            return { id: x.financerId, name: x.financer }
          })

          this.financerData = originalFinancerData // Store the base data for reuse

          const optionIndexNew = this.matchedFields.findIndex((item: any) => {
            return item.keyName == 'finencer_name'
          })
          if (optionIndexNew !== -1) {
            // For 'finencer_name', assign original data without N/A
            this.matchedFields[optionIndexNew]['option'] = originalFinancerData
          }

          const optionIndexOld = this.matchedFields.findIndex((item: any) => {
            return item.keyName == 'finencer_name_old'
          })
          if (optionIndexOld !== -1) {
            // For 'finencer_name_old', prepend N/A
            this.matchedFields[optionIndexOld]['option'] = [
              { id: null, name: 'N/A' },
              ...originalFinancerData
            ]
          }

          console.log(this.matchedFields, optionIndexOld, 'index')

          this.banksAr = [...this.banksAr, ...originalFinancerData]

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
            reject() // ❌ Fail case
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
          reject() // ❌ API error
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

            resolve() // ✅ Done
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

    if (keyName == 'make' || keyName == 'make_old') {
      this.getModel(e.value.id, keyName)
      if (keyName == 'make') {
        this.selectedMakeIdNew = e.value.id
      } else {
        this.selectedMakeIdOld = e.value.id
      }
    } else if (keyName == 'model' || keyName == 'model_old') {
      this.getVariant(e.value.id, keyName)
    } else if (keyName == 'rto_code' || keyName == 'rto_code_old') {

      // this.getDistrict(e.value.stateId, keyName)
      if (keyName == 'rto_code') {
        // this.rtoCodeIdNew = e.value.id
        this.form_I.patchValue({
          city: e.value['registered_city_name'],
        })
      } else {
        // this.rtoCodeIdold = e.value.id
        this.form_I.patchValue({
          city_old: e.value['registered_city_name'],
        })
      }
    } else if (keyName == 'pincode') {
      this.form_I.patchValue({
        city: e.value.City,
        state: e.value.State
      })
    } else if (keyName == 'pincode_old') {
      this.form_I.patchValue({
        city_old: e.value.City,
        state_old: e.value.State
      })
    }
  }

  getRTO(): Promise<void> {
    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost('v1/bpm/getRto', {}).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] === 'success') {
            this.rtoData = result['data']['rto'].map((x: any) => ({
              name: x['RTO_Code'] + ' ' + x['registered_city_name'],
              ...x
            }))

            console.log(this.rtoData, 'RTO_Code')

            const optionIndexNew = this.matchedFields.findIndex(
              (item: any) => item.keyName === 'rto_code'
            )
            if (optionIndexNew !== -1) {
              this.matchedFields[optionIndexNew]['option'] = this.rtoData
            }

            const optionIndexOld = this.matchedFields.findIndex(
              (item: any) => item.keyName === 'rto_code_old'
            )
            if (optionIndexOld !== -1) {
              this.matchedFields[optionIndexOld]['option'] = this.rtoData
            }

            console.log(
              optionIndexOld,
              this.matchedFields,
              'in make option and matchedFields'
            )
            console.log(optionIndexNew, 'in make option and matchedFields')

            resolve() // ✅ Successfully resolved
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

  getDistrict(stateId: any, keyName: any): Promise<void> {
    const selectedPolicy = this.policyData.find(
      (value: any) =>
        value.id === this.form_I.value.selectedPolicy ||
        value.policy_no === this.form_I.value.selectedPolicy
    )

    console.log(stateId, 'state id')

    let postData: any = {
      state_id: stateId
    }

    // if (this.isEdit) {
    //   postData = {
    //     vehicleType: this.editRuleData?.product,
    //     class: this.editRuleData?.class || '> 1000 CC and 1500 CC',
    //   };
    // } else {
    //   postData = {
    //     state_id: stateId
    //   };
    // }

    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost('v1/bpm/getDistrict', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] === 'success') {
            this.districtAr = result['data']['districtData'].map((x: any) => ({
              name: x['District'],
              ...x
            }))

            console.log(result['data']['districtData'], 'districtData')

            if (keyName === 'rto_code') {
              const optionIndexNew = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'district_name'
              )
              if (optionIndexNew !== -1) {
                this.matchedFields[optionIndexNew]['option'] = this.districtAr
              }
            } else if (keyName === 'rto_code_old') {
              const optionIndexOld = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'district_name_old'
              )
              if (optionIndexOld !== -1) {
                this.matchedFields[optionIndexOld]['option'] = this.districtAr
              }
            }

            resolve() // ✅ Operation successful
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

  nomineeSelect() {
    const optionIndexNew = this.matchedFields.findIndex((item: any) => {
      return item.keyName == 'nominee_relation'
    })
    this.matchedFields[optionIndexNew]['option'] = this.nomineeRelation

    const optionIndexOld = this.matchedFields.findIndex((item: any) => {
      return item.keyName == 'nominee_relation_old'
    })
    this.matchedFields[optionIndexOld]['option'] = this.nomineeRelation
    console.log(this.matchedFields, optionIndexOld, 'index')
  }

  getPinCode() {
    console.log(this.pinCodeArr, 'pincode data')

    // this.pinCodes = this.pinCodeArr.map((item: any) => item['Pin_Code']);
    // console.log(this.pinCodes, "Only pin_code values");

    const optionIndexNew = this.matchedFields.findIndex(
      (item: any) => {
        return item.keyName == 'pincode'
      }
    )
    this.matchedFields[optionIndexNew]['option'] = this.pinCodeArr

    const optionIndexOld = this.matchedFields.findIndex(
      (item: any) => {
        return item.keyName == 'pincode_old'
      }
    )
    this.matchedFields[optionIndexOld]['option'] = this.pinCodeArr

    if (this.selectedPinCodeId) {
      this.setPinCode()
    }

    console.log(this.matchedFields, optionIndexOld, 'index')
  }
  setPinCode(){
    if (!this.selectedPinCodeId) return

    this.selectedPinCode = this.pinCodeArr.find(
      (b: any) => b.pincode === this.selectedPinCodeId
    )

  }
  onPinCodeChange(event: any) {
    console.log('Selected Bank ID:', event.value)
    this.selectedPinCode =
      this.pinCodeArr.find((b: any) => b.pincode === event.value) || null
  }


  searchPinCode(e: any, keyName: any) {
    this.searchTextMap[keyName] = e
    console.log('searchpin', e, keyName, `e ${e}`)
    if ((keyName === 'pincode' || keyName === 'pincode_old') && e !== '') {
      this.debounceFetchPinCodeData(e, keyName)
    }
  }

  // onSearchTypeChange(event: any) {
  //   this.selectedSearchType = event.value;
  //   this.form_I.get('searchValue')?.setValue('');
  //   this.showSubmitButton = false;

  //   // Set appropriate validators based on search type
  //   if (this.selectedSearchType === 2) { // Vehicle Number
  //     this.form_I.get('searchValue')?.setValidators([
  //       Validators.required,
  //       Validators.pattern(/^[A-Z0-9]+$/)
  //     ]);
  //   } else if (this.selectedSearchType === 3) { // Policy Number
  //     this.form_I.get('searchValue')?.setValidators([
  //       Validators.required,
  //       Validators.pattern(/^[A-Z0-9-/]+$/)
  //     ]);
  //   } else {
  //     this.form_I.get('searchValue')?.setValidators([Validators.required]);
  //   }

  //   this.form_I.get('searchValue')?.updateValueAndValidity();
  // }

  filters(): Promise<void> {
    return new Promise(resolve => {
      let postData = {
        vehicleType: this.vehicleType ? this.vehicleType : ''
      }

      console.log('Getting filters with vehicle type:', this.vehicleType)

      this.api.IsLoading()
      this.api
        .HttpPost('v1/bpm/getFilters', postData, '/business-auth/add-rule')
        .then(
          (result: any) => {
            this.api.HideLoading()
            console.log('Filter results:', result)

            if (result['status'] == 'success') {
              for (let i = 0; i < this.fieldArr.length; i++) {
                if (this.fieldArr[i].inputType === 'dropDown') {
                  if (this.fieldArr[i].keyName === 'broker_name') {
                    const brokerData = result['data']['brokers']
                    this.fieldArr[i] = {
                      ...this.fieldArr[i],
                      options: brokerData
                    }
                  } else if (this.fieldArr[i].keyName === 'fuel_types') {
                    const fuelData = result['data']['fuelType'].map(
                      (x: any) => {
                        return { id: x.fuelType, name: x.fuelType }
                      }
                    )
                    this.fieldArr[i] = {
                      ...this.fieldArr[i],
                      options: fuelData
                    }
                  } else if (this.fieldArr[i].keyName === 'insurers') {
                    const insurersData = result['data']['insurer'].map(
                      (x: any) => {
                        return { id: x.insurerId, name: x.insurerName }
                      }
                    )
                    this.fieldArr[i] = {
                      ...this.fieldArr[i],
                      options: insurersData
                    }
                  } else if (this.fieldArr[i].keyName === 'vehicle_types') {
                    const vehicleData = result['data']['products']
                    this.fieldArr[i] = {
                      ...this.fieldArr[i],
                      options: vehicleData
                    }
                  }
                }
              }

              // If we are in edit mode and need to get fuel types
              if (
                this.isEdit &&
                this.vehicleType &&
                result['data']['fuelType'].length === 0
              ) {
                // Get fuel types for this vehicle if not already loaded
                this.filters().then(resolve)
              } else {
                resolve()
              }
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

  addDocField(): void {
    const otherDocs = 'Other Docs ' + Number(this.allOtherDocs.length + 1)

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

      if (['png', 'jpeg', 'jpg', 'pdf'].includes(ext)) {
        const file_size = this.selectedFiles.size
        const Total_Size = Math.round(file_size / 1024)
        if (Total_Size >= 1024 * 5) {
          this.api.toast('error', 'File size is greater than 3 MB')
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
        this.api.toast(
          'error',
          'Please choose a valid file! Example: PNG, JPEG, JPG, PDF'
        )
        this.clearFileControl(formName)
      }
    }
  }

  sanitizeInput(
    event: Event,
    name: string,
    regex: string,
    excludedCharacters: string,
    max: any
  ): void {
    const inputElement = event.target as HTMLInputElement

    let actualRegex: RegExp

    if (typeof regex === 'string') {
      const match = regex.match(/\/(.+)\/([a-z]*)/)
      if (match) {
        actualRegex = new RegExp(match[1], match[2])
      } else {
        console.error('Invalid regex format:', regex)
        return
      }
    } else {
      actualRegex = regex
    }

    if (inputElement) {
      inputElement.value = inputElement.value
        .replace(actualRegex, '')
        .substring(0, max)
      this.form_I.get(name)?.setValue(inputElement.value)
    }
  }

  // setVehicleType(e: any, keyName: any) {
  //   if (keyName == "vehicle_types") {
  //     console.log('Vehicle type selected:', e.value);
  //     this.vehicleType = e.value.map((item: any) => {
  //       return item.id;
  //     });

  //     // Update filters when vehicle type changes
  //     this.filters().then((item: any) => {
  //       console.log('Filters updated:', item);
  //       if (this.isEdit && this.ruleEditData) {
  //         this.filters().then(() => {
  //           this.updateFormWithEditData();
  //         });
  //       }
  //     });
  //   }
  // }

  close(data?: any) {
    console.log('Closing drawer')
    this.resetForm()
    // if (this.user_type == 1 || this.user_type == 3) {
    //   this.router.navigate(['/endorsement/report/employee'])

    // } else {
    //   this.router.navigate(['/endorsement/report/cp'])
    // }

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

  submitForm1() {


    const selectedEndorsementType = this.endorsementType.find(
      (value: any) => value.id === this.selectEndors
    )

    const formAllData = this.form_I.getRawValue();

    const formNewOldData = this.transformData(formAllData)

    this.isSubmitted_I = true
    this.form_I.removeControl('searchValue')

    if (this.form_I.invalid) {
      this.api.toast('warning', 'Please fill in all required fields')
      return
    }

    const formData = this.form_I.value

    const selectedPolicyPdf = this.selectPolicy?.srDocument.find(
      (item: any) => item.doc_name === "Policy_PDF"
    )

    this.api.IsLoading()
    let finalData: any = {
      // current_uri: '/endorsement/raise-endorsement',
      endorsement_type: selectedEndorsementType?.type,
      sr_id: this.selectPolicy?.sr_no,
      policy_number: this.selectPolicy?.policy_no,
      user_id: this.selectPolicy?.user_id,
      dealer_id: this.selectPolicy?.agent_id,
      product: this.selectPolicy?.product,
      customer_name: this.selectPolicy?.customer_name,
      dealer_rm_name: this.selectPolicy?.rmName,
      dealer_rm_id: this.selectPolicy?.rm_id,
      remark: formData?.remark || 'please change the name.',
      policy_doc: selectedPolicyPdf?.doc_link,
      other_doc: this.isEdit
        ? [...(this.ruleEditData?.other_doc || []), ...this.otherDocPayload]
        : this.otherDocPayload,
      isUser: false,
      data: formNewOldData
    }
    this.encryptedDoc.forEach((item: any) => {
      const keys = Object.keys(item)
      finalData[keys[0]] = item[keys[0]]
    })

    console.log('Final data:', finalData)

    if (this.isEdit) {
      finalData = {
        ...finalData,
        id: this.ruleEditData.id,
        status: 'Lead Updated'
      }
    }

    const url = this.isEdit
      ? 'v1/bpm/endorsement/updateLead'
      : 'v1/bpm/endorsement/raise-endorsement'
    this.api.HttpPost(url, finalData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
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

  async decryptString(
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

  async openDecryptedLink(encryptedUrl: string) {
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
