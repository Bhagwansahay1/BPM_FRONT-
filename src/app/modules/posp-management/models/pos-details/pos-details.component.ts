import { Component, Inject, OnInit } from '@angular/core'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'
import { PosUpdateRmMappingComponent } from '../pos-update-rm-mapping/pos-update-rm-mapping.component'
import * as CryptoJS from 'crypto-js'
import moment from 'moment';
@Component({
  selector: 'app-pos-details',
  templateUrl: './pos-details.component.html',
  styleUrls: ['./pos-details.component.css']
})
export class PosDetailsComponent {
  id: any = 0
  row: any = []

  constructor (
    public dialogRef: MatDialogRef<PosDetailsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService
  ) {
    this.id = this.data.id

    this.getRow()
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }
  formatDocumentTimestamps(documents: any[]) {
    if (!Array.isArray(documents)) {
      return []; // Ensure it's an array
    }
  
    return documents.map((doc) => ({
      ...doc,
      update_stamp: doc.update_stamp
        ? moment(doc.update_stamp).format('LLL') // Format if update_stamp exists
        : null,
      add_stamp: doc.add_stamp
        ? moment(doc.add_stamp).format('LLL') // Format if add_stamp exists
        : null,
    }));
  }

  getRow () {
    let postData = {
      id: this.id
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getEmployeeDetails', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.row = result['data']
          if (Array.isArray(this.row['documents'])) {
            this.row['documents'] = this.formatDocumentTimestamps(
              this.row['documents']
            );
          }
          //console.log(this.row['documents']);
        } else {
          alert(result['message'])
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

  viewDocuments (url: any) {
    window.open(
      url,
      'POSP Documents',
      'width=700,height=600,toolbar=0,menubar=0,location=0'
    )
  }

  Update_RM (id: any, rmid: any) {
    const dialogConfig = this.dialog.open(PosUpdateRmMappingComponent, {
      width: '35%',
      height: '30%',
      disableClose: true,
      data: {
        pos_id: id,
        rm_id: rmid
      }
    })

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.getRow()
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
}
