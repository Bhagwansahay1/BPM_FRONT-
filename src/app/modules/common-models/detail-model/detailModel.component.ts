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
import * as CryptoJS from 'crypto-js';
import { Router } from '@angular/router'

@Component({
  selector: 'detailModel',
  templateUrl: './detailModel.component.html',
  styleUrls: ['./detailModel.component.css']
})
export class DetailModelComponenet implements OnInit {
  @Input() isDetailDrawerOpen: boolean = true
  @Input() formType: any
  @Input() detailDocumentData: any = [];
  @Input() detailsData: any
  @Input() tableHedars: any
  @Input() detailsHeading: String = ''
  @Input() redirectUrl: String = ''
  @Input() isEditMode: boolean = false
  @Output() closeDrawer = new EventEmitter<any>()

  form_I: FormGroup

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
      changes['isDetailDrawerOpen'].currentValue === true &&
      changes['isEditMode'].currentValue &&
      changes['formType'].currentValue === 'edit'
    ) {
      console.log("hello")
    }

    if (
      changes['isDetailDrawerOpen'] &&
      changes['isDetailDrawerOpen'].currentValue === true &&
      changes['formType'].previousValue === 'edit'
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

  get formControls () {
    return this.form_I.controls
  }

  createForm() {
    const formGroup: Record<string, any> = {}; // Explicitly define the type

    this.form_I = this.formBuilder.group(formGroup);
  }

  close (data?: any) {
    console.log('Closing drawer')
    this.resetForm()
    this.router.navigate([this.redirectUrl])

    // Emit to parent
    this.closeDrawer.emit(data)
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

  async openDecryptedLink(encryptedUrl: any) {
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

