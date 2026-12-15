import { Component, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

import { Router, ActivatedRoute } from '@angular/router'
import moment from 'moment'
@Component({
  selector: 'AddBA-Rule',
  templateUrl: './businessAuth-rule.component.html',
  styleUrls: ['./businessAuth-rule.component.css']
})
export class BusinessAuthorityComponent implements OnInit {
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
  docFields: any[] = []
  otherDocPayload: any[] = []
  updateOtherDocs: any[] = []
  otherDocDataLength: number = 0
  uploadedDocs: { [key: string]: boolean } = {}
  maxDate: Date
  insurData!: any
  brokersData!: any
  vehicleType: any = ''
  isEdit: boolean = false
  ruleEditData!: any
  isOpen = false

  constructor (
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder,
    public activatedRoute: ActivatedRoute,
    public router: Router
  ) {
    this.maxDate = new Date()
    this.id = this.activatedRoute.snapshot.paramMap.get('id')
    this.type = this.activatedRoute.snapshot.paramMap.get('type')

    this.form_I = this.formBuilder.group({
      start_date: new FormControl('', Validators.required),
      end_date: new FormControl('', Validators.required)
    })

    if (this.type == 'add') {
    }
  }

  ngOnInit () {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      const ruleId = params['ruleId']
      const editedRule = params['editRuleData']
        ? JSON.parse(decodeURIComponent(params['editRuleData']))
        : null
      if (ruleId && editedRule) {
        this.isEdit = true
        this.ruleEditData = editedRule
      }

      this.getFormFields().then(() => {
        console.log(this.type, this.id, 'Type and ID')
        console.log(this.fieldArr, 'Field Data filter array')

        this.createForm() // Create the form first
        setTimeout(() => {
          if (this.isEdit) {
            this.form_I.patchValue({
              start_date: this.ruleEditData?.startDate || '2021-01-01',
              end_date: this.ruleEditData?.endDate || '2022-01-01'
            })

            console.log(
              '🎯 Updated Dates:',
              this.form_I.value.start_date,
              this.form_I.value.end_date
            )
          }
        }, 100)
      })
    })
  }

  get formControls () {
    return this.form_I.controls
  }

  createForm () {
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
      if (field.keyName == 'customer_email') {
        validators.push(Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      }
      formGroup[field.keyName] = new FormControl('', validators)
    })

    formGroup['start_date'] = new FormControl(null, Validators.required)
    formGroup['end_date'] = new FormControl(null, Validators.required)

    this.form_I = this.formBuilder.group(formGroup)
  }

  sanitizeInput (
    event: Event,
    name: string,
    regex: string,
    excludedCharacters: string,
    max: any
  ): void {
    const inputElement = event.target as HTMLInputElement

    let actualRegex: RegExp

    if (typeof regex === 'string') {
      const match = regex.match(/\/(.+)\/([a-z]*)/) // Extract pattern and flags
      if (match) {
        actualRegex = new RegExp(match[1], match[2]) // Create new RegExp object
      } else {
        console.error('Invalid regex format:', regex)
        return // Exit function if regex is invalid
      }
    } else {
      actualRegex = regex // If already a RegExp, use it directly
    }

    if (inputElement) {
      inputElement.value = inputElement.value
        .replace(actualRegex, '')
        .substring(0, max)
      this.form_I.get(name)?.setValue(inputElement.value)
    }
  }

  onDateInput (event: any, field: string) {
    const inputElement = event.target as HTMLInputElement
    console.log(inputElement.value, 'inputElement.value')
    const isBackspace = event.inputType === 'deleteContentBackward'
    const currentYear = new Date().getFullYear()
    if (isBackspace) {
      inputElement.value = inputElement.value
    } else {
      if (inputElement.value.length >= 3 && inputElement.value.length <= 4) {
        inputElement.value =
          inputElement.value.slice(0, 2) + '/' + inputElement.value.slice(2)
      }
      if (inputElement.value.length >= 6 && inputElement.value.length <= 7) {
        inputElement.value =
          inputElement.value.slice(0, 5) + '/' + inputElement.value.slice(5)
      }
      const parts = inputElement.value.split('/')
      if (parts.length > 0) {
        // Validate day (MM)
        if (parts.length > 1 && parseInt(parts[1], 10) > 12) {
          parts[1] = '12'
        }
        // Validate month (DD)
        if (parts[0] && parseInt(parts[0], 10) > 31) {
          parts[0] = '31'
        }
        // Validate year (YYYY)
        if (parts.length === 3) {
          const year = parseInt(parts[2], 10)
          if (year > currentYear) {
            parts[2] = currentYear.toString() // Restrict to the current year
          }
        }

        inputElement.value = parts.join('/')
      }
      if (inputElement.value.length > 10)
        inputElement.value = inputElement.value.slice(0, 10)
      if (inputElement.value.length > 10) {
        if (
          inputElement.value.length >= 11 &&
          inputElement.value.charAt(10) !== '-'
        ) {
          inputElement.value =
            inputElement.value.slice(0, 10) +
            ' - ' +
            inputElement.value.slice(10)
        }
      }
    }
    if (field == 'start_date') {
      inputElement.value = inputElement.value
        .replace(/[^0-9/-]/g, '')
        .substring(0, 10)
    } else if (field == 'end_date') {
      inputElement.value = inputElement.value
        .replace(/[^0-9/-]/g, '')
        .substring(0, 10)
    }
    this.form_I.get(field)?.setValue(inputElement.value)
  }

  setVehicleType (e: any, keyName: any) {
    if (keyName == 'vehicle_types') {
      console.log('first', e.value)
      this.vehicleType = e.value.map((item: any) => {
        return item.id
      })
      this.filters()
    }
  }

  filters () {
    let postData = {
      vehicleType: this.vehicleType ? this.vehicleType : ''
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          console.log(result['data'], 'filter data')
          const filterArr = this.fieldArr

          for (let i = 0; i < filterArr.length; i++) {
            if (filterArr[i].inputType == 'dropDown') {
              if (
                filterArr[i].keyName == 'broker_name' &&
                this.vehicleType == ''
              ) {
                const brokerData = result['data']['brokers']
                // console.log(brokerData,' data of broker')
                this.fieldArr[i] = { ...this.fieldArr[i], options: brokerData }
                if (this.isEdit) {
                  const brokerField = this.form_I.get('broker_name')
                  brokerField?.setValue(
                    brokerData.find(
                      (field: any) =>
                        field.id === this.ruleEditData.rule.brokerId
                    )
                  )
                }
                console.log(this.fieldArr, 'data')
              } else if (filterArr[i].keyName == 'fuel_types') {
                // const fuelData=result['data']['fuelType'].map((x: any)=> {
                //   return {id: x.fuelType, name: x.fuelType}
                // })

                const uniqueFuelTypes = Array.from(
                  new Set(
                    result['data']['fuelType'].map((x: any) => x.fuelType)
                  )
                )

                const fuelData = uniqueFuelTypes.map(fuelType => ({
                  id: fuelType,
                  name: fuelType
                }))
                this.fieldArr[i] = { ...this.fieldArr[i], options: fuelData }
                if (this.isEdit) {
                  const fuelField = this.form_I.get('fuel_types')
                  const selectedFuels = this.ruleEditData.fuelType
                    .split(', ')
                    .map((fuelName: string) =>
                      fuelData.find((f: any) => f.name === fuelName)
                    )
                  fuelField?.setValue(selectedFuels)
                }
                // console.log(this.fieldArr,'data********')
              } else if (
                filterArr[i].keyName == 'insurers' &&
                this.vehicleType == ''
              ) {
                const insurersData = result['data']['insurer'].map((x: any) => {
                  return { id: x.insurerId, name: x.insurerName }
                })
                console.log(insurersData, ' data of insurer')
                this.fieldArr[i] = {
                  ...this.fieldArr[i],
                  options: insurersData
                }
                if (this.isEdit) {
                  const insurersField = this.form_I.get('insurers')
                  const selectedCompanys = this.ruleEditData.insuranceCompany
                    .split(',')
                    .map((insurerName: string) =>
                      insurersData.find(
                        (i: any) => i.name === insurerName.trim()
                      )
                    )
                  insurersField?.setValue(selectedCompanys)
                }
                console.log(this.fieldArr, 'data insurer')
              } else if (
                filterArr[i].keyName == 'vehicle_types' &&
                this.vehicleType == ''
              ) {
                const vehicleData = result['data']['products']
                // console.log(vehicleData,' data of FuelType')
                this.fieldArr[i] = { ...this.fieldArr[i], options: vehicleData }
                if (this.isEdit) {
                  const vehicleField = this.form_I.get('vehicle_types')
                  vehicleField?.setValue(
                    vehicleData.filter(
                      (v: any) => this.ruleEditData.rule.value[v.id]
                    )
                  )
                }
                // console.log(this.fieldArr,'data&&&&&&&&&&')
              }
            }
          }
          if (this.isEdit && result['data']['fuelType'].length == 0) {
            this.vehicleType = this.ruleEditData.product.split(',')
            this.filters()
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

  getFormFields (): Promise<void> {
    return new Promise(resolve => {
      let postData = {}
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/business-auth/rule/add', postData).then(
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
            this.filters()
            // for(let i=0;i<this.fieldArr.length;i++){
            //   if(this.fieldArr[i].inputType == "dropDown"){

            //   }
            // }
            if (this.fieldArr.length > 0) {
              // this.createForm()
            }
            console.log(this.fieldArr, 'Field Data')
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

  submitForm1 () {
    console.log('FormControl:- ', this.form_I.value)
    // const formValues = this.form_I.value;
    this.isSubmitted_I = true
    const formData = this.form_I.value
    const startDate = formData.start_date
    const endDate = formData.end_date
    const rule: any = {
      rule: {
        brokerId: formData.broker_name.id,
        value: {}
      }
    }

    formData.vehicle_types.forEach((vehicle: any) => {
      rule.rule.value[vehicle.id] = {}

      formData.fuel_types.forEach((fuel: any) => {
        const fuelKey = fuel.id.charAt(0).toLowerCase()
        rule.rule.value[vehicle.id][fuelKey] = []
      })
    })

    formData.insurers.forEach((insurer: any) => {
      Object.keys(rule.rule.value).forEach(vehicleKey => {
        Object.keys(rule.rule.value[vehicleKey]).forEach(fuelKey => {
          rule.rule.value[vehicleKey][fuelKey].push(insurer.name)
        })
      })
    })

    console.log('Generated Rule Object:', rule)
    this.api.IsLoading()
    let finalData: any = {
      broker_name: formData.broker_name['name'],
      rule: rule.rule,
      startDate: moment(startDate).format('YYYY-MM-DD'),
      endDate: moment(endDate).format('YYYY-MM-DD')
    }
    console.log(finalData, 'finalData')
    if (this.isEdit) {
      finalData = {
        ...finalData,
        rule: rule.rule,
        rule_id: this.ruleEditData.id
      }
    }
    const url = this.isEdit
      ? 'v1/bpm/business-auth/rule/update'
      : 'v1/bpm/business-auth/rule/addRule'
    this.api.HttpPost(url, finalData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['data']['message'])
          localStorage.removeItem('ruleData')
          this.router.navigate(['/business-auth/report'])
          console.log('get filed')
          // this.router.navigate([
          //   '/business-auth/report'
          // ])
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
