import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { ApiService } from 'src/app/utl/api.service';
import moment from 'moment';

@Component({
  selector: 'app-business-auth-drawer',
  templateUrl: './BA-drawer.component.html',
  styleUrls: ['./BA-drawer.component.css']
})
export class BusinessAuthorityDrawerComponent implements OnInit {
  @Input() isDrawerOpen: boolean = false;
  @Input() editRuleData: any;
  @Output() closeDrawer = new EventEmitter<any>();

  form_I: FormGroup;
  isSubmitted_I = false;
  searchTxt: string = '';
  fieldArr: any = [];
  vehicleType: any = '';
  maxDate: Date;
  isEdit: boolean = false;
  ruleEditData!: any;
  formInitialized = false;
  fieldsLoaded = false;

  constructor(
    public api: ApiService,
    private formBuilder: FormBuilder,
  ) {
    this.maxDate = new Date();
    
    // Initialize with basic fields
    this.form_I = this.formBuilder.group({
      start_date: ['', Validators.required],
      end_date: ['', Validators.required]
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    console.log('ngOnChanges triggered', changes);
    
    // Reset form only if drawer is closing
    if (changes['isDrawerOpen'] && changes['isDrawerOpen'].currentValue === false) {
      this.resetForm();
    }
    
    // Check if drawer is being opened
    if (changes['isDrawerOpen'] && changes['isDrawerOpen'].currentValue === true) {
      console.log('Drawer opened');
      this.resetForm();
      
      // Check if we have edit data
      if (this.editRuleData) {
        this.processEditData();
      }
      
      // Initialize the form
      this.initializeForm();
    }
    
    // Check if edit data has changed
    if (changes['editRuleData'] && changes['editRuleData'].currentValue && this.isDrawerOpen) {
      console.log('Edit data changed:', this.editRuleData);
      this.processEditData();
      
      // If form is already initialized, update it with edit data
      if (this.formInitialized && this.fieldsLoaded) {
        this.updateFormWithEditData();
      }
    }
  }

  resetForm() {
    this.form_I.reset();
    this.fieldArr = [];
    this.isEdit = false;
    this.formInitialized = false;
    this.fieldsLoaded = false;
    this.vehicleType = '';
  }

  ngOnInit() {
    console.log('ngOnInit called');
  }

  processEditData() {
    if (this.editRuleData) {
      this.isEdit = true;
      try {
        this.ruleEditData = typeof this.editRuleData === 'string' ? 
          JSON.parse(decodeURIComponent(this.editRuleData)) : this.editRuleData;
        console.log('Processed rule data:', this.ruleEditData);
        
        // Extract vehicle types for filters if present
        if (this.ruleEditData.product) {
          this.vehicleType = this.ruleEditData.product.split(",").map((item: string) => item.trim());
        } else if (this.ruleEditData.rule && this.ruleEditData.rule.value) {
          this.vehicleType = Object.keys(this.ruleEditData.rule.value);
        }
      } catch (e) {
        console.error('Error processing edit data:', e);
        this.ruleEditData = this.editRuleData;
      }
    }
  }

  initializeForm() {
    console.log('Initializing form');
    this.getFormFields().then(() => {
      console.log('Form fields received:', this.fieldArr);
      this.createForm();
      this.fieldsLoaded = true;
      
      // If we have edit data, fetch filters before updating the form
      if (this.isEdit && this.ruleEditData) {
        this.filters().then(() => {
          this.updateFormWithEditData();
        });
      }
    });
  }

  updateFormWithEditData() {
    if (!this.formInitialized || !this.fieldsLoaded || !this.ruleEditData) {
      console.warn('Cannot update form: not initialized or no edit data');
      return;
    }
    
    console.log('Updating form with edit data:', this.ruleEditData);
    
    // Set date fields
    this.form_I.patchValue({
      start_date: this.ruleEditData?.startDate || moment().format('YYYY-MM-DD'),
      end_date: this.ruleEditData?.endDate || moment().add(1, 'year').format('YYYY-MM-DD')
    });
    
    // Find and set field values based on fieldArr
    for (let field of this.fieldArr) {
      if (field.keyName === 'broker_name' && this.ruleEditData.rule?.brokerId) {
        const brokerOption = field.options?.find((opt: any) => opt.id === this.ruleEditData.rule.brokerId);
        if (brokerOption) {
          this.form_I.get('broker_name')?.setValue(brokerOption);
        }
      }
      else if (field.keyName === 'vehicle_types' && this.vehicleType) {
        const selectedVehicles = field.options?.filter((v: any) => 
          this.vehicleType.includes(v.id.toString()) || 
          (this.ruleEditData.rule?.value && this.ruleEditData.rule.value[v.id]));
        
        if (selectedVehicles && selectedVehicles.length > 0) {
          this.form_I.get('vehicle_types')?.setValue(selectedVehicles);
        }
      }
      else if (field.keyName === 'fuel_types' && this.ruleEditData.fuelType) {
        console.log('this.ruleEditData.fuelType', this.ruleEditData.fuelType)
        const fuelTypes = this.ruleEditData.fuelType.split(",").map((name: string) => name.trim().toLocaleLowerCase());
        console.log('fuelTypes', fuelTypes,field.options)
        const uniqueSelected = new Set<string>();
        const selectedFuels: any[] = [];
      
        field.options?.forEach((f: any) => {
          if (f.name && typeof f.name === 'string') {
            const nameLower = f.name.toLowerCase();
            if (fuelTypes.includes(nameLower) && !uniqueSelected.has(nameLower)) {
              uniqueSelected.add(nameLower);
              selectedFuels.push(f);
            }
          }
        });
        console.log('selectedFuels', selectedFuels)
        
        if (selectedFuels && selectedFuels.length > 0) {
          this.form_I.get('fuel_types')?.setValue(selectedFuels);
        }
      }
      else if (field.keyName === 'insurers' && this.ruleEditData.insuranceCompany) {
        const insurers = this.ruleEditData.insuranceCompany.split(",").map((name: string) => name.trim());
        const selectedInsurers = field.options?.filter((i: any) => insurers.includes(i.name));
        
        if (selectedInsurers && selectedInsurers.length > 0) {
          this.form_I.get('insurers')?.setValue(selectedInsurers);
        }
      }
    }
    
    console.log('Form after update:', this.form_I.value);
  }

  get formControls() {
    return this.form_I.controls;
  }

  createForm() {
    console.log('Creating form with fields:', this.fieldArr);
    const formGroup: Record<string, any> = {};
  
    // Add all fields from API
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
      if (field.keyName == 'customer_email') {
        validators.push(Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/));
      }
      formGroup[field.keyName] = new FormControl('', validators);
    });

    // Always add date fields
    formGroup['start_date'] = new FormControl('', Validators.required);
    formGroup['end_date'] = new FormControl('', Validators.required);
  
    // Create the form
    this.form_I = this.formBuilder.group(formGroup);
    this.formInitialized = true;
    
    console.log('Form created with controls:', Object.keys(this.form_I.controls));
  }

  getFormFields(): Promise<void> {
    return new Promise((resolve) => {
      let postData = {};
      this.api.IsLoading();
      this.api.HttpPost('v1/bpm/business-auth/rule/add', postData, "/business-auth/add-rule").then(
        (result: any) => {
          this.api.HideLoading();
          if (result['status'] == 'success') {
            console.log('Form fields received:', result['data']['data']);
            this.fieldArr = result['data']['data'];
            resolve();
          } else {
            this.api.toast('warning', result['message']);
            resolve();
          }
        },
        err => {
          this.api.HideLoading();
          this.api.toast('error', err.error.errors[0].displayMessage);
          resolve();
        }
      );
    });
  }

  filters(): Promise<void> {
    return new Promise((resolve) => {
      let postData = {
        vehicleType: this.vehicleType ? this.vehicleType : ''
      };
      
      console.log('Getting filters with vehicle type:', this.vehicleType);
      
      this.api.IsLoading();
      this.api.HttpPost('v1/bpm/getFilters', postData, "/business-auth/add-rule").then(
        (result: any) => {
          this.api.HideLoading();
          console.log('Filter results:', result);

          if (result['status'] == 'success') {
            for (let i = 0; i < this.fieldArr.length; i++) {
              if (this.fieldArr[i].inputType === "dropDown") {
                if (this.fieldArr[i].keyName === "broker_name") {
                  const brokerData = result['data']['brokers'];
                  this.fieldArr[i] = { ...this.fieldArr[i], options: brokerData };
                }
                else if (this.fieldArr[i].keyName === "fuel_types") {
                  const fuelRaw = result['data']['fuelType'];

                  // Deduplicate by lowercased name
                  const seen = new Set<string>();
                  const fuelData = fuelRaw
                    .filter((x: any) => {
                      const name = x.fuelType?.toLowerCase();
                      if (name && !seen.has(name)) {
                        seen.add(name);
                        return true;
                      }
                      return false;
                    })
                    .map((x: any) => ({ id: x.fuelType, name: x.fuelType }));
                
                  this.fieldArr[i] = { ...this.fieldArr[i], options: fuelData };
                }
                else if (this.fieldArr[i].keyName === "insurers") {
                  const insurersData = result['data']['insurer'].map((x: any) => {
                    return { id: x.insurerId, name: x.insurerName };
                  });
                  this.fieldArr[i] = { ...this.fieldArr[i], options: insurersData };
                }
                else if (this.fieldArr[i].keyName === "vehicle_types") {
                  const vehicleData = result['data']['products'];
                  this.fieldArr[i] = { ...this.fieldArr[i], options: vehicleData };
                }
              }
            }
            
            // If we are in edit mode and need to get fuel types
            if (this.isEdit && this.vehicleType && result['data']['fuelType'].length === 0) {
              // Get fuel types for this vehicle if not already loaded
              this.filters().then(resolve);
            } else {
              resolve();
            }
          } else {
            this.api.toast('warning', result['message']);
            resolve();
          }
        },
        err => {
          this.api.HideLoading();
          this.api.toast('error', err.error.errors[0].displayMessage);
          resolve();
        }
      );
    });
  }

  sanitizeInput(event: Event, name: string, regex: string, excludedCharacters: string, max: any): void {
    const inputElement = event.target as HTMLInputElement;

    let actualRegex: RegExp;

    if (typeof regex === 'string') {
      const match = regex.match(/\/(.+)\/([a-z]*)/);
      if (match) {
        actualRegex = new RegExp(match[1], match[2]);
      } else {
        console.error('Invalid regex format:', regex);
        return;
      }
    } else {
      actualRegex = regex;
    }

    if (inputElement) {
      inputElement.value = inputElement.value.replace(actualRegex, '').substring(0, max);
      this.form_I.get(name)?.setValue(inputElement.value);
    }
  }

  onDateInput(event: any, field: string) {
    const inputElement = event.target as HTMLInputElement;
    const isBackspace = event.inputType === 'deleteContentBackward';
    const currentYear = new Date().getFullYear();
    
    if (isBackspace) {
      inputElement.value = inputElement.value;
    } else {
      if (inputElement.value.length >= 3 && inputElement.value.length <= 4) {
        inputElement.value =
          inputElement.value.slice(0, 2) + '/' + inputElement.value.slice(2);
      }
      if (inputElement.value.length >= 6 && inputElement.value.length <= 7) {
        inputElement.value =
          inputElement.value.slice(0, 5) + '/' + inputElement.value.slice(5);
      }
      const parts = inputElement.value.split('/');
      if (parts.length > 0) {
        if (parts.length > 1 && parseInt(parts[1], 10) > 12) {
          parts[1] = '12';
        }
        if (parts[0] && parseInt(parts[0], 10) > 31) {
          parts[0] = '31';
        }
        if (parts.length === 3) {
          const year = parseInt(parts[2], 10);
          if (year > currentYear) {
            parts[2] = currentYear.toString();
          }
        }

        inputElement.value = parts.join('/');
      }
      if (inputElement.value.length > 10)
        inputElement.value = inputElement.value.slice(0, 10);
      if (inputElement.value.length > 10) {
        if (
          inputElement.value.length >= 11 &&
          inputElement.value.charAt(10) !== '-'
        ) {
          inputElement.value =
            inputElement.value.slice(0, 10) +
            ' - ' +
            inputElement.value.slice(10);
        }
      }
    }
    if (field == 'start_date') {
      inputElement.value = inputElement.value
        .replace(/[^0-9/-]/g, '')
        .substring(0, 10);
    } else if (field == 'end_date') {
      inputElement.value = inputElement.value
        .replace(/[^0-9/-]/g, '')
        .substring(0, 10);
    }
    this.form_I.get(field)?.setValue(inputElement.value);
  }

  setVehicleType(e: any, keyName: any) {
    if (keyName == "vehicle_types") {
      console.log('Vehicle type selected:', e.value);
      this.vehicleType = e.value.map((item: any) => {
        return item.id;
      });
      
      // Update filters when vehicle type changes
      this.filters().then((item: any) => {
        console.log('Filters updated:', item);
        if (this.isEdit && this.ruleEditData) {
            this.filters().then(() => {
              this.updateFormWithEditData();
            });
          }
      });
    }
  }

  close(data?: any) {
    console.log('Closing drawer');
    this.resetForm();
  
    // Emit to parent
    this.closeDrawer.emit(data);
  }

  submitForm1() {
    console.log('FormControl:', this.form_I.value);
    this.isSubmitted_I = true;
    
    if (this.form_I.invalid) {
      this.api.toast('warning', 'Please fill in all required fields');
      return;
    }
    
    const formData = this.form_I.value;
    const startDate = formData.start_date;
    const endDate = formData.end_date;
    
    const rule: any = {
      rule: {
        brokerId: formData.broker_name.id,
        value: {}
      }
    };
  
    formData.vehicle_types.forEach((vehicle: any) => {
      rule.rule.value[vehicle.id] = {};
      
      formData.fuel_types.forEach((fuel: any) => {
        const fuelKey = fuel.id.charAt(0).toLowerCase();
        rule.rule.value[vehicle.id][fuelKey] = [];
      });
    });

    formData.insurers.forEach((insurer: any) => {
      Object.keys(rule.rule.value).forEach(vehicleKey => {
        Object.keys(rule.rule.value[vehicleKey]).forEach(fuelKey => {
          rule.rule.value[vehicleKey][fuelKey].push(insurer.name);
        });
      });
    });

    this.api.IsLoading();
    let finalData: any = {
      broker_name: formData.broker_name['name'],
      rule: rule.rule,
      startDate: moment(startDate).format('YYYY-MM-DD'),
      endDate: moment(endDate).format('YYYY-MM-DD'),
    };
    
    if (this.isEdit) {
      finalData = {
        ...finalData,
        rule_id: this.ruleEditData.id
      };
    }
    
    const url = this.isEdit ? 'v1/bpm/business-auth/rule/update' : 'v1/bpm/business-auth/rule/addRule';
    this.api.HttpPost(url, finalData,"/business-auth/add-rule").then(
      (result: any) => {
        this.api.HideLoading();

        if (result['status'] == 'success') {
          this.api.toast('success', result['data']['message']);
          this.close({ success: true });
        } else {
          this.api.toast('warning', result['data']['message']);
        }
      },
      err => {
        console.log('Error:', err);
        this.api.HideLoading();
        this.api.toast('error', err.error.errors[0].displayMessage);
      }
    );
  }
}