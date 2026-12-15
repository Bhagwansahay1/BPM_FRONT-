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
  selector: 'claimDetailModel',
  templateUrl: './detailModel.component.html',
  styleUrls: ['./detailModel.component.css']
})
export class ClaimDetailModelComponenet implements OnInit {
  @Input() claimID: any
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
  groupedFields: any
  claimDocuments: any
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

  // async getLeadDetails () {
  //   this.api.IsLoading()

  //   try {
  //     // First: Get lead data
  //     const leadResult: any = await this.api.HttpPost(
  //       `v1/bpm/claim/getLead`,
  //       { id: this.claimID },
  //       'claim/action'
  //     )
  //     this.api.HideLoading()

  //     if (leadResult['status'] !== 'success') {
  //       this.api.toast('warning', leadResult['message'])
  //       return
  //     }

  //     const data = leadResult['data']['data']
  //     const leadValues = { ...data } // for raw access if needed
  //     const documents = data.documents || {}
  //     this.remarkList = data?.remark || []

  //     // Second: Get field definitions (labels, subdivisions)
  //     await this.getFields('')
  //     const fieldMeta = this.fieldArr || []

  //     // Group fields by subDivision and attach value
  //     this.groupedFields = {}

  //     fieldMeta.forEach((field: any) => {
  //       const key = field.keyName
  //       const section = field.subDivision || 'General'
  //       const value = leadValues[key]

  //       if (key === 'remark') return // ✅ Exclude remark
  //       if (value === null || value === undefined || value === '') return
  //       if (field.inputType === 'file') return

  //       if (!this.groupedFields[section]) this.groupedFields[section] = []

  //       this.groupedFields[section].push({
  //         key: key,
  //         label: field.label,
  //         value: value
  //       })
  //     })

  //     console.log('Grouped Fields:- ', this.groupedFields)

  //     // Handle documents
  //     this.documentsData = []
  //     this.claimDocuments = []
  //     this.kycDocuments = []
  //     const documentEntries = Object.entries(documents || {})

  //     documentEntries.forEach(([key, value]) => {
  //       if (!value || (Array.isArray(value) && value.length === 0)) return

  //       const fieldMeta = this.fieldArr.find(
  //         (field: any) => field.keyName === key
  //       )
  //       const label = fieldMeta?.label || this.api.toTitleCase(key)
  //       const subDivision = fieldMeta?.subDivision || 'Claim Documents'

  //       const pushToGroup = (
  //         targetArr: any[],
  //         docLabel: string,
  //         docValue: string
  //       ) => {
  //         targetArr.push({ key: docLabel, value: docValue })
  //       }

  //       if (key === 'other_doc' && Array.isArray(value)) {
  //         value.forEach((docValue: string, index: number) => {
  //           const docLabel = `Other Document ${index + 1}`
  //           pushToGroup(this.claimDocuments, docLabel, docValue) // or kycDocuments if you prefer
  //         })
  //       } else if (Array.isArray(value)) {
  //         value.forEach((docValue: string, index: number) => {
  //           const docLabel = `${label} ${index + 1}`
  //           if (subDivision === 'KYC Documents') {
  //             pushToGroup(this.kycDocuments, docLabel, docValue)
  //           } else {
  //             pushToGroup(this.claimDocuments, docLabel, docValue)
  //           }
  //         })
  //       } else {
  //         if (subDivision === 'KYC Documents') {
  //           pushToGroup(this.kycDocuments, label, value as string)
  //         } else {
  //           pushToGroup(this.claimDocuments, label, value as string)
  //         }
  //       }
  //     })
  //     console.log('Documents:- ', this.documentsData)
  //   } catch (err) {
  //     this.api.HideLoading()
  //   }
  // }

  async getLeadDetails () {
    this.api.IsLoading()

    try {
      // 1. Get lead data
      const leadResult: any = await this.api.HttpPost(
        `v1/bpm/claim/getLead`,
        { id: this.claimID },
        'claim/action'
      )
      this.api.HideLoading()

      if (leadResult['status'] !== 'success') {
        this.api.toast('warning', leadResult['message'])
        return
      }

      const data = leadResult['data']['data']
      const leadValues = { ...data }
      const documents = data.documents || {}
      this.remarkList = data?.remark || []

      // 2. Get field metadata
      await this.getFields('')
      const fieldMeta = this.fieldArr || []

      // 3. Group fields by subDivision
      this.groupedFields = {}
      const addedKeys = new Set<string>()

      fieldMeta.forEach((field: any) => {
        const key = field.keyName
        const section = field.subDivision || 'General'
        const value = leadValues[key]

        if (key === 'remark') return
        if (value === null || value === undefined || value === '') return
        if (field.inputType === 'file') return

        if (!this.groupedFields[section]) this.groupedFields[section] = []

        this.groupedFields[section].push({
          key: key,
          label: field.label,
          value: value
        })

        addedKeys.add(key)
      })

      // 4. Handle unknown fields (not in fieldMeta)
      Object.entries(leadValues).forEach(([key, value]: [string, any]) => {
        if (
          addedKeys.has(key) ||
          key === 'remark' ||
          value === null ||
          value === undefined ||
          value === '' ||
          typeof value === 'object' ||
          key === 'documents'
        ) {
          return
        }

        if (!this.groupedFields['General']) this.groupedFields['General'] = []

        this.groupedFields['General'].push({
          key: key,
          label: this.api.toTitleCase(key.replace(/_/g, ' ')),
          value: value
        })
      })

      console.log('Grouped Fields:', this.groupedFields)

      // 5. Handle documents
      this.claimDocuments = []
      this.kycDocuments = []
      this.documentsData = []

      const documentEntries = Object.entries(documents || {})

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

      // 6. Optional: Re-fetch form fields if needed
      // this.getFormFields('')
      console.log('Documents:', this.documentsData)
    } catch (err) {
      this.api.HideLoading()
      console.error('Error in getLeadDetails:', err)
    }
  }

  getGroupKeys (obj: any): string[] {
    if (!obj || typeof obj !== 'object') return []
    return Object.keys(obj)
  }

  async getFields (status: any): Promise<void> {
    return new Promise(resolve => {
      let postData = {}
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/claim/fields', postData, 'claim/add').then(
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
