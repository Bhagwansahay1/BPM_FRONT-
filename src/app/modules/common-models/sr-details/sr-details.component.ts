import { Component, Inject } from '@angular/core'
import {
  MatDialog,
  MatDialogRef,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'
import * as CryptoJS from 'crypto-js'
import moment from 'moment'
@Component({
  selector: 'app-sr-details',
  templateUrl: './sr-details.component.html',
  styleUrls: ['./sr-details.component.css']
})
export class SrDetailsComponent {
  id: any = 0
  activeLob: any = ''
  srData: any = []
  apiURL: any = ''
  constructor (
    public dialogRef: MatDialogRef<SrDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService
  ) {
    this.id = this.data.id
    this.activeLob = this.data.lob

    this.getData()
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  getData () {
    if (this.activeLob == 'Health') {
      this.apiURL = 'getHealthBusinessLoginDetails'
    } else {
      this.apiURL = 'getBusinessLoginDetails'
    }
    let postData = {
      id: this.id
    }
    this.api.IsLoading()
    this.api.HttpPost(`v1/bpm/${this.apiURL}`, postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.srData = this.formatDates(result['data'])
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

  formatDates (obj: any): any {
    if (Array.isArray(obj)) {
      // If it's an array, format each element
      return obj.map(item => this.formatDates(item))
    } else if (obj !== null && typeof obj === 'object') {
      // If it's an object, format each key
      const formattedObj: any = {}
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          const value = obj[key]

          // Detect if value looks like a date (ISO UTC string)
          if (
            typeof value === 'string' &&
            moment(value, moment.ISO_8601, true).isValid()
          ) {
            formattedObj[key] = moment.utc(value).format('DD-MM-YYYY')
          } else {
            // Recurse deeper
            formattedObj[key] = this.formatDates(value)
          }
        }
      }
      return formattedObj
    }
    // Return as is for primitive values
    return obj
  }

  UploadDocs (event: any, Type: any) {}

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
