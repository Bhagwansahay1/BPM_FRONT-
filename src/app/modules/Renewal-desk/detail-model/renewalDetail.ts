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
import * as CryptoJS from 'crypto-js'
import { Router } from '@angular/router'

@Component({
  selector: 'renewalDetailModel',
  templateUrl: './renewalDetail.html',
  styleUrls: ['./renewalDetail.css']
})
export class RenewalDetailModelComponenet implements OnInit {
  @Input() renewalID: any
  @Input() isDetailDrawerOpen: boolean = true
  @Input() formType: any
  @Input() detailDocumentData: any = []
  @Input() detailsData: any
  @Input() tableHedars: any
  @Input() detailsHeading: String = ''
  @Input() redirectUrl: String = ''
  @Input() isEditMode: boolean = false
  @Output() closeDrawer = new EventEmitter<any>()

  form_I: FormGroup
  documentsData: any
  row: any
  remarkList: any
  fieldArr: any
  bpmHeading!: any
  groupedFields: any
  leadStatus: any
  claimDocuments: any
  companyDetail: any
  kycDocuments: any
  constructor (
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router
  ) {
    // Initialize with basic fields
    this.form_I = this.formBuilder.group({})
  }

  ngOnChanges (changes: SimpleChanges) {
    console.log('ngOnChanges triggered', this.tableHedars)
    this.resetForm()
    this.form_I = this.formBuilder.group({
      searchValue: [''],
      selectedPolicy: ['', Validators.required],
      selectedEndorse: ['', Validators.required]
    })

    if (
      changes['isDetailDrawerOpen'] &&
      changes['isDetailDrawerOpen'].currentValue === false
    ) {
      this.resetForm()
    }

    if (
      changes['isDetailDrawerOpen'] &&
      changes['isDetailDrawerOpen'].currentValue === true
    ) {
      console.log('hello')
      console.log('DetailsData:- ', this.detailsData)
      this.getLeadDetails()
    }

    if (
      changes['isDetailDrawerOpen'] &&
      changes['isDetailDrawerOpen']?.currentValue === true &&
      changes['formType']?.previousValue === 'edit'
    ) {
      this.resetForm()
    }
  }

  resetForm () {
    this.form_I.reset()
  }

  ngOnInit () {
    console.log('ngOnInit called')
    // this.selectManufacturingYear()
  }

  async getLeadDetails () {
    this.api.IsLoading()

    try {
      const leadResult: any = await this.api.HttpPost(
        `v1/bpm/renewal/getLead`,
        { id: this.renewalID },
        'renewal/action'
      )
      this.api.HideLoading()

      if (leadResult['status'] !== 'success') {
        this.api.toast('warning', leadResult['message'])
        return
      }

      const data = leadResult['data']['data']
      this.fieldArr = data
      const mmvData = { ...data }
      const leadValues = { ...data.srData, ...mmvData }
      const documents = data.documents || {}
      this.bpmHeading = data.currentlyOperatedAt || ''

      // Safe parse remarks
      try {
        this.remarkList = data?.remarks ? JSON.parse(data.remarks) : []
        this.remarkList.reverse()
      } catch (e) {
        console.error('Invalid remark JSON:', data?.remarks, e)
        this.remarkList = []
      }

      this.companyDetail = data.company
      this.leadStatus = data.status || ''

      const companyFields = ['company', 'premium']
      const customerFields = [
        'customer_name',
        'customer_mobile_no',
        'customer_email'
      ]
      const policyFields = [
        'lob',
        'agent',
        'insurer_id',
        'insurerName',
        'policy_number',
        'policy_status',
        'policy_type',
        'product',
        'red_od',
        'red_tp',
        'reg_no',
        'rsd_od',
        'rsd_tp',
        'expiry_date',
        'renewal_created_dt',
        'renewal_updated_dt',
        'issuance_date',
        'dealer_name',
        'update_stamp',
        'commissionPayoutType',
        'insured_type',
        'od',
        'ncb',
        'net',
        'pa_cover',
        'pa_owner',
        'pa_owner_tenure',
        'tenure_category',
        'tp',
        'tppd'
      ]
      const vehicleFields = [
        'make_name',
        'model_name',
        'variant_name',
        'vehicle_type',
        'product',
        'body_type',
        'chasis_no',
        'class',
        'engine_no',
        'fuel_type',
        'rtoCode',
        'rto_id',
        'seating_capacity',
        'gross',
        'gvw_cc',
        'manufacture_year'
      ]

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

      // ✅ Helper: format valid ISO or plain date strings
      const formatIfDate = (val: any) => {
        if (typeof val === 'string') {
          // ISO 8601 (e.g. 2025-10-11T00:00:00.000Z)
          if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(val)) {
            const m = moment(val)
            if (m.isValid()) return m.format('DD-MMM-YYYY')
          }
          // Plain date (YYYY-MM-DD)
          if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
            const m = moment(val, 'YYYY-MM-DD')
            if (m.isValid()) return m.format('DD-MMM-YYYY')
          }
        }
        return val
      }

      // ✅ Push helper
      const pushFields = (sectionName: string, keys: string[]) => {
        keys.forEach((key: string) => {
          if (excludedKeys.includes(key)) return

          let value = leadValues[key]
          if (
            value !== null &&
            value !== undefined &&
            value !== '' &&
            typeof value !== 'object'
          ) {
            value = formatIfDate(value)

            this.groupedFields[sectionName].push({
              key,
              label: this.api.toTitleCase(key.replace(/_/g, ' ')),
              value
            })
          }
        })
      }

      // Push field groups
      pushFields('Customer Details', customerFields)
      pushFields('Policy Details', policyFields)
      pushFields('Vehicle Details', vehicleFields)

      // ✅ Company details
      if (Array.isArray(this.companyDetail) && this.companyDetail.length > 0) {
        this.companyDetail.forEach((comp: any, index: number) => {
          const premiumVal = formatIfDate(comp.premium)
          this.groupedFields['Company Details'].push({
            key: `company_${index + 1}`,
            label: `${index + 1}. ${comp.company || 'Unknown Company'}`,
            value: premiumVal
          })
        })
      }

      // ✅ Handle "Other" fields (with exclusion + date formatting)
      Object.keys(leadValues).forEach(key => {
        if (
          excludedKeys.includes(key) ||
          customerFields.includes(key) ||
          policyFields.includes(key) ||
          vehicleFields.includes(key)
        )
          return

        let value = leadValues[key]
        if (
          value !== null &&
          value !== undefined &&
          value !== '' &&
          typeof value !== 'object' &&
          key !== 'remarks'
        ) {
          value = formatIfDate(value)

          this.groupedFields['Other'].push({
            key,
            label: this.api.toTitleCase(key.replace(/_/g, ' ')),
            value
          })
        }
      })

      // Remove empty sections
      Object.keys(this.groupedFields).forEach(section => {
        if (!this.groupedFields[section].length)
          delete this.groupedFields[section]
      })

      console.log('Final Grouped Fields:', this.groupedFields)

      // ✅ Documents
      this.claimDocuments = []
      this.kycDocuments = []
      this.documentsData = []

      const documentEntries = Object.entries(documents || {})
      documentEntries.forEach(([key, value]) => {
        if (!value || (Array.isArray(value) && !value.length)) return

        const pushToGroup = (
          targetArr: any[],
          docLabel: string,
          docValue: string
        ) => {
          targetArr.push({ key: docLabel, value: docValue })
        }

        if (key === 'policy_doc') {
          pushToGroup(this.claimDocuments, 'Policy Document', value as string)
          return
        }

        if (key === 'other_doc' && Array.isArray(value)) {
          value.forEach((docValue: string, index: number) => {
            const docLabel = `Other Document ${index + 1}`
            pushToGroup(this.claimDocuments, docLabel, docValue)
          })
        }
      })
    } catch (err) {
      this.api.HideLoading()
      console.error('Error in getLeadDetails:', err)
    }
  }

  getGroupKeys (obj: any): string[] {
    if (!obj || typeof obj !== 'object') return []
    return Object.keys(obj)
  }

  get formControls () {
    return this.form_I.controls
  }

  createForm () {
    const formGroup: Record<string, any> = {} // Explicitly define the type

    this.form_I = this.formBuilder.group(formGroup)
  }

  close (data?: any) {
    console.log('Closing drawer')
    this.resetForm()
    this.router.navigate([this.redirectUrl])

    // Emit to parent
    this.closeDrawer.emit(data)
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

  async openDecryptedLink (encryptedUrl: any) {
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
