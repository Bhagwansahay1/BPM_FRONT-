import { Component, Inject } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'
import { Router } from '@angular/router'
import * as CryptoJS from 'crypto-js'
interface Item {
  id: number
  name: string
  is_default: any
  col: any
}
@Component({
  selector: 'app-excel-export',
  templateUrl: './excel-export.component.html',
  styleUrls: ['./excel-export.component.css']
})
export class ExcelExportComponent {
  whereConditions: any = 0
  dataAr: any = []

  btnStatus: string = 'Yes'

  constructor (
    public dialogRef: MatDialogRef<ExcelExportComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder,
    private router: Router
  ) {
    this.whereConditions = this.data.whereConditions
    console.log('ThisWhereCondition:- ', this.whereConditions)

    this.getData()
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  getData () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getRights', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.dataAr = result['data']
        } else {
          //this.CloseModel();
          this.api.toast('warning', result['message'])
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

  Trash (id: any) {
    this.api.IsLoading()
    this.api.HttpGet('v1/employee/Rights/Trash?id=' + id).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.getData()
        } else {
          //this.CloseModel();
          this.api.toast('warning', result['message'])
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

  changeSelection (e: any, index: any) {
    //console.log(e.target.checked);
    //this.dataAr[index]['sub_menu'][jindex]['excel_columns'][kindex]['is_default'] = e.target.checked;
    //console.log(this.dataAr[index]['sub_menu'][jindex]['excel_columns'][kindex]);
  }

  changeAll_Selection (e: any) {
    for (var i = 0; i < this.dataAr['columns'].length; i++) {
      this.dataAr['columns'][i]['is_default'] = e.target.checked
    }
  }

  PrepareType (type: any) {
    if (type == 'export') {
      this.btnStatus = 'No'
    } else if (type == 'cancel') {
      this.btnStatus = 'Yes'
    } else if (type == 'download') {
      this.directDownloadReport()
    } else {
      this.btnStatus = type

      if (this.btnStatus == 'create-mis') {
        var txt = prompt('Please enter the report name.')
        if (txt != null) {
          this.btnStatus = txt
          this.submit()
        } else {
          this.btnStatus = 'No'
        }
      } else {
        this.submit()
      }
    }
  }

  directDownloadReport () {
    const currentUrl = this.router.url
    let endPoint
    if (currentUrl == '/employee-management/employee') {
      endPoint = 'exportEmployeeData'
    } else if (currentUrl == '/service-provider/sp-report') {
      endPoint = 'exportAgentData'
    } else if (currentUrl == '/my-cases/policies/Motor') {
      endPoint = 'exportBookedCase'
    } else if (currentUrl == '/my-cases/online-quotation/Motor') {
      endPoint = 'exportCustomerJourney'
    } else if (currentUrl == '/business-login/qc-report/Motor') {
      endPoint = 'exportBusinessLoginData'
    } else if (currentUrl == '/business-login/qc-report/Health') {
      endPoint = 'exportHealthBusinessLoginData'
    } else if (currentUrl == '/payout/report') {
      endPoint = 'accounts/exportPayoutRelease'
    } else if(currentUrl == '/posp-business-login/report/Motor'){
      endPoint = 'exportCPLoginData'
    } else if(currentUrl == '/endorsement/all-leads/employee'){
      endPoint = 'exportEndorsementLeads'
    }

    const result = this.dataAr['columns']
      .filter((item: Item) => item.is_default)
      .map((item: Item) => item.col.split('.').pop())

    let postData = {
      ...this.whereConditions,
      fields: result,
      startDate: this.whereConditions?.startDate || '',
      endDate: this.whereConditions?.endDate || ''
    }

    this.api.IsLoading()
    this.api.HttpPost(`v1/bpm/${endPoint}`, postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.openDecryptedLink(result['data']['excelFile'])
          // this.CloseModel()
          // window.open(result['download_url'], '_blank')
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

  downloadReport (row: any) {
    const currentUrl = this.router.url
    let endPoint
    if (currentUrl == '/employee-management/employee') {
      endPoint = 'exportEmployeeData'
    } else if (currentUrl == '/service-provider/sp-report') {
      endPoint = 'exportAgentData'
    } else if (currentUrl == '/my-cases/policies/Motor') {
      endPoint = 'exportBookedCase'
    } else if (currentUrl == '/my-cases/online-quotation') {
      endPoint = 'exportCustomerJourney'
    } else if (currentUrl == '/business-login/qc-report/Motor') {
      endPoint = 'exportBusinessLoginData'
    } else if (currentUrl == '/business-login/qc-report/Health') {
      endPoint = 'exportHealthBusinessLoginData'
    } else if (currentUrl == '/payout/report') {
      endPoint = 'accounts/exportPayoutRelease'
    } else if(currentUrl == '/posp-business-login/report/Motor'){
      endPoint = 'exportCPLoginData'
    } else if(currentUrl == '/endorsement/all-leads/employee'){
      endPoint = 'exportEndorsementLeads'
    }

    const result = this.dataAr['columns']
      .filter((item: Item) => item.is_default)
      .map((item: Item) => item.col.split('.').pop())

    let postData = {
      id: row?.id,
      fields: row ? row?.columns : result,
      ...this.whereConditions
      // startDate: this.whereConditions.startDate,
      // endDate: this.whereConditions.endDate
    }

    this.api.IsLoading()
    this.api.HttpPost(`v1/bpm/${endPoint}`, postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.openDecryptedLink(result['data']['excelFile'])
          // this.CloseModel()
          // window.open(result['download_url'], '_blank')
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

  submit () {
    const result = this.dataAr['columns']
      .filter((item: Item) => item.is_default)
      .map((item: Item) => item.col.split('.').pop())

    let postData = {
      isCreate: this.btnStatus,
      fields: result,
      ...this.whereConditions
      // startDate: this.whereConditions.startDate,
      // endDate: this.whereConditions.endDate
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/createReport', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          // this.CloseModel()
          this.getData()
        } else {
          this.btnStatus = 'No'
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.btnStatus = 'No'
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
    console.log('DocLink', encryptedUrl)
    let secretKey = this.api.secretKey
    const decryptedUrl = await this.decryptString(secretKey, encryptedUrl)
    console.log('Decrypted URL', decryptedUrl)
    if (!decryptedUrl.startsWith('Error')) {
      // Open the decrypted URL in a new tab
      window.open(decryptedUrl, '_blank')
    } else {
      console.error('Failed to decrypt URL:', decryptedUrl)
    }
  }
}
