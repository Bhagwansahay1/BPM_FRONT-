import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

import { Router, ActivatedRoute } from '@angular/router'
import * as CryptoJS from 'crypto-js'
import moment from 'moment'
@Component({
  selector: 'app-add-epc',
  templateUrl: './add-epc.component.html',
  styleUrls: ['./add-epc.component.css']
})
export class AddEpcComponent implements OnInit {

  form_I: FormGroup
  isSubmitted_I = false

  id: any = 0
  type: any = ''
  selectedFiles!: File
  searchTxt: string = ''

  fieldArr: any = []
  payload: any
  item: any
  postFormData: { [key: string]: any } = {}
  fileData: { [key: string]: any } = {}
  updateOtherDocsData: { [key: string]: any } = {}
  docFields: any[] = [];
  otherDocPayload: any[] = [];
  updateOtherDocs: any[] = [];
  otherDocDataLength: number = 0;
  uploadedDocs: { [key: string]: boolean } = {};
  dropData: any

  constructor(
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder,
    public activatedRoute: ActivatedRoute,
    public router: Router,
  ) {

    this.id = this.activatedRoute.snapshot.paramMap.get('id')
    this.type = this.activatedRoute.snapshot.paramMap.get('type')


    this.form_I = this.formBuilder.group({})

    if (this.type == 'add') {

    }

  }

  ngOnInit() {
    this.getFormFields().then(() => {
      if (this.id != 0) {
        this.getLeadDetails();
      }
    });
    this.getDropData()
  }

  get formControls() {
    return this.form_I.controls
  }

  createForm() {
    const formGroup: Record<string, any> = {}; // Explicitly define the type

    this.fieldArr.forEach((field: any) => {
      const validators = [];
      if (field.isMandatory) {
        validators.push(Validators.required);
      }
      if (field.min) {
        validators.push(Validators.minLength(Number(field.min)));
      }

      if (field.max) {
        validators.push(Validators.maxLength(Number(field.max)));
      }

      // if (field.regex) {
      //   try {
      //     const regexPattern = new RegExp(field.regex.slice(1, -1));
      //     validators.push(Validators.pattern(regexPattern));
      //   } catch (error) {
      //     console.error('Invalid regex pattern:', field.regex);
      //   }
      // } if (field.keyName == 'customer_email') {
        if (field.keyName == 'customer_email') {
        try {
          const regexPattern = new RegExp(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
          validators.push(Validators.pattern(regexPattern));
        } catch (error) {
          console.error('Invalid regex pattern:', field.regex);
        }
      }
      formGroup[field.keyName] = ['', validators]; // Now TypeScript understands dynamic keys
      this.form_I = this.formBuilder.group(formGroup);
    });
    

    
  }
  
  addDocField(): void {
    if (this.type == 'edit') {
      this.otherDocDataLength += 1;
    }
    const newDocField = {
      id: this.type == 'edit' ? this.otherDocDataLength : this.docFields.length + 1, // Incremental ID
      current_uri: '/epc/leads',
      label: 'Other Docs',
      inputType: 'input',
      type: 'file',
      keyName: 'other_doc',
      excludedCharacters: [],
      isMandatory: false,
    };

    this.docFields.push(newDocField);
  }

  removeDocField(): void {
    if (this.docFields.length > 0) {
      if (this.type == 'edit') {
        this.otherDocDataLength -= 1;
      }
      this.docFields.pop();
    }
  }

  sanitizeInput(event: Event, name: string, regex: string, excludedCharacters: string, max: any): void {
    const inputElement = event.target as HTMLInputElement;

    let actualRegex: RegExp;

    if (typeof regex === 'string') {
      const match = regex.match(/\/(.+)\/([a-z]*)/);  // Extract pattern and flags
      if (match) {
        actualRegex = new RegExp(match[1], match[2]);  // Create new RegExp object
      } else {
        console.error('Invalid regex format:', regex);
        return;  // Exit function if regex is invalid
      }
    } else {
      actualRegex = regex;  // If already a RegExp, use it directly
    }

    if (inputElement) {
      inputElement.value = inputElement.value.replace(actualRegex, '').substring(0, max);
      this.form_I.get(name)?.setValue(inputElement.value)
    }
  }


  getLeadDetails() {
    this.api.IsLoading();
    this.api.HttpPost(`v1/bpm/epc/getLead`, { lead_id: this.id }).then(
      async (result: any) => {
        this.api.HideLoading();
        if (result['status'] === 'success') {
          const leadData = result['data']['data'];
          console.log(leadData, 'Lead Data');

          // Set normal input values
          Object.keys(this.form_I.controls).forEach(key => {
            if (leadData[key] !== undefined && key != 'remark') {
              this.form_I.get(key)?.setValue(leadData[key]);
              this.uploadedDocs[key] = true;
            }
          });
          if (leadData.documents) {
            Object.keys(leadData.documents).forEach(async key => {
              if (leadData.documents[key] !== undefined) {
                if (key === "other_doc") {
                  this.otherDocDataLength = leadData.documents[key].length;
                  this.uploadedDocs[key] = this.otherDocDataLength === 0 ? false : true;
                  for (let i = 0; i < leadData.documents[key].length; i++) {
                    const otherDoc = { doc_name: `${key}_${i + 1}`, doc_link: leadData.documents[key][i] };
                    this.updateOtherDocs.push(otherDoc);
                  }
                }
                else {
                  this.uploadedDocs[key] = true;
                  const otherDocs = { doc_name: key, doc_link: leadData.documents[key] };
                  this.updateOtherDocs.push(otherDocs);
                }
              }
            })
          }
        } else {
          this.api.toast('warning', result['message']);
        }
      },
      err => {
        this.api.HideLoading();
        this.api.toast('error', err.error.errors[0].displayMessage);
      }
    );
  }

  getDropData(){
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.dropData = result['data']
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

  dropSelection(e: any){

  }

  getFormFields(): Promise<void> {
    return new Promise((resolve) => {
      let postData = {}
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/epc/fields', postData).then(
        (result: any) => {
          this.api.HideLoading()
          if (result['status'] == 'success') {
            console.log(result['data']['data'], 'Field Data')
            // if (this.id != 0) {
            //   const leadData = result['data']['data'];
            //   this.fieldArr = leadData.filter((item: any) => {
            //     return item.type !== 'file';
            //   })
            // }
            // else {
            //   console.log('first')
            //   this.fieldArr = result['data']['data']
            // }
            this.fieldArr = result['data']['data']

            if (this.fieldArr.length > 0) {
              this.createForm()
            }
            console.log(this.fieldArr, 'Field Data')
            resolve();
          } else {
            this.api.toast('warning', result['message'])
            resolve();
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
          resolve();
        }
      )
    });
  }

  submitForm1() {
    console.log('FormControl:- ', this.form_I)
    this.isSubmitted_I = true
    let isInvalid = false;
    Object.keys(this.form_I.controls).forEach(key => {
      const control = this.form_I.get(key);
      if (control && control.invalid) {
        // Skip validation for already uploaded files
        if (!(this.uploadedDocs[key] && this.fieldArr.find((f: any) => f.keyName === key)?.type === 'file')) {
          isInvalid = true;
        }
      }
    });
    if (isInvalid) {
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
        const documentsData: { [key: string]: any } = {};
        const otherDocData: { [key: string]: any } = {};
        console.log(this.updateOtherDocs, 'this updateOtherDocs');
        for (const doc of this.updateOtherDocs) {
          if (doc.doc_name.includes("other_doc")) {
            otherDocData[doc.doc_name] = doc.doc_link;
          }
          else {
            documentsData[doc.doc_name] = doc.doc_link;
          }
        }
        for (let key in this.fileData) {
          if (otherDocData[key]) {
            otherDocData[key] = this.fileData[key];
          } else {
            documentsData[key] = this.fileData[key];
          }
        }
        for (let doc in otherDocData) {
          documentsData['other_doc'] = documentsData['other_doc'] ? [...documentsData['other_doc'], otherDocData[doc]] : [otherDocData[doc]];
        }
        documentsData['other_doc'] = documentsData['other_doc'] ? [...documentsData['other_doc'], ...this.otherDocPayload] : this.otherDocPayload;
        let finalData = { ...this.postFormData, ...documentsData };
        console.log('finalData', finalData)
        console.log(this.fileData, 'fileData');
        console.log(this.otherDocPayload, 'otherDocPayload');

        this.api.HttpPost('v1/bpm/epc/updateLead', finalData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['data']['message'])
              this.router.navigate([
                '/epc/leads'
              ])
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
        let finalData = { ...this.postFormData, ...this.fileData, other_doc: this.otherDocPayload }
        this.api.HttpPost('v1/bpm/epc/createLead', finalData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['data']['message'])
              this.router.navigate([
                '/epc/leads'
              ])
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

  async UploadDocss(event: any, Type: any) {

    this.selectedFiles = event.target.files[0];
    if (event.target.files && this.selectedFiles) {
      const str = this.selectedFiles.name;
      const ar = str.split('.');
      const ext = ar[ar.length - 1].toLowerCase();

      if (['png', 'jpeg', 'jpg', 'pdf'].includes(ext)) {
        const file_size = this.selectedFiles.size;
        const Total_Size = Math.round(file_size / 1024);
        if (Total_Size >= 1024 * 20) {
          this.api.toast('error', 'File size is greater than 20 MB');
          this.clearFileControl(Type);
        } else {
          try {
            const encryptedString = await this.api.encryptAPI(this.selectedFiles);
            console.log(encryptedString, 'encryptedString');
            if (encryptedString != '') {
              const isMatch = /^other_doc_\d+$/.test(Type);
              if (Type != 'other_doc' && isMatch == false) {
                this.fileData[Type] = encryptedString
              } else if (this.type == 'edit') {
                if (Type == 'other_doc') {
                  this.otherDocPayload.push(encryptedString)
                } else {
                  this.fileData[Type] = encryptedString
                }
              }
              else {
                this.otherDocPayload.push(encryptedString)
              }

            }
          } catch (error) {
            this.api.toast('error', 'File encryption failed');
            this.clearFileControl(Type);
          }
        }
      } else {
        this.api.toast(
          'error',
          'Please choose a valid file! Example: PNG, JPEG, JPG, PDF'
        );
        this.clearFileControl(Type);
      }
    }
  }



  clearFileControl(Type: string) {
    const control = this.form_I.get(Type)
    if (control) control.setValue('')
  }

  readFileAsDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
      reader.readAsDataURL(file)
    })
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

  async openDecryptedLink(encryptedUrl: string) {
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