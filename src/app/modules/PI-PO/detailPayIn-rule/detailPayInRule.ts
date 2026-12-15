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
import * as CryptoJS from 'crypto-js'
import { Router } from '@angular/router'

@Component({
  selector: 'payInDetailModel',
  templateUrl: './detailPayInRule.html',
  styleUrls: ['./detailPayInRule.css']
})
export class payInDetailModelComponenet implements OnInit {
  @Input() renewalID: any
  @Input() isDetailDrawerOpen: boolean = true
  @Input() formType: any
  @Input() detailDocumentData: any = []
  @Input() detailsData: any
  @Input() tableHedars: any
  @Input() detailsHeading: String = ''
  @Input() redirectUrl: String = ''
  @Input() isEditMode: boolean = false
  @Output() closeDrawer = new EventEmitter<any>()

  form_I: FormGroup
  documentsData: any
  row: any
  remarkList: any
  fieldArr: any
  bpmHeading!: any
  groupedFields: any
  leadStatus: any
  claimDocuments: any
  companyDetail: any
  historyGrouped: any[] = [];
  kycDocuments: any
  isAccordionOpen: boolean[] = [];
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
      changes['isDetailDrawerOpen'].currentValue === true
    ) {
      console.log('hello')
      console.log('DetailsData:- ', this.detailsData)
      this.preparePayInDetails()
    }

    if (
      changes['isDetailDrawerOpen'] &&
      changes['isDetailDrawerOpen']?.currentValue === true &&
      changes['formType']?.previousValue === 'edit'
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
    this.isAccordionOpen = this.historyGrouped?.map(() => false) || [];
  }

  toggleAccordion(index: number) {
  this.isAccordionOpen[index] = !this.isAccordionOpen[index];
}
  preparePayInDetails() {
  if (!this.detailsData?.data) return;

  const current = this.detailsData.data.current;
  const history = this.detailsData.data.history || [];

  this.groupedFields = {};
  this.historyGrouped = [];   // NEW
  this.remarkList = history;

  // ----------- GROUP STRUCTURE FOR CURRENT & HISTORY -----------
  const createEmptyGroup = () => ({
    "Basic Details": [],
    "States": [],
    "RTO": [],
    "Broker Name": [],
    "Insurance Company": [],
    "LOB": [],
    "Product": [],
    "Sub Product": [],
    "File Type": [],
    "Make": [],
    "Model": [],
    "Classes": [],
    "Policy Type": [],
    "NCB": [],
    "Add-ons": [],
    "Booking Mode": [],
    "Discount Base": [],
    "Pay-In Base": [],
    "Decline RTO": [],
    "Decline Make": [],
    "Decline Model": [],
    "Decline Fuel Type": [],
  });

  const fillGroups = (data: any, grouped: any) => {
    const push = (section: string, label: string, value: any) => {
      if (!value && value !== 0) return;
      grouped[section].push({ label, value });
    };

    const basicFields = [
      "cc_gvw_sc_agg",
      "vehicle_age",
      "discount",
      "total_payin",
      "createdAt",
      "updatedAt"
    ];

    basicFields.forEach(key =>
      push("Basic Details", this.api.toTitleCase(key.replace(/_/g, " ")), data[key])
    );

    data?.state?.forEach((s: any) =>
      push("States", "State", s.name)
    );

    data?.rto?.forEach((r: any) =>
      push("RTO", "RTO", r.rtoFullName || r.name)
    );

    data?.broker_name?.forEach((b: any) =>
      push("Broker Name", "Broker", b.name)
    );

    data?.insurance_Company?.forEach((c: any) =>
      push("Insurance Company", "Insurer", c.name)
    );

    data?.lob?.forEach((l: any) =>
      push("LOB", "LOB", l.name)
    );

    data?.product?.forEach((p: any) =>
      push("Product", "Product", p.name)
    );

    data?.sub_product?.forEach((p: any) =>
      push("Sub Product", "Sub Product", p?.name || "N/A")
    );

    data?.file_type?.forEach((f: any) =>
      push("File Type", "File Type", f?.name)
    );

    data?.make?.forEach((m: any) =>
      push("Make", "Make", m.name)
    );

    data?.model?.forEach((m: any) =>
      push("Model", "Model", m.name)
    );

    data?.classes?.forEach((c: any) =>
      push("Classes", "Class", c?.name || "N/A")
    );

    data?.policy_type?.forEach((pt: any) =>
      push("Policy Type", "Policy Type", pt.name)
    );

    data?.ncb?.forEach((n: any) =>
      push("NCB", "NCB", n.name)
    );

    data?.add_on?.forEach((a: any) =>
      push("Add-ons", "Add-on", a.name)
    );

    data?.booking_mode?.forEach((b: any) =>
      push("Booking Mode", "Mode", b.name)
    );

    data?.discount_base?.forEach((d: any) =>
      push("Discount Base", "Discount Base", d.name)
    );

    data?.pay_in_base?.forEach((d: any) =>
      push("Pay-In Base", "Pay-In Base", d.name)
    );

    data?.decline_rto?.forEach((r: any) =>
      push("Decline RTO", "Decline RTO", r?.rtoFullName || r?.name)
    );

    data?.decline_make?.forEach((m: any) =>
      push("Decline Make", "Decline Make", m?.name)
    );

    data?.decline_model?.forEach((m: any) =>
      push("Decline Model", "Decline Model", m?.name)
    );

    data?.decline_fuel_types?.forEach((f: any) =>
      push("Decline Fuel Type", "Fuel Type", f?.name)
    );
  };

  // ---------- PROCESS CURRENT ----------
  this.groupedFields = createEmptyGroup();
  fillGroups(current, this.groupedFields);

  // ---------- PROCESS HISTORY ----------
  this.historyGrouped = history.map((record: any, index: number) => {
    const group = createEmptyGroup();
    fillGroups(record.old_data, group);

    return {
      id: record.history_id,
      savedAt: record.saved_at,
      grouped: group
    };
  });

  console.log("FINAL CURRENT:", this.groupedFields);
  console.log("FINAL HISTORY:", this.historyGrouped);
}

  

// preparePayInDetails() {
//   if (!this.detailsData?.data) return;

//   // FIX: Correct API mapping
//   const current = this.detailsData.data.current;
//   const history = this.detailsData.data.history || [];

//   this.groupedFields = {};
//   this.remarkList = history;

//   // Create groups
//   this.groupedFields = {
//     "Basic Details": [],
//     "States": [],
//     "RTO": [],
//     "Broker Name": [],
//     "Insurance Company": [],
//     "LOB": [],
//     "Product": [],
//     "Sub Product": [],
//     "File Type": [],
//     "Make": [],
//     "Model": [],
//     "Classes": [],
//     "Policy Type": [],
//     "NCB": [],
//     "Add-ons": [],
//     "Booking Mode": [],
//     "Discount Base": [],
//     "Pay-In Base": [],
//     "Decline RTO": [],
//     "Decline Make": [],
//     "Decline Model": [],
//     "Decline Fuel Type": [],
//     "Other Details": [],
//   };

//   const push = (section: string, label: string, value: any) => {
//     if (!value && value !== 0) return;
//     this.groupedFields[section].push({ label, value });
//   };

//   // BASIC FIELDS
//   const basicFields = [
//     "cc_gvw_sc_agg",
//     "vehicle_age",
//     "discount",
//     "total_payin",
//     "createdAt",
//     "updatedAt"
//   ];
//   basicFields.forEach(key =>
//     push("Basic Details", this.api.toTitleCase(key.replace(/_/g, " ")), current[key])
//   );

//   // STATE
//   current?.state?.forEach((s: any) =>
//     push("States", "State", s.name)
//   );

//   // RTO
//   current?.rto?.forEach((r: any) =>
//     push("RTO", "RTO", r.rtoFullName || r.name)
//   );

//   // BROKER
//   current?.broker_name?.forEach((b: any) =>
//     push("Broker Name", "Broker", b.name)
//   );

//   // INSURER
//   current?.insurance_Company?.forEach((c: any) =>
//     push("Insurance Company", "Insurer", c.name)
//   );

//   // LOB
//   current?.lob?.forEach((l: any) =>
//     push("LOB", "LOB", l.name)
//   );

//   // PRODUCT
//   current?.product?.forEach((p: any) =>
//     push("Product", "Product", p.name)
//   );

//   // SUB PRODUCT
//   current?.sub_product?.forEach((p: any) =>
//     push("Sub Product", "Sub product", p?.name || "N/A")
//   );

//   // FILE TYPE
//   current?.file_type?.forEach((f: any) =>
//     push("File Type", "File Type", f.name)
//   );

//   // MAKE
//   current?.make?.forEach((m: any) =>
//     push("Make", "Make", m.name)
//   );

//   // MODEL
//   current?.model?.forEach((m: any) =>
//     push("Model", "Model", m.name)
//   );

//   // CLASSES
//   current?.classes?.forEach((c: any) =>
//     push("Classes", "Class", c?.name || "N/A")
//   );

//   // POLICY TYPE
//   current?.policy_type?.forEach((pt: any) =>
//     push("Policy Type", "Policy Type", pt.name)
//   );

//   // NCB
//   current?.ncb?.forEach((n: any) =>
//     push("NCB", "NCB", n.name)
//   );

//   // ADD ON
//   current?.add_on?.forEach((a: any) =>
//     push("Add-ons", "Add-on", a.name)
//   );

//   // BOOKING MODE
//   current?.booking_mode?.forEach((b: any) =>
//     push("Booking Mode", "Mode", b.name)
//   );

//   // DISCOUNT BASE
//   current?.discount_base?.forEach((d: any) =>
//     push("Discount Base", "Discount Base", d.name)
//   );

//   // PAY-IN BASE
//   current?.pay_in_base?.forEach((d: any) =>
//     push("Pay-In Base", "Pay-In Base", d.name)
//   );

//   // DECLINE RTO
//   current?.decline_rto?.forEach((r: any) =>
//     push("Decline RTO", "Decline RTO", r?.rtoFullName || r?.name)
//   );

//   // DECLINE MAKE
//   current?.decline_make?.forEach((m: any) =>
//     push("Decline Make", "Decline Make", m.name)
//   );

//   // DECLINE MODEL
//   current?.decline_model?.forEach((m: any) =>
//     push("Decline Model", "Decline Model", m.name)
//   );

//   // DECLINE FUEL TYPE
//   current?.decline_fuel_types?.forEach((f: any) =>
//     push("Decline Fuel Type", "Fuel Type", f?.name)
//   );

//   // DOCUMENTS
//   this.claimDocuments = [];
//   this.kycDocuments = [];

//   if (current.policy_doc) {
//     this.claimDocuments.push({ key: "Policy Document", value: current.policy_doc });
//   }

//   if (Array.isArray(current.other_doc)) {
//     current.other_doc.forEach((doc: any, i: number) =>
//       this.claimDocuments.push({ key: `Other Document ${i + 1}`, value: doc })
//     );
//   }

//   console.log("FINAL GROUPED OUTPUT:", this.groupedFields);
// }


  getGroupKeys (obj: any): string[] {
    if (!obj || typeof obj !== 'object') return []
    return Object.keys(obj)
  }

  get formControls () {
    return this.form_I.controls
  }

    getGroupedByLabel(fields: any[]): any[] {
    const grouped: { [key: string]: any[] } = {}

    fields.forEach((field) => {
      if (!grouped[field.label]) {
        grouped[field.label] = []
      }
      grouped[field.label].push(field.value)
    })

    return Object.keys(grouped).map((label) => ({
      label: label,
      values: grouped[label],
    }))
  }

  createForm () {
    const formGroup: Record<string, any> = {} // Explicitly define the type

    this.form_I = this.formBuilder.group(formGroup)
  }

  close (data?: any) {
    console.log('Closing drawer')
    this.resetForm()
    this.router.navigate([this.redirectUrl])

    // Emit to parent
    this.closeDrawer.emit(data)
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

  async openDecryptedLink (encryptedUrl: any) {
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
