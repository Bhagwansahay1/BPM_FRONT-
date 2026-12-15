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
import { Router } from '@angular/router'

@Component({
  selector: 'Add-PayIn-Rule',
  templateUrl: './addRulePayIn.html',
  styleUrls: ['./addRulePayIn.css']
})
export class AddPayInRuleComponent implements OnInit {
  @Input() isDrawerOpen: boolean = true
  @Input() formType: any
  @Input() editRuleData: any
  @Input() cpId: any
  @Input() isEditMode: boolean = false
  @Input() historyData: any[] = [] as any[];
  @Output() closeDrawer = new EventEmitter<any>()

  form_I: FormGroup
  isSubmitted_I = false
  searchTxt: string = ''
  fieldArr: any = []
  maxDate: any = ''
  isEdit: boolean = false
  ruleEditData!: any
  fieldsLoaded = false
  policyData: any = []
  endorsementFields: any = []
  endorsementType: any = []
  selectedFiles: any = []
  otherDocPayload: any = []
  encryptedDoc: any = []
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
  pinCodeArr: any = []
  cityArr: any = []
  stateArr: any = []
  pinCodes: any = []
  debounceFetchPinCodeData: any
  matchedFieldsCurrent: any[] = []
  matchedFieldsNew: any[] = []
  visibleFields: any[] = []
  remarkField: any[] = []
  user_type: any
  cpBankDetails: any = []
  ruleId: any
  isSelectAllChanging: any = false;
  blockedDateRanges: {
    [agentId: string]: { startDate: Date; endDate: Date }[]
  } = {}

  validationMap: {
    [key: string]: { replacePattern: RegExp; maxLength: number }
  } = {
      utr_number: { replacePattern: /[^A-Z0-9]/g, maxLength: 22 },
      state: { replacePattern: /[^a-zA-Z\s]/g, maxLength: 15 },
      payout: { replacePattern: /[^0-9]/g, maxLength: 50 },
      mobile_no: { replacePattern: /[^0-9]/g, maxLength: 10 }
    }

  dropdownConfig: {
    [key: string]: {
      url: string;
      dataKey?: string;             // where in result.data the array lives (optional)
      dependsOn?: string;           // parent field keyName
      buildPostData?: (parentValue: any, formValue?: any) => any;
      mapFn: (x: any) => any;
    };
  } = {

      state: {
        url: 'v1/bpm/getState',
        dataKey: 'state',  // optional if API returns direct array
        mapFn: (x: any) => ({
          name: x.state || x.name,
          id: x.stateId || x.id,
          stateId: x.stateId || x.id,
          ...x
        })
      },
      broker_name: {
        url: 'v1/bpm/getBroker',
        // result.data is an array → no dataKey
        mapFn: (x: any) => ({
          name: x.name,
          id: x.id,
          ...x
        })
      },

      insurance_Company: {
        url: 'v1/bpm/getOfflineInsurer',
        mapFn: (x: any) => ({
          name: x.insurerName,
          id: x.id || x.insurer_id || x.company_id,
          ...x
        })
      },

      lob: {
        url: 'v1/bpm/getLob',
        mapFn: (x: any) => ({
          name: x.name,
          id: x.id || x.lob_id,
          ...x
        })
      },

      // Vehicle class for rating (your "Class" field)
      class: {
        url: 'v1/bpm/getClassByProduct',
        dependsOn: 'product',
        buildPostData: (product: any) => {
          const arr = Array.isArray(product) ? product : [product];
          return {
            product: arr.map((p: any) => p.id || p.product_id)
          }
        },
        mapFn: (x: any) => ({
          name: x,
          id: x
        })
      },

      // vehicle_age: {
      //   url: 'v1/bpm/getVehicleAge',
      //   mapFn: (x: any) => ({
      //     name: x.label || x.name || x.age_range,
      //     id: x.id || x.code,
      //     ...x
      //   })
      // },

      // ---------------- DEPENDENT DROPDOWNS ----------------

      // RTO is handled manually in onSelectChange - removed from dependency system
      // Fuel type is built manually from model selection in buildFuelOptionsFromModel()

      // Sub Product depends on Product
      // sub_product: {
      //   url: 'v1/bpm/getSubProduct',
      //   dependsOn: 'product',
      //   buildPostData: (product: any) => ({
      //     productId: product.id || product.product_id
      //   }),
      //   mapFn: (x: any) => ({
      //     name: x.sub_product || x.sub_product_name || x.name,
      //     id: x.id || x.sub_product_id,
      //     ...x
      //   })
      // },

      // ---------------- MMV (Make / Model / Variant) ----------------

      make: {
        url: 'v1/bpm/getAllMakeData',
        dependsOn: 'product',
        buildPostData: (product: any) => {
          const arr = Array.isArray(product) ? product : [product];
          console.log(product,arr, " product in buildPostData of make");
          return {
            vehicleType: arr.map((p: any) => p)
          }
        },
        mapFn: (x: any) => ({
          name: x.make,
          id: x.makeId,
          ...x
        })
      },

      model: {
        url: 'v1/bpm/getAllModelData',
        dependsOn: 'make',
        buildPostData: (make: any, formValue: any) => {
          const makes = Array.isArray(make) ? make : [make];
          const products = formValue?.product ? (Array.isArray(formValue.product) ? formValue.product : [formValue.product]) : [];

          return {
            makeId: makes.map((m: any) => m.id || m.makeId),
            vehicleType: products.length > 0 ? products.map((p: any) => p.id || p.product_id) : [1] // Default to 1 if no product
          }
        },
        mapFn: (x: any) => ({
          name: x.model,
          id: x.modelId,
          fuel: x.fuelType,
          ...x
        })
      },


      // CC / GVW / Seating capacity / Aggregate – depends on Class (usually)

    };

  async loadRTOWithStateIds(stateIds: number[]): Promise<any[]> {
  console.log('Loading RTO with state IDs:', stateIds);
  this.api.IsLoading();

  try {
    const result: any = await this.api.HttpPost(
      'v1/bpm/getRtosByStateId',
      { stateId: stateIds }
    );

    this.api.HideLoading();

    if (result.status === 'success') {
      const raw = result.data;
      let arr: any[] = [];

      if (Array.isArray(raw)) {
        arr = raw.flatMap((item: any) => item.rtos || []);
      }

      const options = arr.map((x: any) => ({
        name: `${x.RTO_Code} - ${x.registered_city_name}`,
        id: x.id,
        stateId: x.stateId,
        city: x.registered_city_name,
        code: x.RTO_Code,
        ...x
      }));

      // Update fieldArr
      const idx = this.fieldArr.findIndex((f: any) => f.keyName === 'rto');
      if (idx !== -1) {
        this.fieldArr[idx].option = options;
      }

      // Update visibleFields
      const visibleIdx = this.visibleFields.findIndex((f: any) => f.keyName === 'rto');
      if (visibleIdx !== -1) {
        this.visibleFields[visibleIdx].option = options;
      }

      console.log('RTO options loaded:', options.length);

      return options; // ✅ IMPORTANT: return so caller can use it
    } else {
      this.api.toast('warning', result.message || 'Failed to load RTOs');
      return [];
    }

  } catch (error) {
    this.api.HideLoading();
    console.error('Error loading RTOs:', error);
    this.api.toast('error', 'Failed to load RTOs');
    return [];
  }
}


  multiFetchConfig: any = {
    filterApi: {
      url: "v1/bpm/getFilters",
      mapKeys: {
        policy_type: {
          dataKey: "policy_type",
          mapFn: (x: any) => ({
            name: x,
            id: x,
            ...x
          })
        },
        product: {
          dataKey: "products",
          mapFn: (x: any) => ({
            name: x.name,
            id: x.id,
            ...x
          })
        },
        file_type: {
          dataKey: "file_type",
          mapFn: (x: any) => ({
            name: x,
            id: x
          })
        },
        discount_base: {
          dataKey: "discount_Base",
          mapFn: (x: any) => ({ name: x, id: x })
        },

        pay_in_base: {
          dataKey: "payIn_Base",
          mapFn: (x: any) => ({ name: x, id: x })
        },

        booking_mode: {
          dataKey: "booking_Modes",
          mapFn: (x: any) => ({ name: x, id: x })
        },

        ncb: {
          dataKey: "ncb_with_without",
          mapFn: (x: any) => ({ name: x, id: x })
        },

        add_on: {
          dataKey: "cpa_with_without",
          mapFn: (x: any) => ({ name: x, id: x })
        },
        
        vehicle_age: {
          dataKey: "vehicle_age",
          mapFn: (x: any) => ({ name: x, id: x })
        },
        // class: {
        //   dataKey: "class",
        //   mapFn: (x: any) => ({
        //     name: x.class || x.name,
        //     id: x.id,
        //     ...x
        //   })
        // }
      }
    }
  }



  onSelectChange(_: any, keyName: string) {
    const value = this.form_I.get(keyName)?.value;
    console.log(keyName, value, _, "+++++++++++++++");

    this.getOptionChange(value, keyName);

    if (keyName === 'rto') {
      // RTO changed → no further dependencies
      const newUpdaterto = value.slice(1);
      console.log('RTO changed, new values:', newUpdaterto);
      this.form_I.patchValue({
        ['rto']: newUpdaterto
      });
    }

    if (keyName === 'model') {
      this.buildFuelOptionsFromModel();
    }

    // Handle RTO loading for state changes
    if (keyName === 'state' && value && Array.isArray(value) && value.length > 0) {
      // Clear existing RTO selection when state changes
      const rtoControl = this.form_I.get('rto');
      if (rtoControl) {
        rtoControl.setValue([]);
      }
      
      const states = Array.isArray(value) ? value : [value];
      const hasSelectAll = states.some((item: any) => item && item.id === 'SELECT_ALL');

      if (hasSelectAll) {
        // Get all state IDs from loaded options dynamically
        const stateField = this.fieldArr.find((f: any) => f.keyName === 'state');
        const allStateIds = stateField?.option?.map((opt: any) => opt.stateId || opt.id).filter((id: any) => id != null) || [];
        if (allStateIds.length > 0) {
          this.loadRTOWithStateIds(allStateIds);
        }
      } else {
        // Normal state selection
        const stateIds = states.map((s: any) => s && (s.stateId || s.id)).filter((id: any) => id != null);
        if (stateIds.length > 0) {
          this.loadRTOWithStateIds(stateIds);
        }
      }
      return; // Don't call handleDependencies for state
    }

    this.handleDependencies(keyName, value);
  }

  constructor(
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router
  ) {
    // this.debounceFetchPinCodeData = this.debounce(
    //   this.getPinCode.bind(this),500
    // )

    // Initialize with basic fields
    this.form_I = this.formBuilder.group({
      selectedPolicy: ['', Validators.required],
      selectedEndorse: ['', Validators.required]
    })
  }

  async ngOnChanges(changes: SimpleChanges) {
    if (changes['isDrawerOpen']?.currentValue === true) {
      if (this.isEditMode && this.formType === 'edit') {
        setTimeout(() => {
          this.applyEditPatch();
        }, 300);
      }
    }

    if (changes['isDrawerOpen']?.currentValue === false) {
      this.resetForm();
    }
  }


  async applyEditPatch() {
    if (!this.isEditMode || !this.editRuleData) return;

    this.ruleId = this.editRuleData.id ?? this.editRuleData.ruleId ?? null;
    if (!this.ruleId) return;

    this.isEdit = true;
    this.ruleEditData = this.editRuleData;

    console.log('=== STARTING EDIT PATCH ===');
    console.log('Edit data:', this.editRuleData);
    
    // Load form structure and options first
    await this.getFormFields();
    await this.loadMultiApiOptions("filterApi");
    
    // Load all independent dropdowns (exclude fuel type as it's built from models)
    const rootDropdowns = this.fieldArr
      .filter((f: any) => f.inputType === 'dropDown')
      .map((f: any) => f.keyName)
      .filter(
        (key: string) =>
          !this.dropdownConfig[key]?.dependsOn &&
          !this.multiFetchConfig.filterApi.mapKeys[key] &&
          key !== 'fule_type' // Exclude fuel type
      );
    await Promise.all(rootDropdowns.map((k: string) => this.loadFieldOptions(k)));
    
    // Process the edit data
    const processedData = { ...this.editRuleData };
    console.log(processedData," processedData");
    
    // Handle state field - convert array of objects to proper format
    if (processedData.state && Array.isArray(processedData.state)) {
      const stateField = this.fieldArr.find((f: any) => f.keyName === 'state');
      console.log('Processing state field:',stateField);
      if (stateField?.option) {
        processedData.state = stateField.option.filter((opt: any) => 
          processedData.state.some((s: any) => (s.stateId || s) === (opt.stateId || opt.id))
        );
      }
    }
    console.log(processedData.state, " processedData.state");
    
    // Handle RTO field - load RTOs based on states first
    if (processedData.state && Array.isArray(processedData.state)) {
      const stateIds = processedData.state.map((s: any) => s.stateId || s.id).filter((id: any) => id != null);
      if (stateIds.length > 0) {
        // this.loadRTOWithStateIds(stateIds);
        await this.loadRTOWithStateIds(stateIds);
        // Now convert RTO data
        if (processedData.rto && Array.isArray(processedData.rto)) {
          const rtoField = this.fieldArr.find((f: any) => f.keyName === 'rto');
          console.log(rtoField," rtoField===>>",rtoField.option);
          if (rtoField?.option) {
            if (typeof processedData.rto[0] === 'number') {
              console.log('RTO data are IDs, converting to objects');
              // Convert IDs to objects
              processedData.rto = rtoField.option.filter((opt: any) => processedData.rto.includes(opt.id));
            } else {
              console.log('RTO data are objects, matching by ID');
              // Already objects, match by ID
              processedData.rto = rtoField.option.filter((opt: any) => 
                processedData.rto.some((r: any) => r === opt.id)
              );
            }
          }
        }
      }
    }
    
    // Handle dependent dropdowns - load make and model based on product
    if (processedData.product && Array.isArray(processedData.product)) {
      const productDataFirst = processedData.product.map((p: any) => p.id);
      await this.loadFieldOptions('make', productDataFirst);
      
      if (processedData.make && Array.isArray(processedData.make)) {
        console.log('Loading model options for edit patch', processedData.product);
        // Set product in form for model API context
        // const productData = processedData.product.map((p: any) => p.id);
        this.form_I.patchValue({ product: processedData.product }, { emitEvent: false });
        await this.loadFieldOptions('model', processedData.make);
      }
    }
    
    // Handle classes field (nested structure)
    if (processedData.classes && Array.isArray(processedData.classes)) {
      // Load class options first
      if (processedData.product && Array.isArray(processedData.product)) {
        await this.loadFieldOptions('class', processedData.product);
      }
      
      const classField = this.fieldArr.find((f: any) => f.keyName === 'class');
      if (classField?.option && processedData.classes[0]?.id?.classes) {
        const classNames = processedData.classes[0].id.classes;
        processedData.class = classField.option.filter((opt: any) => 
          classNames.includes(opt.name || opt.id)
        );
      }
    }
    
    // Handle vehicle_age (date field)
    if (processedData.vehicle_age) {
      processedData.vehicle_age = new Date(processedData.vehicle_age);
    }
    
    // Handle fuel type from model data
    if (processedData.model && Array.isArray(processedData.model)) {
      const fuels = [...new Set(processedData.model.map((m: any) => m.fuel || m.fuelType).filter(Boolean))];
      if (fuels.length > 0) {
        const fuelOptions = fuels.map(f => ({ id: f, name: f }));
        const fuelField = this.fieldArr.find((f: any) => f.keyName === 'fule_type');
        if (fuelField) fuelField.option = fuelOptions;
        
        const visibleFuelField = this.visibleFields.find((f: any) => f.keyName === 'fule_type');
        if (visibleFuelField) visibleFuelField.option = fuelOptions;
        
        processedData.fule_type = fuelOptions;
      }
    }
    
    // Handle simple string fields that need object conversion
    const stringToObjectFields = ['discount_base', 'pay_in_base', 'ncb', 'booking_mode', 'add_on'];
    stringToObjectFields.forEach(fieldKey => {
      if (processedData[fieldKey] && Array.isArray(processedData[fieldKey])) {
        const field = this.fieldArr.find((f: any) => f.keyName === fieldKey);
        if (field?.option) {
          processedData[fieldKey] = field.option.filter((opt: any) => 
            processedData[fieldKey].some((item: any) => 
              (item.id || item.name || item) === (opt.id || opt.name)
            )
          );
        }
      }
    });
    
    // Handle other array fields that need object conversion
    const arrayFields = ['broker_name', 'insurance_Company', 'lob', 'policy_type', 'file_type'];
    arrayFields.forEach(fieldKey => {
      if (processedData[fieldKey] && Array.isArray(processedData[fieldKey])) {
        const field = this.fieldArr.find((f: any) => f.keyName === fieldKey);
        if (field?.option) {
          processedData[fieldKey] = field.option.filter((opt: any) => 
            processedData[fieldKey].some((item: any) => {
              if (typeof item === 'string' || typeof item === 'number') {
                return item === opt.id || item === opt.name;
              }
              return item.id === opt.id || item.name === opt.name;
            })
          );
        }
      }
    });
    
    // Handle decline fields (they come pre-populated from API)
    const declineFields = ['decline_rto', 'decline_make', 'decline_model', 'decline_fuel_types'];
    declineFields.forEach(fieldKey => {
      if (processedData[fieldKey] && Array.isArray(processedData[fieldKey])) {
        const field = this.fieldArr.find((f: any) => f.keyName === fieldKey);
        if (field) field.option = processedData[fieldKey];
        
        const visibleField = this.visibleFields.find((f: any) => f.keyName === fieldKey);
        if (visibleField) visibleField.option = processedData[fieldKey];
      }
    });
    
    // Set all form values
    Object.keys(processedData).forEach(key => {
      const control = this.form_I.get(key);
      if (control && processedData[key] !== null && processedData[key] !== undefined) {
        console.log(`Setting ${key}:`, processedData[key]);
        control.setValue(processedData[key], { emitEvent: false });
        control.markAsDirty();
        control.updateValueAndValidity({ emitEvent: false });
      }
    });
    
    console.log('=== FINAL FORM VALUES ===:', this.form_I.value);
  }



  async patchDeclineField(parentKey: string, declineKey: string) {
    const val = this.editRuleData[declineKey];

    if (val && this.form_I.get(declineKey)) {
      this.form_I.get(declineKey)?.patchValue(val);
    }
  }


  async patchDependency(parentKey: string, childKey: string) {
    if (!this.form_I.get(parentKey)) return;

    const parentVal = this.editRuleData[parentKey];
    if (!parentVal) return;

    this.form_I.get(parentKey)?.patchValue(parentVal);

    await this.loadFieldOptions(childKey, parentVal);

    if (this.editRuleData[childKey]) {
      this.form_I.get(childKey)?.patchValue(this.editRuleData[childKey]);
    }
  }

  async handleDependentDropdownPatch(parentKey: string, childKey: string) {
    const parentVal = this.ruleEditData[parentKey];
    if (!parentVal) return;

    // Patch parent value first
    this.form_I.get(parentKey)?.patchValue(parentVal);

    // Load child options
    await this.loadFieldOptions(childKey, parentVal);

    // Patch child value
    if (this.ruleEditData[childKey]) {
      this.form_I.get(childKey)?.patchValue(this.ruleEditData[childKey]);
    }
  }


  resetForm() {
    this.form_I.reset()
    this.fieldArr = []
    this.isEdit = false
    this.fieldsLoaded = false
    this.endorsementType = []
    this.matchedFields = []
    this.matchedFieldsdoc = []
    this.financerData = []
    this.pinCodeArr = []
    this.cpBankDetails = []
    this.remarkField = []
    this.visibleFields = []
  }

  async ngOnInit() {
    console.log(this.historyData, " history data");

    if (!this.historyData) this.historyData = [];
    this.user_type = this.api.GetUserData('Type');
    this.maxDate = moment().format('YYYY-MM-DD');

    this.resetForm();

    /** Step 1: fetch form fields */
    await this.getFormFields();

    // 🔁 After form is ready, hook decline dropdown sync
    this.registerDeclineSyncListeners();

    /** Step 2: fetch ALL multi-dropdowns from one API call */
    await this.loadMultiApiOptions("filterApi");

    /** Step 3: fetch all independent dropdowns (non-dependent) */
    const rootDropdowns = this.fieldArr
      .filter((f: any) => f.inputType === 'dropDown')
      .map((f: any) => f.keyName)
      .filter(
        (key: string) =>
          !this.dropdownConfig[key]?.dependsOn &&
          !this.multiFetchConfig.filterApi.mapKeys[key]
      );

    await Promise.all(rootDropdowns.map((k: string) => this.loadFieldOptions(k)));
  }

  private registerDeclineSyncListeners(): void {
    const mapping: { [key: string]: string } = {
      rto: 'decline_rto',
      make: 'decline_make',
      model: 'decline_model',
      fule_type: 'decline_fuel_types',   // 👉 change if your keyName is different
      // if your field key for fuel is 'fule_type' / 'decline_fule_type', adjust here:
      // 'fule_type': 'decline_fule_type'
    };

    Object.entries(mapping).forEach(([sourceKey, declineKey]) => {
      const ctrl = this.form_I.get(sourceKey);
      if (!ctrl || !this.form_I.get(declineKey)) return;

      // Initial sync (in case edit mode / pre-filled)
      this.updateDeclineOptions(sourceKey, declineKey);

      // Live sync whenever original dropdown changes
      ctrl.valueChanges.subscribe(() => {
        this.updateDeclineOptions(sourceKey, declineKey);
      });
    });
  }

  isInvalidDate = (date: any): boolean => {
    const blocked = this.blockedDateRanges[this.cpId] || []
    const check = new Date(date.toDate())
    check.setHours(0, 0, 0, 0)

    return blocked.some(
      range => check >= range.startDate && check <= range.endDate
    )
  }

  sanitizeInput(event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    const fieldRule = this.validationMap[name]

    if (fieldRule) {
      let value = inputElement.value

      // Use the replacePattern directly
      value = value.toUpperCase()
      value = value.replace(fieldRule.replacePattern, '')

      // Apply max length
      value = value.substring(0, fieldRule.maxLength)

      inputElement.value = value
      this.form_I.get(name)?.setValue(value, { emitEvent: false })
    }
  }

  private updateDeclineOptions(
    sourceKey: string,
    declineKey: string
  ): void {
    const sourceCtrl = this.form_I.get(sourceKey);
    const declineCtrl = this.form_I.get(declineKey);

    if (!sourceCtrl) return;

    // Normalise selected value(s) → always an array
    const rawVal = sourceCtrl.value;
    const selected = Array.isArray(rawVal)
      ? rawVal
      : rawVal
        ? [rawVal]
        : [];

    let options: any[] = [];

    // Handle SELECT_ALL case
    if (selected.length === 1 && selected[0]?.id === 'SELECT_ALL' && selected[0]?.allIds) {
      // Get all options from the source field
      const sourceField = this.fieldArr.find((f: any) => f.keyName === sourceKey);
      options = sourceField?.option || [];
      console.log(`SELECT_ALL detected for ${sourceKey}, setting ${options.length} options for ${declineKey}`);
    } else {
      // Normal case - use selected items
      options = [...selected];
    }

    // Update in fieldArr (master config)
    const declineField = this.fieldArr.find(
      (f: any) => f.keyName === declineKey
    );
    if (declineField) {
      declineField.option = options;
    }

    // Update in visibleFields if you’re using it for rendering
    const visibleDeclineField = this.visibleFields.find(
      (f: any) => f.keyName === declineKey
    );
    if (visibleDeclineField) {
      visibleDeclineField.option = options;
    }

    // Adjust decline control value so it doesn't contain invalid items
    if (declineCtrl) {
      let declineVal = declineCtrl.value;

      if (Array.isArray(declineVal)) {
        declineVal = declineVal.filter((v: any) =>
          options.some((o: any) => o.id === v.id)
        );
      } else if (
        declineVal &&
        !options.some((o: any) => o.id === declineVal.id)
      ) {
        declineVal = null;
      }

      declineCtrl.setValue(declineVal, { emitEvent: false });
      declineCtrl.updateValueAndValidity({ emitEvent: false });
    }
  }

  selectManufacturingYear(): Promise<void> {
    return new Promise(resolve => {
      const currentYear = new Date().getFullYear()
      const startYear = 1950
      this.manufacturingYears = []

      for (let year = currentYear; year >= startYear; year--) {
        this.manufacturingYears.push({ name: year.toString(), value: year })
      }

      const optionIndexNew = this.matchedFields.findIndex(
        (item: any) => item.keyName === 'manufacturing_year'
      )
      if (optionIndexNew !== -1) {
        this.matchedFields[optionIndexNew]['option'] = this.manufacturingYears
      }

      const optionIndexOld = this.matchedFields.findIndex(
        (item: any) => item.keyName === 'manufacturing_year_old'
      )
      if (optionIndexOld !== -1) {
        this.matchedFields[optionIndexOld]['option'] = this.manufacturingYears
      }

      console.log(this.matchedFields, optionIndexOld, 'index')
      console.log(this.manufacturingYears, 'manufacturing*****************')

      resolve() // ✅ Resolved after setting years
    })
  }

  get formControls() {
    return this.form_I.controls
  }

  getObjectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }

  isArray(val: any): boolean {
    return Array.isArray(val);
  }

  extractList(arr: any[]): string {
    if (!arr || !arr.length) return '-';
    return arr
      .map(x => x?.name || x?.label || x?.model || x?.state || x?.toString())
      .join(', ');
  }


  buildFuelOptionsFromModel() {
    // debugger
    const modelField = this.fieldArr.find((f: any) => f.keyName === 'model');
    if (!modelField) return;


    const selectedModels = this.form_I.value.model || [];
    const models = Array.isArray(selectedModels)
      ? selectedModels
      : [selectedModels];

    const fuels = models.flatMap(m => {
      const arr: any[] = [];
      if (m.fuel) arr.push(m.fuel);
      if (Array.isArray(m.fuel_types)) arr.push(...m.fuel_types);
      return arr;
    });


    const uniqueFuel = [...new Set(fuels.filter(x => x))];

    const fuelDropdown = uniqueFuel.map(f => ({
      name: f,
      id: f
    }));

    // Update in fieldArr
    const fuelField1 = this.fieldArr.find((f: any) => f.keyName === 'fule_type');
    if (fuelField1) fuelField1.option = fuelDropdown;

    const fuelField2 = this.visibleFields.find(f => f.keyName === 'fule_type');
    if (fuelField2) fuelField2.option = fuelDropdown;

    // Reset selection
    this.form_I.get('fuel_type')?.reset();

    console.log("Updated Fuel Options:", fuelDropdown);
  }

  handleDependencies(parentKey: string, parentValue: any) {
    Object.entries(this.dropdownConfig).forEach(([childKey, cfg]: any) => {

      if (cfg.dependsOn === parentKey) {

        const ctrl = this.form_I.get(childKey);
        if (ctrl) ctrl.reset();

        const idx = this.fieldArr.findIndex((f: any) => f.keyName === childKey);
        if (idx !== -1) {
          this.fieldArr[idx].option = [];
        }

        // 🚀 pass value to loader
        this.loadFieldOptions(childKey, parentValue);

        // go deeper
        this.handleDependencies(childKey, null);
      }
    });
  }


  loadFieldOptions(keyName: string, parentValue?: any): Promise<void> {
    const cfg = this.dropdownConfig[keyName]
    console.log('config for dropdown', keyName, cfg)

    if (!cfg) return Promise.resolve() // no config → do nothing

    let postData: any = {}

    // If this dropdown depends on another
    if (cfg.dependsOn) {
      const value = parentValue || this.form_I.get(cfg.dependsOn)?.value;

      if (!value || (Array.isArray(value) && value.length === 0)) {
        console.log(`Skipping ${keyName}, no parent selected`);
        return Promise.resolve();
      }

      postData = cfg.buildPostData
        ? cfg.buildPostData(value, this.form_I.value)
        : {};
        
      console.log(`Loading ${keyName} with postData:`, postData);
    }

    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost(cfg.url, postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result.status === 'success') {
            const raw = result.data;

            let arr: any[] = [];

            if (keyName === 'class') {
              if (Array.isArray(raw) && raw.length > 0 && Array.isArray(raw[0].classes)) {
                arr = raw[0].classes; // <-- direct string array
              }
            }

            // 1️⃣ Handle nested RTO (previous fix)
            if (cfg.url === 'v1/bpm/getRtosByStateId' && Array.isArray(raw)) {
              arr = raw.flatMap((item: any) => item.rtos || []);
            }

            // 2️⃣ Handle make/model/etc (YOUR CURRENT ISSUE)
            else if (raw && Array.isArray(raw.data)) {
              arr = raw.data;
            }

            // 3️⃣ Generic
            else if (Array.isArray(raw)) {
              arr = raw;
            }

            // 4️⃣ fallback
            else {
              const firstArrayKey = raw && Object.keys(raw).find(k => Array.isArray(raw[k]));
              if (firstArrayKey) arr = raw[firstArrayKey];
            }

            // Safety
            if (!Array.isArray(arr)) arr = [];

            // map options
            const options = arr.map(cfg.mapFn);

            const idx = this.fieldArr.findIndex((f: any) => f.keyName === keyName);
            if (idx !== -1) {
              this.fieldArr[idx].option = options;
            }
            
            const visibleIdx = this.visibleFields.findIndex((f: any) => f.keyName === keyName);
            if (visibleIdx !== -1) {
              this.visibleFields[visibleIdx].option = options;
            }

            resolve();
          } else {
            this.api.toast('warning', result.message || 'Failed to load data')
            resolve()
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast(
            'error',
            err?.error?.errors?.[0]?.displayMessage || 'Something went wrong'
          )
          reject(err)
        }
      )
    })
  }

  toggleSelectAll(field: any) {
    const ctrl = this.form_I.get(field.keyName);
    const allOptions = field.option || [];
    if (!ctrl || !allOptions.length) return;

    // prevent triggering onMultiSelectChange
    this.isSelectAllChanging = true;

    const selected = ctrl.value || [];
    const hasSelectAll = selected.some((item: any) => item.id === 'SELECT_ALL');

    if (hasSelectAll || selected.length === allOptions.length) {
      // Deselect all
      ctrl.setValue([]);
    } else {
      // Select all - for state, use special SELECT_ALL object; for RTO, use all individual options
      if (field.keyName === 'state') {
        // For state field, create special SELECT_ALL object
        const validIds = allOptions
          .map((opt: any) => opt.stateId || opt.id)
          .filter((id: any) => id != null && id !== undefined && id !== '');

        if (validIds.length === 0) {
          console.warn('No valid IDs found for Select All in field:', field.keyName);
          ctrl.setValue([...allOptions]);
          return;
        }

        const selectAllOption = {
          id: 'SELECT_ALL',
          name: 'Select All',
          allIds: validIds
        };
        ctrl.setValue([selectAllOption]);

        // Immediately call RTO API when state Select All is toggled
        this.loadRTOWithStateIds(validIds);
      } else {
        // For RTO and other fields, select all individual options
        ctrl.setValue([...allOptions]);
      }
    }

    ctrl.updateValueAndValidity();

    // release after one tick
    setTimeout(() => {
      this.isSelectAllChanging = false;
    });
  }



  private selectAllStateCache = new Map<string, 'checked' | 'unchecked' | 'indeterminate'>();
  private lastFormValues = new Map<string, any>();

  getSelectAllState(field: any): 'checked' | 'unchecked' | 'indeterminate' {
    if (!field) return 'unchecked';
    
    const ctrl = this.form_I.get(field.keyName);
    if (!ctrl) return 'unchecked';

    const selected = ctrl.value || [];
    const total = (field.option || []).length;
    
    if (!Array.isArray(selected)) return 'unchecked';
    
    const selectedIds = selected.filter((s: any) => s && s.id).map((s: any) => s.id).sort().join(',');
    const cacheKey = `${field.keyName}_${total}_${selectedIds}`;

    // Check if form value changed
    const lastValue = this.lastFormValues.get(field.keyName);
    const currentValue = JSON.stringify(selected);

    if (lastValue === currentValue && this.selectAllStateCache.has(cacheKey)) {
      return this.selectAllStateCache.get(cacheKey)!;
    }

    // Update last value
    this.lastFormValues.set(field.keyName, currentValue);

    let result: 'checked' | 'unchecked' | 'indeterminate';

    if (field.keyName === 'rto' || field.keyName === 'state') {
      const hasSelectAll = selected.some((item: any) => item && item.id === 'SELECT_ALL');
      if (hasSelectAll) {
        result = 'checked';
      } else if (selected.length === total && total > 0) {
        result = 'checked';
      } else if (selected.length > 0) {
        result = 'indeterminate';
      } else {
        result = 'unchecked';
      }
    } else {
      if (selected.length === total && total > 0) {
        result = 'checked';
      } else if (selected.length > 0) {
        result = 'indeterminate';
      } else {
        result = 'unchecked';
      }
    }

    this.selectAllStateCache.set(cacheKey, result);
    return result;
  }


  isItemSelected(field: any, opt: any): boolean {
    const ctrl = this.form_I.get(field.keyName);
    if (!ctrl) return false;

    return (ctrl.value || []).some((o: any) => o.id === opt.id);
  }


  onMultiSelectChange(event: any, field: any) {

    if (this.isSelectAllChanging) return; // 👈 prevent infinite loop

    const ctrl = this.form_I.get(field.keyName);
    if (!ctrl) return;

    let selected = ctrl.value || [];

    // Filter out the SELECT_ALL_OPTION value if it exists
    selected = selected.filter((item: any) => item !== 'SELECT_ALL_OPTION');

    // Handle RTO/state special case
    if (field.keyName === 'rto' || field.keyName === 'state') {
      // If user selects individual options after "Select All", remove "Select All"
      const hasSelectAll = selected.some((item: any) => item.id === 'SELECT_ALL');
      const hasIndividualOptions = selected.some((item: any) => item.id !== 'SELECT_ALL');

      if (hasSelectAll && hasIndividualOptions) {
        // Remove "Select All" and keep only individual selections
        const individualSelections = selected.filter((item: any) => item.id !== 'SELECT_ALL');
        ctrl.setValue(individualSelections, { emitEvent: false });
        return;
      }
    } else {
      // For other fields, handle duplicates
      const total = (field.option || []).length;
      if (selected.length === total) {
        const unique = [...new Map(selected.map((v: any) => [v.id, v])).values()];
        ctrl.setValue(unique, { emitEvent: false });
        return;
      }
    }

    // Update with filtered selection
    ctrl.setValue(selected, { emitEvent: false });
    ctrl.updateValueAndValidity();
  }




  /** One API call → populate multiple dropdowns */
  loadMultiApiOptions(configKey: string): Promise<void> {
    const cfg = this.multiFetchConfig[configKey]
    if (!cfg) return Promise.resolve()

    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost(cfg.url, {}).then(
        (result: any) => {
          this.api.HideLoading()

          if (result.status !== "success") {
            this.api.toast("warning", result.message)
            return resolve()
          }

          const data = result.data
          console.log(data, "data");
          console.log(this.multiFetchConfig, "muliple config");



          // iterate mapped dropdowns
          Object.entries(cfg.mapKeys).forEach(([fieldKey, opt]: any) => {

            const arr = Array.isArray(data[opt.dataKey])
              ? data[opt.dataKey]
              : []

            const options = arr.map(opt.mapFn)

            // Update fieldArr
            const idx = this.fieldArr.findIndex((f: any) => f.keyName === fieldKey)
            if (idx !== -1) {
              this.fieldArr[idx].option = options
            }

            console.log(`Options loaded for ${fieldKey}`, options)
          })

          resolve()
        },
        err => {
          this.api.HideLoading()
          this.api.toast("error", err.error?.errors?.[0]?.displayMessage || "Failed")
          reject(err)
        }
      )
    })
  }


  getOptionChange(e: any, keyName: any) {
    console.log(e, 'event value')
    if (keyName == 'firm') {
      const tdsPercentage = e.value.tds_percentage
      const tdsAmount = (tdsPercentage / 100) * this.form_I.get('payout')?.value
      const paidAmount = this.form_I.get('payout')?.value - tdsAmount
      this.form_I.patchValue({
        tds_percentage: e.value.tds_percentage,
        tds_amount: tdsAmount,
        paid_amount: paidAmount
      })
    }
  }

  createForm() {
    const formGroup: Record<string, any> = {}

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

      formGroup[field.keyName] = ['', validators]
    })
    
    this.visibleFields = this.fieldArr.filter((f: any) => f.keyName !== 'remark')
    this.remarkField = this.fieldArr.filter((f: any) => f.keyName === 'remark')
    this.form_I = this.formBuilder.group(formGroup)
  }

  getFormFields(): Promise<void> {
    return new Promise(resolve => {
      const currentUrl = this.router.url
      console.log('Current URL:', currentUrl)

      let postData = {
        url: currentUrl // send url in API body
      }
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/pi-po/fields', postData).then(
        (result: any) => {
          this.api.HideLoading()
          if (result['status'] == 'success') {
            console.log(
              'Form fields received from endorsement fields:',
              result['data']['data']
            )
            this.fieldArr = result['data']['data'].map((x: any) => {
              if (x.type == 'file') {
                return { ...x, inputType: 'file' }
              } else if (x.keyName == 'payout_release_duration') {
                return { ...x, inputType: 'dateDuration' }
              }
              return x
            })
            this.createForm()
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

  getBank() {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getBank', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.financerData = result['data']['bank'].map((x: any) => {
            return { id: x.financerId, name: x.financer }
          })

          const optionIndexNew = this.matchedFields.findIndex((item: any) => {
            return item.keyName == 'finencer_name'
          })
          this.matchedFields[optionIndexNew]['option'] = this.financerData

          const optionIndexOld = this.matchedFields.findIndex((item: any) => {
            return item.keyName == 'finencer_name_old'
          })
          this.matchedFields[optionIndexOld]['option'] = this.financerData
          console.log(this.matchedFields, optionIndexOld, 'index')

          this.banksAr = [...this.banksAr, ...this.financerData]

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

  setSelectedBank() {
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

  debounce(func: (...args: any[]) => void, wait: number) {
    let timeout: any
    return (...args: any[]) => {
      clearTimeout(timeout)
      timeout = setTimeout(() => {
        func(...args)
      }, wait)
    }
  }

  searchBank(e: any, keyName: any) {
    this.searchTextMap[keyName] = e
    console.log('searchBank', e, keyName, `e ${e}`)
    if (
      (keyName === 'finencer_name' || keyName === 'finencer_name_old') &&
      e !== ''
    ) {
      this.debouncedFetchFinancerData(e, keyName)
    }
  }

  onBankChange(event: any) {
    console.log('Selected Bank ID:', event.value)
    this.selectedBank =
      this.banksAr.find((b: any) => b.financerId === event.value) || null
  }

  getMake(): Promise<void> {
    this.mmvData['make'] = []
    this.mmvData['model'] = []
    this.mmvData['variant'] = []

    this.form_I.get('make')?.setValue(null)
    this.form_I.get('model')?.setValue(null)
    this.form_I.get('variant')?.setValue(null)

    this.form_I.get('make')?.updateValueAndValidity()
    this.form_I.get('model')?.updateValueAndValidity()
    this.form_I.get('variant')?.updateValueAndValidity()

    console.log(this.selectPolicy, 'selected policy in make')

    let postData: any = {}

    if (this.isEdit) {
      postData = {
        // vehicleType: this.editRuleData?.product
        // class: this.editRuleData?.class || '> 75 CC and <= 150 CC'
      }
    } else {
      postData = {
        // vehicleType: this.selectPolicy.product,
        class: this.selectPolicy.class
      }
    }

    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost('v1/bpm/getAllMakeData', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] === 'success') {
            this.mmvData['make'] = result['data'].map((x: any) => ({
              name: x['make'],
              id: x['makeId'],
              ...x
            }))

            console.log(this.mmvData, 'mmvdata first')

            const optionIndexNew = this.matchedFields.findIndex(
              (item: any) => item.keyName === 'make'
            )
            if (optionIndexNew !== -1) {
              this.matchedFields[optionIndexNew]['option'] =
                this.mmvData['make']
            }

            const optionIndexOld = this.matchedFields.findIndex(
              (item: any) => item.keyName === 'make_old'
            )
            if (optionIndexOld !== -1) {
              this.matchedFields[optionIndexOld]['option'] =
                this.mmvData['make']
            }

            console.log(
              optionIndexOld,
              this.matchedFields,
              'in make option and matchedFields'
            )

            resolve() //  Done
          } else {
            this.api.toast('warning', result['message'])
            reject(new Error(result['message']))
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
          reject(err)
        }
      )
    })
  }

  getModel(id: any, keyName: any): Promise<void> {
    this.mmvData['variant'] = []

    // const selectedPolicy = this.policyData.find(
    //   (value: any) =>
    //     value.id === this.form_I.value.selectedPolicy ||
    //     value.policy_no === this.form_I.value.selectedPolicy
    // );

    let postData = {}
    if (this.isEdit) {
      postData = {
        // vehicleType: this.editRuleData?.product,
        makeId: id
      }
    } else {
      postData = {
        // vehicleType: this.selectPolicy.product,
        makeId: id
      }
    }

    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost('v1/bpm/getAllModelData', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] === 'success') {
            this.mmvData['model'] = result['data'].map((x: any) => {
              return {
                name: x['model'],
                id: x['modelId'],
                ...x
              }
            })

            console.log(this.mmvData, 'mmvdata')

            if (keyName === 'make') {
              const optionIndexNew = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'model'
              )
              if (optionIndexNew !== -1) {
                this.matchedFields[optionIndexNew]['option'] =
                  this.mmvData['model']
              }
            } else if (keyName === 'make_old') {
              const optionIndexOld = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'model_old'
              )
              if (optionIndexOld !== -1) {
                this.matchedFields[optionIndexOld]['option'] =
                  this.mmvData['model']
              }
            }

            resolve() // Done successfully
          } else {
            this.api.toast('warning', result['message'])
            reject(new Error(result['message']))
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
          reject(err)
        }
      )
    })
  }

  getVariant(id: any, keyName: any): Promise<void> {
    // const selectedPolicy = this.policyData.find(
    //   (value: any) =>
    //     value.id === this.form_I.value.selectedPolicy ||
    //     value.policy_no === this.form_I.value.selectedPolicy
    // );

    let postData: any = {
      makeId:
        keyName === 'model' ? this.selectedMakeIdNew : this.selectedMakeIdOld,
      modelId: id
    }
    if (this.isEdit) {
      postData = {
        ...postData
        // vehicleType: this.editRuleData?.product
      }
    } else
      postData = {
        ...postData
        // vehicleType: this.selectPolicy.product
      }

    this.api.IsLoading()

    return new Promise((resolve, reject) => {
      this.api.HttpPost('v1/bpm/getAllVariantData', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] === 'success') {
            this.mmvData['variant'] = result['data'].map((x: any) => ({
              name: x['variant'],
              id: x['variantId'],
              ...x
            }))

            console.log(this.mmvData, 'mmvdata')

            if (keyName === 'model') {
              const optionIndexNew = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'variant'
              )
              if (optionIndexNew !== -1) {
                this.matchedFields[optionIndexNew]['option'] =
                  this.mmvData['variant']
              }
            } else if (keyName === 'model_old') {
              const optionIndexOld = this.matchedFields.findIndex(
                (item: any) => item.keyName === 'variant_old'
              )
              if (optionIndexOld !== -1) {
                this.matchedFields[optionIndexOld]['option'] =
                  this.mmvData['variant']
              }
            }

            resolve() // success
          } else {
            this.api.toast('warning', result['message'])
            reject(new Error(result['message']))
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
          reject(err)
        }
      )
    })
  }

  clearFileControl(formName: string) {
    const control = this.form_I.get(formName)
    if (control) control.setValue('')
  }

  close(data?: any) {
    if (this.resetForm) {
      this.resetForm();
    }
    this.isDrawerOpen = false;
    if (this.router) {
      this.router.navigate(['/pi-po/pay-in']);
    }
    if (this.closeDrawer) {
      this.closeDrawer.emit(data);
    }
  }


  formatDateToCustomString(date: string | Date): string {
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, '0')
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const year = d.getFullYear()
    return `${day}/${month}/${year}` // <-- Corrected to dd/mm/yyyy
  }

  submitForm1() {
    console.log('FormControl:------------', this.form_I.value)
    console.log('encryptedDoc:---------', this.encryptedDoc)

    this.isSubmitted_I = true

    if (this.form_I.invalid) {
      this.api.toast('warning', 'Please fill in all required fields')
      return
    }

    this.api.IsLoading()
    const formData = this.form_I.value
    console.log(formData.data, 'formData')

    if (
      formData.payout_release_duration?.startDate &&
      formData.payout_release_duration?.endDate
    ) {
      const rawStart = formData.payout_release_duration.startDate
        .startOf('day')
        .toDate()
      const rawEnd = formData.payout_release_duration.endDate
        .startOf('day')
        .toDate()

      rawStart.setUTCHours(0, 0, 0, 0)
      rawEnd.setUTCHours(0, 0, 0, 0)

      const start = this.formatDateToCustomString(rawStart)
      const end = this.formatDateToCustomString(rawEnd)
      formData.payout_release_duration = `'${start}' - '${end}'`
    }

    const selectedBank = this.form_I.get('cp_bank')?.value // This is { accountNo, pan_no }

    if (
      selectedBank &&
      selectedBank.accountNo &&
      selectedBank.pan_no !== undefined
    ) {
      const matchedBank = this.cpBankDetails.find(
        (bank: any) =>
          bank.accountNo === selectedBank.accountNo &&
          bank.pan_no === selectedBank.pan_no
      )

      if (matchedBank) {
        formData.cp_bank = matchedBank
      }
    }

    // Handle Select All cases for RTO and state
    let processedRto: any = undefined;
    let processedState: any = undefined;

    if (formData.rto && Array.isArray(formData.rto)) {
      const selectAllRto = formData.rto.find((item: any) => item.id === 'SELECT_ALL');
      if (selectAllRto) {
        // Pass all RTO IDs to API
        processedRto = selectAllRto.allIds;
      } else {
        // Pass selected RTO IDs
        processedRto = formData.rto.map((item: any) => item.id);
      }
    }

    if (formData.state && Array.isArray(formData.state)) {
      const selectAllState = formData.state.find((item: any) => item.id === 'SELECT_ALL');
      if (selectAllState) {
        // Pass all state IDs to API
        processedState = selectAllState.allIds;
      } else {
        // Pass selected state IDs
        processedState = formData.state.map((item: any) => item.stateId || item.id);
      }
    }

    let finalData: any = {
      ...formData,
      cp: this.cpId,
      // Override with processed RTO/state data
      ...(processedRto && { rto: processedRto }),
      ...(processedState && { state: processedState })
    }
    if (finalData.class) {
      finalData.classes = finalData.class
      delete finalData.class
    }
    this.encryptedDoc.forEach((item: any) => {
      const keys = Object.keys(item)
      finalData[keys[0]] = item[keys[0]]
    })

    console.log('Final data:', finalData)

    if (this.isEdit) {
      finalData = {
        ...finalData,
        id: this.ruleId
      }
    }

    const url = this.isEdit
      ? 'v1/bpm/editPayInRule'
      : 'v1/bpm/createPayInRule'
    this.api.HttpPost(url, finalData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          // const agentId = this.form_I.get('agent_id')?.value
          // const [startStr, endStr] = finalData.payout_release_duration
          //   .replace(/'/g, '')
          //   .split(' - ')
          // const startDate = new Date(startStr)
          // const endDate = new Date(endStr)

          // if (agentId) {
          //   if (!this.blockedDateRanges[agentId]) {
          //     this.blockedDateRanges[agentId] = []
          //   }
          //   this.blockedDateRanges[agentId].push({
          //     startDate: new Date(startStr),
          //     endDate: new Date(endStr)
          //   })
          // }
          this.api.toast('success', result['data']['message'])
          this.close({ success: true })

        } else {
          this.api.toast('warning', result['data']['message'])
        }
      },
      err => {
        console.log('Error:', err)
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }
}
