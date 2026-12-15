import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

import { Router, ActivatedRoute } from '@angular/router'
@Component({
  selector: 'RM-auth',
  templateUrl: './RMAuth-rule.component.html',
  styleUrls: ['./RMAuth-rule.component.css']
})

export class RMAuthorityComponent implements OnInit {

  form_I: FormGroup
  isSubmitted_I = false

  id: any = 0
  type: any = ''
  selectedFiles!: File
  searchTxt: string = ''
  baRuleId: string = ''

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
  maxDate: Date
  insurData!: any
  brokersData!: any
  vehicleType: any = '';
  ruleData!: any;
  fuelTypeMap: { [key: string]: string } = {
    'd': 'Diesel',
    'p': 'Petrol',
    'e': 'Electric',
    'c': 'CNG',
    'l': 'LPG',
    'h': 'Hybrid',
    'o': 'Other'
  };
  filterArrData!: any;
  isEdit: boolean = false;
  editRmRuleData!: any;

  constructor(
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder,
    public activatedRoute: ActivatedRoute,
    public router: Router,
  ) {
    this.maxDate = new Date()
    this.id = this.activatedRoute.snapshot.paramMap.get('id')
    this.type = this.activatedRoute.snapshot.paramMap.get('type')
    this.form_I = this.formBuilder.group({})
  }

  ngOnInit() {
    this.activatedRoute.queryParams.subscribe(async (params: any) => {
      const baRuleId = params['baRuleId'];
      const rmRuleData = params['rmRuleData'] ? JSON.parse(decodeURIComponent(params['rmRuleData'])) : null;
      if (rmRuleData) {
        this.isEdit = true;
        this.editRmRuleData = rmRuleData;
      }
      this.baRuleId = baRuleId;
      await this.getBaRule();

      this.getFormFields().then(async () => {
        if (this.isEdit) {
          const rmVehicleTypeOptions = this.fieldArr.find((field: any) => field.label === "Vehicle Type").options;
          this.form_I.get('vehicle_types')?.setValue(this.editRmRuleData.vehicleType.split(',').map((item: any) => {
            return rmVehicleTypeOptions.find((option: any) => option.id === item.trim());
          }));
          const rmFuelTypeOptions = this.fieldArr.find((field: any) => field.label === "Fuel Type").options;
          this.form_I.get('fuel_types')?.setValue(this.editRmRuleData.fuelType.split(',').map((item: any) => {
            return rmFuelTypeOptions.find((option: any) => option.id === item.trim());
          }));
          const rmInsuranceOptions = this.fieldArr.find((field: any) => field.label === "Insurer").options;
          this.form_I.get('insurers')?.setValue(this.editRmRuleData.insuranceCompany.split(',').map((item: any) => {
            return rmInsuranceOptions.find((option: any) => option.name === item.trim());
          }));
          const rmDealerOptions = this.fieldArr.find((field: any) => field.label === "CPs").options;
          this.form_I.get('cp')?.setValue(this.editRmRuleData.dealerNames.split(',').map((item: any) => {
            return rmDealerOptions.find((option: any) => option.name === item.trim());
          }));
          const rmPayoutOptions = this.fieldArr.find((field: any) => field.label === "Payout Type").options;
          this.form_I.get("payoutType")?.setValue(this.editRmRuleData.paymentMode.split(',').map((item: any) => {
            return rmPayoutOptions.find((option: any) => option.id === item.trim());
          }));
        }
      })
    });
  }

  getBaRule(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.api.IsLoading();
      const postData = {
        rule_id: this.baRuleId
      };
      this.api.HttpPost('/v1/bpm//business-auth/rule/getRule', postData).then((result: any) => {
        if (result['status'] == 'success') {
          const baruledata = result['data'];
          this.ruleData = baruledata.rule;
          this.api.HideLoading();
          resolve(baruledata);
        } else {
          this.api.toast('warning', result['message']);
          this.api.HideLoading();
          reject(result['message']);
        }
      })
    })
  }

  get formControls() {
    return this.form_I.controls
  }

  createForm() {
    const formGroup: Record<string, any> = {};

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

      formGroup[field.keyName] = new FormControl({
        value: '',
        disabled: field.isDisabled
      }, validators);
    });

    this.form_I = this.formBuilder.group(formGroup);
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
      this.form_I.get(name)?.setValue(inputElement.value)
    }
  }

  setVehicleType(e: any, keyName: any) {
    if (keyName == "vehicle_types") {
      this.vehicleType = e.value.map((item: any) => {
        return item.id;
      })
    }
  }
  
    filters(): Promise<void> {
      let postData = {
        vehicleType: this.vehicleType ? this.vehicleType : ''
      }
      if(!postData.vehicleType){
        if (this.ruleData && this.ruleData.value) {
          postData.vehicleType = Object.keys( this.ruleData.value);
          this.vehicleType = Object.keys( this.ruleData.value);
        }
      }
      
      const filterCurrentUrl = this.router.url.split('?')[0] + "/";
      return new Promise((resolve, reject) => {
        this.api.IsLoading()
        this.api.HttpPost('v1/bpm/getFilters', postData, filterCurrentUrl).then(
          (result: any) => {
            this.api.HideLoading()
            if (result['status'] == 'success') {
              this.filterArrData = result['data'];
              const filterArr = this.fieldArr;
              for (let i = 0; i < filterArr.length; i++) {
                if (filterArr[i].inputType) {
                  if (filterArr[i].label == "Broker") {
                    const brokerData = result['data']['brokers']
                    this.fieldArr[i] = { ...this.fieldArr[i], options: brokerData }
                  }
                  else if (filterArr[i].label == "Vehicle Type") {
                    const vehicleData = result['data']['products']
                    if (this.ruleData && this.ruleData.value) {
                      const availableVehicleTypes = Object.keys(this.ruleData.value);
                      const filteredVehicleData = vehicleData.filter((vehicle: any) => {
                        return availableVehicleTypes.includes(vehicle.id);
                      });
                      this.fieldArr[i] = { ...this.fieldArr[i], options: filteredVehicleData }
                    } else {
                      this.fieldArr[i] = { ...this.fieldArr[i], options: vehicleData }
                    }
                  }
                  else if (filterArr[i].label == "Fuel Type") {
                    let fuelData = result['data']['fuelType'].map((x: any) => {
                      return { id: x.fuelType, name: x.fuelType }
                    });
                    if (this.ruleData && this.ruleData.value && this.vehicleType) {
                      const selectedVehicle = this.vehicleType[0];
                      if (this.ruleData.value[selectedVehicle]) {
                        const availableFuelTypes = Object.keys(this.ruleData.value[selectedVehicle]);
                        const mappedFuelTypes = availableFuelTypes.map(fuelCode => {
                          const fullName = this.fuelTypeMap[fuelCode] || fuelCode;
                          return { id: fullName, name: fullName };
                        });
                        fuelData = mappedFuelTypes;
                      }
                    }
                    this.fieldArr[i] = { ...this.fieldArr[i], options: fuelData }
                  }
                  else if (filterArr[i].label == "Insurer") {
                    let insurersData = result['data']['insurer'].map((x: any) => {
                      return { id: x.insurerId, name: x.insurerName }
                    });
                    if (this.ruleData && this.ruleData.value &&
                      this.vehicleType && this.form_I.get('fuel_types')?.value) {
                      const selectedVehicle = this.vehicleType[0];
                      const selectedFuelType = this.form_I.get('fuel_types')?.value[0]?.id;
  
                      if (selectedFuelType && this.ruleData.value[selectedVehicle]) {
                        const fuelCode = Object.keys(this.fuelTypeMap).find(
                          key => this.fuelTypeMap[key].toLowerCase() === selectedFuelType.toLowerCase()
                        );
  
                        if (fuelCode && this.ruleData.value[selectedVehicle][fuelCode]) {
                          const availableInsurers = this.ruleData.value[selectedVehicle][fuelCode];
                          insurersData = insurersData.filter((insurer: any) => {
                            return availableInsurers.includes(insurer.name);
                          });
                        }
                      }
                    }
                    this.fieldArr[i] = { ...this.fieldArr[i], options: insurersData }
                  }
                  else if (filterArr[i].label == "CPs") {
                    const cps = result['data']['allCP'].map((x: any) => {
                      return { id: x.id, name: x.name }
                    })
                    this.fieldArr[i] = { ...this.fieldArr[i], options: cps }
                  }
                  else if (filterArr[i].label == "Payout Type") {
                    const payout = result['data']['payoutModes'].map((x: any) => {
                      return { id: x, name: x }
                    })
                    this.fieldArr[i] = { ...this.fieldArr[i], options: payout }
                  }
                }
              }
              this.applyRuleDataToForm(this.ruleData);
            } else {
              this.api.toast('warning', result['message'])
            }
            resolve();
          },
          err => {
            this.api.HideLoading()
            this.api.toast('error', err.error.errors[0].displayMessage)
            reject(err);
          }
        )
      });
    }

  getFormFields(): Promise<void> {
    return new Promise((resolve) => {
      let postData = {}
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/rm-auth/rule/add', postData).then(
        async (result: any) => {
          this.api.HideLoading()
          if (result['status'] == 'success') {
            this.fieldArr = result['data']['data']
            this.createForm();
            await this.filters();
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

  applyRuleDataToForm(rule: any): void {
    const brokerField = this.fieldArr.find((field: any) => field.label === "Broker");
    if (brokerField && brokerField.options) {
      const selectedBroker = brokerField.options.find((broker: any) => broker.id === rule.brokerId);
      if (selectedBroker) {
        this.form_I.get('broker_name')?.setValue(selectedBroker.name);
        this.form_I.get('broker_name')?.disable();
      }
    }
    const vehicleTypes = Object.keys(rule.value);
    const vehicleTypeField = this.fieldArr.find((field: any) => field.label === "Vehicle Type");

    if (vehicleTypeField && vehicleTypeField.options) {
      const selectedVehicleTypes = vehicleTypeField.options.filter(
        (vt: any) => vehicleTypes.includes(vt.id)
      );
      if (selectedVehicleTypes.length == 1) {
        this.form_I.get('vehicle_types')?.setValue(selectedVehicleTypes);
      } else {
        this.fieldArr.find((field: any) => field.label === "Vehicle Type").options = selectedVehicleTypes;
      }

      if (selectedVehicleTypes.length > 0) {
        this.vehicleType = selectedVehicleTypes.map((item: any) => item.id);

        const fuleTypeOptions = rule.value[selectedVehicleTypes[0].id];
        const fuleTypeOptionsKeys = Object.keys(fuleTypeOptions);
        const selectedFuelTypes = fuleTypeOptionsKeys.map((fuelCode: any) => {
          const fullName = this.fuelTypeMap[fuelCode] || fuelCode;
          return { id: fullName, name: fullName };
        });
        this.fieldArr.find((field: any) => field.label === "Fuel Type").options = selectedFuelTypes;
      }
    }

    const insuranceCompany = Object.values(rule.value).map((item: any) => {
      return Object.values(item).map((item: any) => { return item })
    })

    console.log('InsuranceCompany:- ', insuranceCompany)
    if (insuranceCompany.length > 0) {
      const selectedCompany = insuranceCompany[0][0].map((item: any) => { return { id: item, name: item } });
      console.log('SelectedComp:- ', selectedCompany)
      if (selectedCompany.length > 0) {
        // this.form_I.get('insurers')?.setValue(selectedCompany);
        this.fieldArr.find((field: any) => field.label === "Insurer").options = selectedCompany;

      }
      else {
        // this.fieldArr.find((field: any) => field.label === "Insurer").options = selectedCompany;
        this.form_I.get('insurers')?.setValue(selectedCompany);

      }
    }
  }

  generateRule(data: any) {
    let rule: any = {
      rule: {
        data: {},
        brokerCode: this.ruleData.brokerId
      }
    };

    data.vehicle_types.forEach((vehicle: any) => {
      const vehicleKey = vehicle.id;
      rule.rule.data[vehicleKey] = {};

      data.fuel_types.forEach((fuel: any) => {
        const fuelKey = fuel.id.charAt(0).toLowerCase();
        rule.rule.data[vehicleKey][fuelKey] = {};
        data.insurers.forEach((insurerObj: any) => {
          const insurerName = insurerObj.name;

          rule.rule.data[vehicleKey][fuelKey][insurerName] = {};

          data.payoutType.forEach((payout: any) => {
            rule.rule.data[vehicleKey][fuelKey][insurerName][payout.id] = [];

            data.cp.forEach((cp: any) => {
              rule.rule.data[vehicleKey][fuelKey][insurerName][payout.id].push(String(cp.id));
            });
          });
        });
      });
    });

    return rule;
  }

  submitForm1() {
    this.isSubmitted_I = true

    const formData = this.form_I.getRawValue();

    if (this.form_I.invalid) {
      this.api.toast('warning', 'Please fill all required fields correctly');
      return;
    }

    const rule = this.generateRule(this.form_I.value);

    let finalData: any = {};
    if (this.isEdit) {
      finalData = {
        rule_id: this.editRmRuleData.rmRuleId,
        broker_name: formData['broker_name'],
        rule: rule.rule,
        ba_rule_id: this.baRuleId,
      }
    } else {
      finalData = {
        status: "pending",
        broker_name: formData['broker_name'],
        rule: rule.rule,
        ba_rule_id: this.baRuleId,
      }
    }

    const apiUrl = this.isEdit ? "v1/bpm/rm-auth/rule/update" : "v1/bpm//rm-auth/rule/addRule";

    this.api.IsLoading();
    this.api.HttpPost(apiUrl, finalData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['data']['message'])
          setTimeout(() => {
            this.router.navigate(['/rm-auth/report']);
          }, 100);
        } else {
          this.api.toast('warning', result['data']['message'])
        }
      },
      err => {
        console.error('Errorrrr', err)
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }
}