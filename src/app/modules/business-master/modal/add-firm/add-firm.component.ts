import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  SimpleChanges
} from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl, AbstractControl  } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import moment from 'moment'
import { Router } from '@angular/router'

@Component({
  selector: 'firmDrawer',
  templateUrl: './add-firm.component.html',
  styleUrls: ['./add-firm.component.css']
})
export class AddFirmComponent implements OnInit {
  @Input() isDrawerOpen: boolean = true
  @Input() formType: any
  @Input() editRuleData: any
  @Input() isEditMode: boolean = false
  @Output() closeDrawer = new EventEmitter<any>()

  form_I: FormGroup
  isSubmitted_I = false
  searchTxt: string = ''
  fieldArr: any = []
  vehicleType: any = ''
  maxDate: Date
  isEdit: boolean = false
  ruleEditData!: any
  formInitialized = false
  fieldsLoaded = false
  policyData: any = []
  showSubmitButton = false
  endorsementFields: any = []
  endorsementOtherDoc: any = []
  endorsementType: any = []
  allOtherDocs: any = []
  selectedFiles: any = []
  otherDocPayload: any = []
  encryptedDoc: any = []
  endorsementFieldsForm: any = []
  matchedFields: any = []
  matchedFieldsdoc: any = []
  financerData: any = []
  isQCManager: any
  selectedBankId: any = null
  selectedBank: any = null
  banksAr: any = [{ Id: 0, Name: 'NA' }]
  mmvData: any = []
  selectedMakeIdNew: any = ''
  selectedMakeIdOld: any = ''
  rtoCodeIdNew: any = ''
  rtoCodeIdold: any = ''
  searchTextMap: { [key: string]: string } = {}
  debouncedFetchFinancerData: any
  rtoData!: any
  districtAr: any = [{ id: 0, name: 'NA' }]
  manufacturingYears: any[] = []
  // selectedYear: number | null = null;
  selectEndors: any = {}
  selectPolicy: any = {}
  pinCodeArr: any =[]
  cityArr:any = []
  stateArr:any =[]
  pinCodes:any = []
  debounceFetchPinCodeData:any
  matchedFieldsCurrent: any[] = [];
  matchedFieldsNew: any[] = [];
  files: any = {};
  row: any = {};
  openDecryptedLink:any 
  firmName!:any 
  accountHolder!:any
  accountNumber!:any
  reAccountNumber!:any
  gstin!:any
  pan!:any
  tdsPercent!:any
  gstinDoc!:any
  panDoc!:any
  passbook!:any
  chequeDoc!:any

  selectedSearchType: number | null = null
  searchValue: string = ''
  isSearching: boolean = false
  searchResults: any[] = []
  user_type: any

  constructor (
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router
  ) {
    this.maxDate = new Date()

    // Initialize with basic fields
    this.form_I = this.formBuilder.group({
      // searchValue: ['', Validators.required],
      // selectedPolicy: ['', Validators.required],
      // selectedEndorse: ['', Validators.required],
      firmName: ['', Validators.required],
      accountHolder: ['', Validators.required],
      accountNumber: ['', Validators.required],
      reAccountNumber: ['', Validators.required],
      gstin: [''],
      pan: ['', [Validators.pattern(/^([A-Z]){5}([0-9]){4}([A-Z]){1}$/)]],
      tdsPercent: ['', [Validators.max(10)]],
      remark:[''],
      gstinDoc:[''],
      panDoc:[''],
      chequeDoc:[''],
      passbookDoc:['']
    },{
        validators: [this.matchAccountNumbers]
      });
      this.form_I.get('accountNumber')?.valueChanges.subscribe(() => {
        this.form_I.updateValueAndValidity({ onlySelf: false, emitEvent: false });
      });
      this.form_I.get('reAccountNumber')?.valueChanges.subscribe(() => {
        this.form_I.updateValueAndValidity({ onlySelf: false, emitEvent: false });
      });
  }
  

  ngOnChanges (changes: SimpleChanges) {
    console.log('ngOnChanges triggered', changes)
    this.resetForm()
    this.form_I = this.formBuilder.group({
      // searchValue: [''],
      // selectedPolicy: ['', Validators.required],
      // selectedEndorse: ['', Validators.required],
      firmName: ['', Validators.required],
      accountHolder: ['', Validators.required],
      accountNumber: ['', Validators.required],
      reAccountNumber: ['', Validators.required],
      gstin: [''],
      pan: ['', [Validators.pattern(/^([A-Z]){5}([0-9]){4}([A-Z]){1}$/)]],
      tdsPercent: ['', [Validators.max(10)]],
      remark:[''],
      gstinDoc:[''],
      panDoc:[''],
      chequeDoc:[''],
      passbookDoc:['']
    })

    if (
      changes['isDrawerOpen'] &&
      changes['isDrawerOpen'].currentValue === false
    ) {
      console.log("reset condition triggered")
      this.resetForm()
    }

    if (
      changes['isDrawerOpen'] &&
      changes['isDrawerOpen'].currentValue === true &&
      changes['isEditMode'].currentValue &&
      changes['formType'].currentValue === 'edit'
    ) {
      this.processEditData()
      this.updateFormWithEditData()
    }

    if (
      changes['isDrawerOpen'] &&
      changes['isDrawerOpen'].currentValue === true &&
      changes['formType'].previousValue === 'edit'
    ) {
      this.resetForm()
    }
  }

  resetForm () {
    this.form_I.reset()
    this.fieldArr = []
    this.isEdit = false
    this.formInitialized = false
    this.fieldsLoaded = false
    this.panDoc = ''
    this.gstinDoc = ''
    this.passbook = ''
    this.chequeDoc = ''
    this.vehicleType = ''
    this.policyData = []
    this.endorsementType = []
    this.endorsementFields = []
    this.endorsementOtherDoc = []
    this.allOtherDocs = []
    this.endorsementFieldsForm = []
    this.matchedFields = []
    this.matchedFieldsdoc = []
    this.financerData = []
    this.pinCodeArr = []
    this.searchValue = ''
    this.ruleEditData = []
  }

  matchAccountNumbers(group: AbstractControl) {
    const acc = group.get('accountNumber')?.value;
    const reAcc = group.get('reAccountNumber')?.value;
    return acc === reAcc ? null : { accountMismatch: true };
  }

  ngOnInit () {
    this.user_type = this.api.GetUserData('Type')
    console.log('ngOnInit called')
    // this.selectManufacturingYear()
    
  }

  onFileChange(event: any, field: string) {
    const file = event.target.files[0];
    if (file) {
      this.files[field] = file;
    }
  }
  
  

  processEditData = async () => {
    console.log(this.editRuleData,'this.editRuleData');
    
    if (this.editRuleData) {
      this.isEdit = true
      // await this.getFormFields()
      try {
        this.ruleEditData =
          typeof this.editRuleData === 'string'
            ? JSON.parse(decodeURIComponent(this.editRuleData))
            : this.editRuleData
        console.log('Processed rule data:', this.ruleEditData)
        if(this.ruleEditData){
          this.form_I.patchValue({
            firmName: this.ruleEditData.firm_name,
            accountHolder: this.ruleEditData.account_holder_name,
            accountNumber: this.ruleEditData.account_number,
            reAccountNumber: this.ruleEditData.account_number, // or use a separate value if needed
            gstin: this.ruleEditData.gstin_number,
            pan: this.ruleEditData.pan_number,
            tdsPercent: this.ruleEditData.tds_percentage,
            remark : this.ruleEditData.remark
          });
          console.log(this.form_I.value,"data");
          
        }
      } catch (e) {
        console.error('Error processing edit data:', e)
        this.ruleEditData = this.editRuleData
      }
    }
  }


  onOptionSelected (event: any, keyName: any) {
    console.log('Option selected:', event, keyName)
  }

//   initializeForm () {
//     console.log('Initializing form')
//     this.getFormFields().then(() => {
//       console.log('Form fields received:', this.fieldArr)
//       this.createForm()
//       this.fieldsLoaded = true

//       // If we have edit data, fetch filters before updating the form
//       if (this.isEdit && this.ruleEditData) {
//         // this.filters().then(() => {
//         //   this.updateFormWithEditData();
//         // });
//       }
//     })
//   }

  updateFormWithEditData () {
    if (!this.formInitialized || !this.fieldsLoaded || !this.ruleEditData) {
      console.warn('Cannot update form: not initialized or no edit data')
      return
    }

    console.log('Updating form with edit data:', this.ruleEditData)

    // First set the search value from the policy number
    if (this.ruleEditData.policy_number) {
      this.form_I.patchValue({
        searchValue: this.ruleEditData.policy_number
      })
    }

    // Set any additional fields from the edit data
    if (this.ruleEditData.remark) {
      this.form_I.patchValue({
        remark: this.ruleEditData.remark
      })
    }

    // Handle documents if they exist in edit data
    if (this.ruleEditData.other_doc) {
      this.otherDocPayload = this.ruleEditData.other_doc
    }

    if (this.ruleEditData.documents) {
      this.encryptedDoc = Object.entries(this.ruleEditData.documents).map(
        ([key, value]) => ({
          [key]: value
        })
      )
    }

    console.log('Form after update:', this.form_I.value)
  }

  get formControls () {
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
      // }

      formGroup[field.keyName] = ['', validators]; // Now TypeScript understands dynamic keys
    });

    this.form_I = this.formBuilder.group(formGroup);
  }


  addDocField (): void {
    const otherDocs = 'otherDocs_' + Number(this.allOtherDocs.length + 1)

    this.allOtherDocs.push(otherDocs)
  }

  removeDocField (): void {
    if (this.allOtherDocs.length > 0) {
      this.allOtherDocs.pop()
    }
  }

  clearFileControl (formName: string) {
    const control = this.form_I.get(formName)
    if (control) control.setValue('')
  }

  async UploadDocss (event: any, Type: any) {
    console.log('Type', Type, event)
    this.selectedFiles = event.target.files[0]
    console.log('selectedFiles', this.selectedFiles)
    if (event.target.files && this.selectedFiles) {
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
                case 'panDoc':
                  this.panDoc = encryptedString
                  break
                case 'passbookDoc':
                  this.passbook = encryptedString
                  break
                case 'chequeDoc':
                  this.chequeDoc = encryptedString
                  break
                case 'gstinDoc':
                  this.gstinDoc = encryptedString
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


  sanitizeInput (
    event: Event,
    name: string,
  ): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'firmName'|| name === 'accountHolder') {
        // Allow only letters and spaces, max 50 (or 30) characters
    let cleaned = inputElement.value
    .replace(/[^a-zA-Z\s]/g, '')   // Allow only letters and spaces    
    .substring(0,50);

  // Capitalize each word
  cleaned = cleaned
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  inputElement.value = cleaned;
    } else if(name === 'pan'){
      // Enforce PAN card format dynamically
      inputElement.value = inputElement.value
        .toUpperCase() // Convert to uppercase
        .replace(/[^A-Z0-9]/g, '') // Allow only uppercase letters and digits
        .substring(0, 10) // Limit to 10 characters

      const panRegex = /^[A-Z]{0,5}[0-9]{0,4}[A-Z]?$/ // Allow partial matching
      if (!panRegex.test(inputElement.value)) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    }else if (name === 'tds') {
      // Allow only digits and optional decimal point
      let value = inputElement.value.replace(/[^0-9.]/g, '');
  
      // Convert to number and enforce limit
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue) && numericValue > 10) {
        value = '10';
      }
  
      // Optional: limit to 2 decimal places
      if (value.includes('.')) {
        value = value
          .split('.')
          .map((part, index) => index === 1 ? part.substring(0, 2) : part)
          .join('.');
      }
  
      inputElement.value = value;
    }else if (name == 'accountHolder') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 30)
    }  else if (name === 'accountNumber' || name === 'reAccountNumber') {
      inputElement.value = inputElement.value
        .replace(/[^0-9]/g, '') // only digits
        .substring(0, 20); // adjust max length if needed
    } else if (name === 'gstin') {
      // GSTIN format check: 2 digits + 5 letters + 4 digits + 1 letter + 1 alphanumeric + Z + 1 alphanumeric
      inputElement.value = inputElement.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .substring(0, 15);
  
      const gstRegex = /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]?$/;
      if (!gstRegex.test(inputElement.value) && inputElement.value.length === 15) {
        inputElement.value = inputElement.value.slice(0, -1); // Remove last invalid char if full
      }
  
    }
  
    // Update form control value
    this.form_I.get(name)?.setValue(inputElement.value);
  
    // Re-check account number match
    const acc = this.form_I.get('accountNumber')?.value;
    const reAcc = this.form_I.get('reAccountNumber')?.value;
  
    if (acc && reAcc && acc !== reAcc) {
      this.form_I.setErrors({ accountMismatch: true });
    } else {
      this.form_I.setErrors(null);
    }
  }

  close (data?: any) {
    console.log('Closing drawer')
    this.gstinDoc = ''
    this.panDoc = ''
    this.passbook = ''
    this.chequeDoc = ''
    this.resetForm()

    // Emit to parent
    this.closeDrawer.emit(data)
  }

  transformData (formData: Record<string, any>) {
    const transformedData: Record<string, any> = {}

    Object.keys(formData).forEach(key => {
      if (key.endsWith('_old')) {
        const baseKey = key.replace('_old', '')
        // const checkObjectNew = typeof formData[baseKey] === 'object' && formData[baseKey] !== null && !Array.isArray(formData[baseKey]);
        // const checkObjectOld = typeof formData[key] === 'object' && formData[key] !== null && !Array.isArray(formData[key]);

        // const nameKeys = ['make','model','variant']
        // const checkNameKey = nameKeys.includes(baseKey)
        // const fachKey= checkNameKey ? 'id' : 'name'
        transformedData[baseKey] = {
          // old: checkObjectOld ? formData[key][fachKey]  || '' : formData[key] || '',
          // new: checkObjectNew ? formData[baseKey][fachKey]  || '' : formData[baseKey] || '',
          old: formData[key] || '',
          new: formData[baseKey] || ''
        }
      }
    })

    return { data: transformedData }
  }
  onEnterKey (event: any): void {
    event.preventDefault() // prevent form submission
    if (this.formControls['searchValue']?.value && !this.showSubmitButton) {
      // this.searchClick()
    }
  }

  submitForm1 () {
    console.log('FormControl:------------', this.form_I.value)

    const formNewOldData = this.transformData(this.form_I.value)
    console.log('formNewOldData', formNewOldData)

    this.isSubmitted_I = true
    this.form_I.removeControl('searchValue')

    if (this.form_I.invalid) {
      this.api.toast('warning', 'Please fill in all required fields')
      return
    }

    const formData = this.form_I.value
    console.log(formData, 'formData')

    this.api.IsLoading()
    let finalData: any = {
      firm_name: formData.firmName,
      account_holder_name:formData.accountHolder,
      account_number: formData.accountNumber,
      gstin_number: formData.gstin,
      pan_number: formData.pan,
      tds_percentage: formData.tdsPercent,
      // gstin_doc: formData.gstin_num|| 'hgavfsjhdgcva',
      // pan_doc: formData.pan_doc || ' JSHDFGBHJVJ',
      // cancle_cheque: formData.chequeDoc,
      // passbook_image: formData.passbookDoc ||"shgdhjfa",
      status: formData.status,
      remark: formData.remark || 'please change the name.',
      // other_doc: this.otherDocPayload,
      // isUser: false,
      // data: formNewOldData.data
    }
    const payload = {
      ...finalData,
      pan_doc: this.panDoc || null,
      gstin_doc: this.gstinDoc || null,
      passbook_image: this.passbook || null,
      cancle_cheque: this.chequeDoc || null
    };
    console.log('Final payload to submit:', payload);
    // this.encryptedDoc.forEach((item: any) => {
    //   const keys = Object.keys(item)
    //   finalData[keys[0]] = item[keys[0]]
    // })

    console.log('Final data:', finalData)

    if (this.isEdit) {
      finalData = {
        ...payload,
        id: this.ruleEditData.id,
      }
    }

    const url = this.isEdit
      ? 'v1/bpm/editFirm'
      : 'v1/bpm/addFirm'
    this.api.HttpPost(url, payload).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['data']['message'])
          this.close({ success: true })
        } else {
          this.api.toast('warning', result['data']['message'])
        }
        this.resetForm()
      },
      err => {
        console.log('Error:', err)
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }
}
