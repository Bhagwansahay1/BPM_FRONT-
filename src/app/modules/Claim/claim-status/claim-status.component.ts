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

interface ExtractedData {
  vehicleTypes: string[]
  fuelTypes: string[]
  insurers: string[]
  payoutModes: string[]
  cpValues: any[]
}
@Component({
  selector: 'claim-status',
  templateUrl: './claim-status.component.html',
  styleUrls: ['./claim-status.component.css']
})
export class claimStatusComponent implements OnInit {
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
  fieldArr: any = []
  ruleDetails: any
  payload: any
  item: any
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
  endorsementTypeName: string = ''
  remarkList: any = []
  visibleFields: any
  remarkField: any
  claimStatusData: any = []
  settlementTypeData: any = []
  settledInData: any = []
  groupedFields: any
  kycDocuments: any = []
  claimDocuments: any = []
  encryptedDoc: any = []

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
      remark: ['', Validators.required]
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
  }

  get formControls () {
    return this.form_I.controls
  }

  goBack (): void {
    this.location.back()
  }

  getFilter () {
    let postData = {}
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', postData).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.filterArr = result['data']
          this.claimStatusData = this.filterArr['ClaimStatus']?.map(
            (x: any) => {
              return { ...x, name: x }
            }
          )

          this.settlementTypeData = this.filterArr['settlementType']?.map(
            (x: any) => {
              return { ...x, name: x }
            }
          )

          this.settledInData = this.filterArr['settledIn']?.map((x: any) => {
            return { ...x, name: x }
          })
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
      }
    )
  }

  createForm () {
    // debugger
    this.form_I = this.formBuilder.group({
      status: ['', Validators.required],
      remark: ['', Validators.required]
    })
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
    console.log('this.formControls:- ', this.formControls)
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

  // getLeadDetails () {
  //   this.api.IsLoading()
  //   this.api
  //     .HttpPost(`v1/bpm/claim/getLead`, { id: this.id }, 'claim/action')
  //     .then(
  //       async (result: any) => {
  //         this.api.HideLoading()
  //         if (result['status'] === 'success') {
  //           let data = result['data']['data']

  //           this.row = Object.entries(data)
  //             .filter(
  //               ([key, value]) =>
  //                 key !== 'remark' &&
  //                 value !== null &&
  //                 value !== undefined &&
  //                 value !== ''
  //             )
  //             .map(([key, value]) => ({
  //               key: this.api.toTitleCase(key),
  //               value
  //             }))

  //           this.documentsData = []

  //           const documentEntries = Object.entries(data.documents || {})

  //           // Loop through document entries
  //           for (const [key, value] of documentEntries) {
  //             if (
  //               value === null ||
  //               value === undefined ||
  //               value === '' ||
  //               (Array.isArray(value) && value.length === 0)
  //             ) {
  //               continue // Skip invalid or empty
  //             }

  //             if (Array.isArray(value)) {
  //               // Handle arrays like other_doc
  //               value.forEach((item: string, index: number) => {
  //                 this.documentsData.push({
  //                   key: `${this.api.toTitleCase(key)} ${index + 1}`, // e.g., "Other Doc 1"
  //                   value: item
  //                 })
  //               })
  //             } else {
  //               // Handle normal single string documents
  //               this.documentsData.push({
  //                 key: this.api.toTitleCase(key),
  //                 value: value
  //               })
  //             }
  //           }

  //           this.remarkList = data?.remark || []

  //           this.getFormFields('')
  //         } else {
  //           this.api.toast('warning', result['message'])
  //         }
  //       },
  //       err => {
  //         this.api.HideLoading()
  //         this.api.toast('error', err?.error?.errors[0]?.displayMessage)
  //       }
  //     )
  // }

  // async getLeadDetails () {
  //   this.api.IsLoading()

  //   try {
  //     // First: Get lead data
  //     const leadResult: any = await this.api.HttpPost(
  //       `v1/bpm/claim/getLead`,
  //       { id: this.id },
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
  //     this.getFormFields('')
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
        { id: this.id },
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
      this.getFormFields('')
      console.log('Documents:', this.documentsData)
    } catch (err) {
      this.api.HideLoading()
      console.error('Error in getLeadDetails:', err)
    }
  }

  getGroupKeys (obj: any): string[] {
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

  async getFormFields (status: any): Promise<void> {
    return new Promise(resolve => {
      let postData = {}
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/claim/fields', postData, 'claim/action').then(
        (result: any) => {
          this.api.HideLoading()
          if (result['status'] == 'success') {
            this.fieldArr = result['data']['data']
              .filter((field: any) => {
                if (!field.subDivision) return true // include if no subDivision

                const subDivisions = field.subDivision
                  .split(',')
                  .map((s: string) => s.trim().toLowerCase())
                return subDivisions.includes(status.toLowerCase())
              })
              .map((x: any) => {
                if (x.type == 'file') {
                  return { ...x, inputType: 'file' }
                }
                return x
              })

            this.createForm()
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

  getSelectedOption (e: any, keyName: any) {
    let value = e?.value
    if (keyName == 'status') {
      this.getFormFields(value)
    }
  }

  getOptionChange (e: any, keyName: any) {}

  submitForm1 () {
    this.isSubmitted_I = true
    if (this.form_I.invalid) {
      return
    } else {
      let postData = {
        id: this.id
      }

      const formData = this.form_I.value
      formData['id'] = this.id
      console.log('FormData:- ', this.form_I)

      let finalData: any = formData

      this.encryptedDoc.forEach((item: any) => {
        const keys = Object.keys(item)
        finalData[keys[0]] = item[keys[0]]
      })

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/claim/updateLead', formData).then(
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
}
