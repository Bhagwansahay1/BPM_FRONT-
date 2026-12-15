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

interface RuleData {
  [vehicleType: string]: {
    [fuelType: string]: {
      [insurer: string]: {
        [payoutMode: string]: any[]
      }
    }
  }
}

interface ExtractedData {
  vehicleTypes: string[]
  fuelTypes: string[]
  insurers: string[]
  payoutModes: string[]
  cpValues: any[]
}
@Component({
  selector: 'Endorsement-action',
  templateUrl: './Endorsement-action.component.html',
  styleUrls: ['./Endorsement-action.component.css']
})
export class EndorsementActionComponent implements OnInit {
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
  // endorsement_id!: any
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
  endorsementTypeName: string = '';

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
      payment_link: [''],
      remark: ['', Validators.required],
      endorsement_id: ['']
    })
  }

  ngOnInit () {
    console.log(this.dialog,"dialog")
    console.log(this.id,"id")
    this.user_type = this.api.GetUserData('Type')
    if (this.user_type == 1 || this.user_type == 3) {
      this.url_type = '/employee'
    } else {
      this.url_type = '/cp'
    }
    // console.log('this.id', typeof(this.id))
    // this.getFormFields().then(() => {
    //   console.log(this.type, this.id, 'Type and ID');
    //   if (this.id != 0) {
    //     this.getLeadDetails();
    //   }
    // });

    this.getLeadDetails()
  }

  get formControls () {
    return this.form_I.controls
  }

  goBack (): void {
    this.location.back()
  }

  getFilter (status: any) {
    let postData = {
      status: status
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', postData).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.filterArr = result['data']
          console.log(this.filterArr, 'filter')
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

  sanitizeInput (
    event: Event,
    name: string,
    regex: string,
    excludedCharacters: string,
    max: any
  ): void {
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

    if (inputElement) {
      inputElement.value = inputElement.value
        .replace(actualRegex, '')
        .substring(0, max)
    }
  }

  formatFieldName(key: string): string {
    return key
      .replace(/_/g, ' ')                // Replace underscores with spaces
      .replace(/\b\w/g, c => c.toUpperCase()); // Capitalize first letter of each word
  }

  getLeadDetails () {    
    this.api.IsLoading()
    this.api.HttpPost(`v1/bpm/endorsement/getLead`, { id: this.id }).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          this.row = result['data']['data']
           // SET THE ENDORSEMENT NAME
          let endorsementName = this.row['endorsement_type'];
          if (endorsementName) {
            let tempName = endorsementName.split(' Endorsement')[0]; // take only before " Endorsement"
            this.endorsementTypeName = tempName; // save it
          } else {
            this.endorsementTypeName = ''; // fallback
          }

          const filteredData: any = Object.keys(this.row['data']['data']).map(
            (key: any) => {
              const item = this.row['data']['data'][key]
              const keyName = key.split('_').join(' ')

              return {
                key: this.formatFieldName(keyName),
                new:
                  typeof item.new === 'object'
                    ? item.new.name || item.new.value
                    : item.new,
                old:
                  typeof item.old === 'object'
                    ? item.old.name || item.old.value
                    : item.old
              }
            }
          )
          this.endorsementFields = filteredData

          console.log(this.row.status, 'status')
          this.getFilter(this.row.status)

          const documentsTableData: any = []

          Object.keys(this.row['documents']).forEach((key: any) => {
            const item = this.row['documents'][key]

            if (Array.isArray(item)) {
              item.forEach((value, index) => {
                documentsTableData.push({
                  name: this.formatFieldName(`${key}_${index + 1}`),
                  value: value
                })
              })
            } else {
              documentsTableData.push({
                name: this.formatFieldName(key),
                value: item
              })
            }
          })
          this.documentsData = documentsTableData
          console.log(this.endorsementFields, 'data')
          Object.keys(this.form_I.controls).forEach

          Object.keys(this.form_I.controls).forEach(key => {
            if (this.row[key] !== undefined) {
              if (key == 'remark') {
                this.form_I.get(key)?.setValue('')
              } else {
                this.form_I.get(key)?.setValue('')
              }
            }
          })

          // Set normal input values
          // Object.keys(this.form_I.controls).forEach(key => {
          //   if (this.row[key] !== undefined) {
          //     this.form_I.get(key)?.setValue(this.row[key])
          //   }
          // })
          if (this.row.documents) {
            Object.keys(this.row.documents).forEach(async key => {
              if (this.row.documents[key] !== undefined) {
                if (key === 'other_doc') {
                  this.otherDocDataLength = this.row.documents[key].length
                  for (let i = 0; i < this.row.documents[key].length; i++) {
                    const otherDoc = {
                      doc_name: this.formatFieldName(`${key}_${i + 1}`) ,
                      doc_link: this.row.documents[key][i]
                    }
                    this.updateOtherDocs.push(otherDoc)
                    console.log('Doc Data', this.updateOtherDocs)
                  }
                } else {
                  const otherDocs = {
                    doc_name: this.formatFieldName(key) ,
                    doc_link: this.row.documents[key]
                  }
                  this.updateOtherDocs.push(otherDocs)
                }
              }
            })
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

  getFormFields (): Promise<void> {
    return new Promise(resolve => {
      let postData = {}
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/getFilters', postData).then(
        (result: any) => {
          this.api.HideLoading()
          if (result['status'] == 'success') {
            console.log(result['data']['data'], 'Field Data')
            if (this.id != 0) {
              const leadData = result['data']['data']
              this.fieldArr = leadData.filter((item: any) => {
                return item.type !== 'file'
              })
            } else {
              console.log('first')
              this.fieldArr = result['data']['data']
            }

            if (this.fieldArr.length > 0) {
              this.createForm()
            }
            console.log(this.fieldArr, 'Field Data')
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

  submitForm1 () {
    let leadStatus = this.form_I.get('status')?.value
    console.log('Lead Status', this.policyDoc, leadStatus)
    console.log(this.form_I,"form 1");
    
    this.isSubmitted_I = true
    if (this.form_I.invalid) {
      return
    } else {
      let postData = {
        id: this.id,
        status: this.form_I.get('status')?.value,
        remark: this.form_I.get('remark')?.value,
        payment_link: this.form_I.get('payment_link')?.value,
        payment_doc: this.paymentConfirmationDoc,
        policy_doc: this.policyDoc,
        quote_doc: this.quoteDoc,
        endorsement_letter: this.endorsement_letter,
        endorsement_id:this.form_I.get('endorsement_id')?.value
      }

      this.api.IsLoading()
      if (leadStatus == 'Policy Issued' && this.policyDoc == null) {
        this.api.toast('error', 'Please upload Policy Doc')
        this.api.HideLoading()
      } else {
        this.api.HttpPost('v1/bpm/endorsement/updateLead', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['data']['message'])
              this.location.back()
              // this.router.navigate([`/report/${this.url_type}`])
              // console.log(this.url_type, 'type')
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
          this.api.toast('error', 'File size is greater than 3 MB')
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
                case 'payment_doc':
                  this.paymentConfirmationDoc = encryptedString
                  break

                case 'policy_doc':
                  this.policyDoc = encryptedString
                  break
                case 'quote_doc':
                  this.quoteDoc = encryptedString
                  break
                case 'endorsement_letter':
                  this.endorsement_letter = encryptedString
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

  async copyClickBoard (encryptedUrl: string) {
    console.log('DocLink', encryptedUrl)
    let secretKey = this.api.secretKey
    const decryptedUrl = await this.decryptString(secretKey, encryptedUrl)
    console.log(decryptedUrl, 'decryptedUrl')
    if (!decryptedUrl.startsWith('Error')) {
      navigator.clipboard.writeText(decryptedUrl)
      this.api.toast('success', 'Payment Link Copied')
    }
  }

  extractDataBFS (rule: { data?: RuleData | null }): ExtractedData {
    const vehicleTypes = new Set<string>()
    const fuelTypes = new Set<string>()
    const insurers = new Set<string>()
    const payoutModes = new Set<string>()
    const cpValues = new Set<any>()

    console.log('rule :- ', rule)
    console.log('condition:-', !rule.data || typeof rule.data !== 'object')
    if (!rule.data || typeof rule.data !== 'object') {
      return {
        vehicleTypes: [],
        fuelTypes: [],
        insurers: [],
        payoutModes: [],
        cpValues: []
      }
    }

    const queue: [string, any][] = Object.entries(rule.data as object)

    while (queue.length) {
      const [vehicleType, fuelTypeObj] = queue.shift()!
      vehicleTypes.add(vehicleType)

      if (!fuelTypeObj || typeof fuelTypeObj !== 'object') continue

      for (const [fuelType, insurerObj] of Object.entries(fuelTypeObj)) {
        fuelTypes.add(fuelType)

        if (!insurerObj || typeof insurerObj !== 'object') continue
        for (const [insurer, payoutModeObj] of Object.entries(insurerObj)) {
          insurers.add(insurer)

          if (typeof payoutModeObj !== 'object') continue

          for (const [payoutMode, cpArray] of Object.entries(payoutModeObj)) {
            payoutModes.add(payoutMode)

            if (Array.isArray(cpArray)) {
              cpArray.forEach(cp => cpValues.add(cp))
            }
          }
        }
      }
    }

    const returnData: ExtractedData = {
      vehicleTypes: Array.from(vehicleTypes),
      fuelTypes: Array.from(fuelTypes),
      insurers: Array.from(insurers),
      payoutModes: Array.from(payoutModes),
      cpValues: Array.from(cpValues)
    }

    console.log('return Data :-', returnData)
    return returnData
  }
}
