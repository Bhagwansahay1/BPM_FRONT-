import { Component, Inject, OnInit } from '@angular/core'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import * as CryptoJS from 'crypto-js'
@Component({
  selector: 'app-add-bank',
  templateUrl: './add-bank.component.html',
  styleUrls: ['./add-bank.component.css']
})
export class AddBankComponent {
  defultView: string = 'list'
  isEdit: boolean = false
  docOnEdit: any = []
  otherDocsOnEdit: any = []
  entryId: any
  searchTxt: string = ''
  rm_ar: any = []
  pos_id: any
  posp_stage: any = ''
  training_type: any = ''
  banksAr: any = []
  banksDetailsAr: any = []
  selectedBank: any
  selectedBankId: any
  docFields: any[] = []
  otherDocPayload: any[] = []
  otherDocDataLength: any

  selectedFiles!: File

  pan_or_form!: any
  passbook_bank_Statement!: any
  other_doc!: any
  documentAr: any[] = []
  otherDocArr: any

  searchForm: FormGroup
  isSubmitted = false

  constructor (
    public dialogRef: MatDialogRef<AddBankComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.pos_id = this.data.id

    this.searchForm = this.formBuilder.group({
      bank_id: ['', [Validators.required]],
      branch_name: ['', [Validators.required]],
      account_type: ['', [Validators.required]],
      account_holder_name: ['', [Validators.required]],
      account_no: ['', [Validators.required]],
      ifsc_code: ['', [Validators.required]],
      pan_no: ['', [Validators.required]],
      confirm_account_no: ['', [Validators.required]],
      pan_or_form: [''],
      pan_or_form60: [''],
      passbook_bank_Statement: ['']
    })

    this.getBank()

    this.getspBanksList()
  }

  get formControls () {
    return this.searchForm.controls
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'financer') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'branch_name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 30)
    } else if (name == 'account_holder_name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 30)
    } else if (name == 'account_no') {
      inputElement.value = inputElement.value.replace(/[^0-9]/g, '')
      inputElement.value = inputElement.value.substring(0, 20)
    } else if (name == 'ifsc_code') {
      console.log(name, 'ifcode')
      inputElement.value = inputElement.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '') // Allow only uppercase letters and digits
      console.log(inputElement.value, 'ifcode')
      // Enforce IFSC format dynamically
      const ifscRegex = /^[A-Z]{0,4}[A-Z0-9]{0,7}$/ // Allow up to 4 alphabets, then up to 7 alphanumerics
      if (!ifscRegex.test(inputElement.value)) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove last invalid character
      }
      // Enforce total length limit
      if (inputElement.value.length > 11) {
        inputElement.value = inputElement.value.substring(0, 11)
      }
    } else if (name == 'pan_no') {
      // Enforce PAN card format dynamically
      inputElement.value = inputElement.value
        .toUpperCase() // Convert to uppercase
        .replace(/[^A-Z0-9]/g, '') // Allow only uppercase letters and digits
        .substring(0, 10) // Limit to 10 characters

      const panRegex = /^[A-Z]{0,5}[0-9]{0,4}[A-Z]?$/ // Allow partial matching
      if (!panRegex.test(inputElement.value)) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    }
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  // getBank () {
  //   this.api.IsLoading()
  //   this.api.HttpPost('v1/bpm/getBank', {}).then(
  //     (result: any) => {
  //       this.api.HideLoading()
  //       if (result['status'] == 'success') {
  //         this.banksAr = result['data']['bank'].map((x: any) => {
  //           return {
  //             name: x['financer'],
  //             ...x
  //           }
  //         })
  //       } else {
  //         this.api.toast('warning', result['message'])
  //       }
  //     },
  //     err => {
  //       // Error log
  //       //console.log(err.message);
  //       this.api.HideLoading()
  //       //alert(err.message);
  //       this.api.toast('error', err.error.errors[0].displayMessage)
  //     }
  //   )
  // }

  getBank () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getBank', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          let newData = result['data']['bank'].map((x: any) => {
            return {
              name: x['financer'],
              ...x
            }
          })

          this.banksAr = [...this.banksAr, ...newData]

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

  setSelectedBank () {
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

  searchBank (e: any) {
    let postData = {
      search: e
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getBank', postData).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          let newData = result['data']['bank'].map((x: any) => {
            return {
              name: x['financer'],
              ...x
            }
          })

          // Retain previously selected bank if it exists
          if (this.selectedBank) {
            const existing = newData.find(
              (b: any) => b.financerId === this.selectedBank.financerId
            )
            if (!existing) {
              newData.push(this.selectedBank) // Ensure the selected bank is in the list
            }
          }

          this.banksAr = newData
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
    console.log('this.banksAr', this.banksAr)
  }

  onBankChange (event: any) {
    console.log('Selected Bank ID:', event.value)
    this.selectedBank =
      this.banksAr.find((b: any) => b.financerId === event.value) || null
  }

  getspBanksList () {
    const postData = {
      id: this.pos_id
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getChildBanks', postData).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.banksDetailsAr = result['data']
        } else {
          this.banksDetailsAr = []
          //this.api.toast('warning',result['message']);
        }
      },
      err => {
        // Error log
        //console.log(err.message);
        this.api.HideLoading()
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  trash (bank_id: any) {
    const postData = {
      id: this.pos_id,
      bank_id: bank_id
    }
    console.log(bank_id, 'finecerId')
    let text = 'Are you sure!\nEither OK or Cancel.'
    if (confirm(text) == true) {
      //text = "You pressed OK!";

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/deleteUserBank', postData).then(
        (result: any) => {
          this.api.HideLoading()
          if (result['status'] == 'success') {
            this.api.toast('success', result['message'])

            this.getspBanksList()
          } else {
            //this.api.toast('warning',result['message']);
          }
        },
        err => {
          // Error log
          //console.log(err.message);
          this.api.HideLoading()
          //alert(err.message);
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
    } else {
      //text = "You canceled!";
    }
  }

  Edit (row: any) {
    this.isEdit = true
    this.defultView = 'form'
    this.entryId = row?.id

    this.selectedBankId = row?.bankId
    console.log('this.selectedBankId', this.selectedBankId)
    this.getBank()

    let formData = {
      account_type: row?.accountType,
      bank_id: row?.bankId,
      branch_name: row?.branchName,
      account_holder_name: row?.accountHolderName,
      account_no: row?.accountNo,
      confirm_account_no: row?.accountNo,
      ifsc_code: row?.ifscCode,
      pan_no: row?.pan_no
    }

    row.documents.forEach((doc: any) => {
      if (doc.doc_link && doc.doc_name) {
        this.docOnEdit.push({
          doc_name: doc.doc_name,
          doc_link: doc.doc_link
        })
      }

      if (doc.other_doc) {
        doc.other_doc.forEach((link: any, index: any) => {
          this.otherDocsOnEdit.push({
            doc_name: `Other Document ${index + 1}`,
            doc_link: link
          })
        })
      }
    })

    // this.docOnEdit = row?.documents
    this.searchForm.patchValue(formData)
  }

  Details (row: any) {
    this.defultView = 'document'

    row.documents.forEach((doc: any) => {
      if (doc.doc_link && doc.doc_name) {
        this.documentAr.push({
          doc_name: doc.doc_name,
          doc_link: doc.doc_link
        })
      }

      if (doc.other_doc) {
        doc.other_doc.forEach((link: any, index: any) => {
          this.documentAr.push({
            doc_name: `Other Document ${index + 1}`,
            doc_link: link
          })
        })
      }
    })
    // this.otherDocArr = row.documents['other_doc'].map(
    //   (entry: any, index: any) => ({
    //     SrNo: index + 1,
    //     doc_link: entry,
    //     doc_name: `Other Doc ${index + 1}`
    //   })
    // )
    console.log('Other Doc Arr:- ', this.otherDocArr)
  }

  navigate (type: any) {
    this.defultView = type
  }

  async validPassword (val: any) {
    console.log('Confirm Password:- ', val.target.value)
    console.log('account no', this.formControls['account_no']['value'])
  }

  submitForm () {
    console.log('pan_or_form', this.pan_or_form)
    console.log('passbook_bank_Statement', this.passbook_bank_Statement)
    console.log('Form Validity:- ', this.searchForm)
    this.isSubmitted = true
    if (this.searchForm.invalid) {
      return
    } else {
      const postData = {
        id: this.pos_id,
        entry_id: this.entryId,
        bank_id: this.searchForm.get('bank_id')?.value,
        branch_name: this.searchForm.get('branch_name')?.value,
        account_type: this.searchForm.get('account_type')?.value,
        account_holder_name: this.searchForm.get('account_holder_name')?.value,
        account_no: this.searchForm.get('account_no')?.value,
        ifsc_code: this.searchForm.get('ifsc_code')?.value,
        pan_no: this.searchForm.get('pan_no')?.value,
        pan_or_form: this.pan_or_form,
        passbook_bank_Statement: this.passbook_bank_Statement,
        other_doc: this.otherDocPayload
      }

      if (
        this.searchForm.get('account_no')?.value ==
        this.searchForm.get('confirm_account_no')?.value
      ) {
        if (this.isEdit == false) {
          this.api.IsLoading()
          this.api.HttpPost('v1/bpm/addUserBank', postData).then(
            (result: any) => {
              this.api.HideLoading()

              if (result['status'] == 'success') {
                this.api.toast('success', result['message'])

                this.searchForm.get('bank_id')?.setValue('')
                this.searchForm.get('branch_name')?.setValue('')
                this.searchForm.get('account_type')?.setValue('')
                this.searchForm.get('account_holder_name')?.setValue('')
                this.searchForm.get('account_no')?.setValue('')
                this.searchForm.get('ifsc_code')?.setValue('')
                this.searchForm.get('pan_no')?.setValue('')
                this.searchForm.get('passbook_bank_Statement')?.setValue('')
                this.searchForm.get('pan_or_form')?.setValue('')

                this.searchForm.get('bank_id')?.updateValueAndValidity()
                this.searchForm.get('branch_name')?.updateValueAndValidity()
                this.searchForm.get('account_type')?.updateValueAndValidity()
                this.searchForm
                  .get('account_holder_name')
                  ?.updateValueAndValidity()
                this.searchForm.get('account_no')?.updateValueAndValidity()
                this.searchForm.get('ifsc_code')?.updateValueAndValidity()
                this.searchForm.get('pan_no')?.updateValueAndValidity()
                this.searchForm
                  .get('passbook_bank_Statement')
                  ?.updateValueAndValidity()
                this.searchForm.get('pan_or_form')?.updateValueAndValidity()

                this.navigate('list')
                this.getspBanksList()
              } else {
                this.api.toast('error', result.errors[0].displayMessage)
              }
            },
            err => {
              console.log(err)
              this.api.HideLoading()
              this.api.toast('error', err.error.errors[0].displayMessage)
            }
          )
        } else {
          this.api.IsLoading()
          this.api.HttpPost('v1/bpm/editUserBank', postData).then(
            (result: any) => {
              this.api.HideLoading()

              if (result['status'] == 'success') {
                this.api.toast('success', result['message'])

                this.searchForm.get('bank_id')?.setValue('')
                this.searchForm.get('branch_name')?.setValue('')
                this.searchForm.get('account_type')?.setValue('')
                this.searchForm.get('account_holder_name')?.setValue('')
                this.searchForm.get('account_no')?.setValue('')
                this.searchForm.get('ifsc_code')?.setValue('')
                this.searchForm.get('pan_no')?.setValue('')
                this.searchForm.get('passbook_bank_Statement')?.setValue('')
                this.searchForm.get('pan_or_form')?.setValue('')

                this.searchForm.get('bank_id')?.updateValueAndValidity()
                this.searchForm.get('branch_name')?.updateValueAndValidity()
                this.searchForm.get('account_type')?.updateValueAndValidity()
                this.searchForm
                  .get('account_holder_name')
                  ?.updateValueAndValidity()
                this.searchForm.get('account_no')?.updateValueAndValidity()
                this.searchForm.get('ifsc_code')?.updateValueAndValidity()
                this.searchForm.get('pan_no')?.updateValueAndValidity()
                this.searchForm
                  .get('passbook_bank_Statement')
                  ?.updateValueAndValidity()
                this.searchForm.get('pan_or_form')?.updateValueAndValidity()

                this.navigate('list')
                this.getspBanksList()
              } else {
                this.api.toast('error', result.errors[0].displayMessage)
              }
            },
            err => {
              console.log(err)
              this.api.HideLoading()
              this.api.toast('error', err.error.errors[0].displayMessage)
            }
          )
        }
      } else {
        this.api.toast('error', 'Please Confirm the Correct Account Number')
      }
    }
  }

  addDocField (): void {
    const newDocField = {
      id: this.docFields.length + 1, // Incremental ID
      current_uri: '/service-provider/sp-report',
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
      this.docFields.pop()
    }
  }

  async UploadDocss (event: any, Type: any) {
    console.log('Event:- ', event, 'Type:- ', Type)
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
          // Encrypt the file and set the encrypted string to the respective field
          try {
            const encryptedString = await this.api.encryptAPI(
              this.selectedFiles
            )
            if (encryptedString != '') {
              const isMatch = /^other_doc_\d+$/.test(Type)
              if (Type == 'pan_or_form' && isMatch == false) {
                this.pan_or_form = encryptedString
              } else if (
                Type == 'passbook_bank_Statement' &&
                isMatch == false
              ) {
                this.passbook_bank_Statement = encryptedString
              } else if (Type == 'pan_or_form60' && isMatch == false) {
                this.pan_or_form = encryptedString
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
    const control = this.searchForm.get(Type)
    if (control) control.setValue('')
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
}
