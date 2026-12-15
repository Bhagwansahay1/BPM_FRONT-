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
  selector: 'app-lead-detail',
  templateUrl: './lead-detail.component.html',
  styleUrls: ['./lead-detail.component.css']
})
export class LeadDetailComponent implements OnInit {
  form_I: FormGroup
  isSubmitted_I = false

  remarkData: any

  row: any

  id: any = 0
  type: any = ''
  selectedFiles!: File
  searchTxt: string = ''

  fieldArr: any = []
  brokerName: any
  ruleDetails: any
  payload: any
  item: any
  payoutModes: any
  postFormData: { [key: string]: any } = {}
  fileData: { [key: string]: any } = {}
  updateOtherDocsData: { [key: string]: any } = {}
  docFields: any[] = []
  otherDocPayload: any[] = []
  updateOtherDocs: any[] = []
  otherDocDataLength: number = 0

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

    this.form_I = this.formBuilder.group({})

    if (this.type == 'add') {
    }
  }

  ngOnInit () {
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

  getLeadDetails () {
    this.api.IsLoading()
    this.api.HttpPost(`v1/bpm/epc/getLead`, { lead_id: this.id }).then(
      async (result: any) => {
        this.api.HideLoading()
        if (result['status'] === 'success') {
          this.row = result['data']['data']
          
       

          // Set normal input values
          Object.keys(this.form_I.controls).forEach(key => {
            if (this.row[key] !== undefined) {
              this.form_I.get(key)?.setValue(this.row[key])
            }
          })
          if (this.row?.documents) {
            Object.keys(this.row?.documents).forEach(async key => {
              if (this.row.documents[key] !== undefined) {
                if (key === 'other_doc') {
                  this.otherDocDataLength = this.row?.documents[key].length
                  for (let i = 0; i < this.row.documents[key].length; i++) {
                    const otherDoc = {
                      doc_name: `${key}_${i + 1}`,
                      doc_link: this.row.documents[key][i]
                    }
                    this.updateOtherDocs.push(otherDoc)
                    console.log('Doc Data', this.updateOtherDocs)
                  }
                } else {
                  const otherDocs = {
                    doc_name: key,
                    doc_link: this.row.documents[key]
                  }
                  this.updateOtherDocs.push(otherDocs)
                }
              }
            })
          }
          if(result?.data?.data?.rule?.length > 0 && result['data']['data']['rule'][0]['brokerName']){
            this.ruleDetails = this.extractDataBFS(
              result['data']['data']['rule'][0]
            )
            this.payoutModes = this.ruleDetails['payoutModes'].join(", ")
            this.brokerName = result['data']['data']['rule'][0]['brokerName']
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
      this.api.HttpPost('v1/bpm/epc/fields', postData).then(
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
    console.log('FormControl:- ', this.form_I)
    this.isSubmitted_I = true
    if (this.form_I.invalid) {
      return
    } else {
      if (this.id != '') {
        this.postFormData['lead_id'] = this.id
        this.postFormData['status'] = 'Lead Updated'
      }

      Object.keys(this.form_I.controls).forEach(key => {
        const control = this.form_I.get(key)
        if (control) {
          if (key === 'pan_no') {
            const value = control.value || ''
            this.postFormData[key] = value.toString().toUpperCase()
          } else {
            this.postFormData[key] = control.value
          }
        }
      })

      this.api.IsLoading()
      console.log('this.id', this.id)
      if (this.id != '0') {
        const documentsData: { [key: string]: any } = {}
        const otherDocData: { [key: string]: any } = {}
        console.log(this.updateOtherDocs, 'this updateOtherDocs')
        for (const doc of this.updateOtherDocs) {
          if (doc.doc_name.includes('other_doc')) {
            otherDocData[doc.doc_name] = doc.doc_link
          } else {
            documentsData[doc.doc_name] = doc.doc_link
          }
        }
        for (let key in this.fileData) {
          if (documentsData[key]) {
            documentsData[key] = this.fileData[key]
          } else if (otherDocData[key]) {
            otherDocData[key] = this.fileData[key]
          }
        }
        for (let doc in otherDocData) {
          documentsData['other_doc'] = documentsData['other_doc']
            ? [...documentsData['other_doc'], otherDocData[doc]]
            : [otherDocData[doc]]
        }
        documentsData['other_doc'] = documentsData['other_doc']
          ? [...documentsData['other_doc'], ...this.otherDocPayload]
          : this.otherDocPayload
        let finalData = { ...this.postFormData, ...documentsData }
        console.log('finalData', finalData)
        console.log(this.fileData, 'fileData')
        console.log(this.otherDocPayload, 'otherDocPayload')

        this.api.HttpPost('v1/bpm/epc/updateLead', finalData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['data']['message'])
              this.router.navigate(['/epc/leads'])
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
      } else {
        let finalData = {
          ...this.postFormData,
          ...this.fileData,
          other_doc: this.otherDocPayload
        }
        this.api.HttpPost('v1/bpm/epc/createLead', finalData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['data']['message'])
              this.router.navigate(['/epc/leads'])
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
          this.clearFileControl(Type)
        } else {
          try {
            const encryptedString = await this.api.encryptAPI(
              this.selectedFiles
            )
            console.log(encryptedString, 'encryptedString')
            if (encryptedString != '') {
              const isMatch = /^other_doc_\d+$/.test(Type)
              if (Type != 'other_doc' && isMatch == false) {
                this.fileData[Type] = encryptedString
              } else if (this.type == 'edit') {
                if (Type == 'other_doc') {
                  this.otherDocPayload.push(encryptedString)
                } else {
                  this.fileData[Type] = encryptedString
                }
              } else {
                this.otherDocPayload.push(encryptedString)
              }
            }
          } catch (error) {
            this.api.toast('error', 'File encryption failed')
            this.clearFileControl(Type)
          }
        }
      } else {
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
