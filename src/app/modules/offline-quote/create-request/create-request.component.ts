import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { Router, ActivatedRoute } from '@angular/router'

@Component({
  selector: 'app-create-request',
  templateUrl: './create-request.component.html',
  styleUrls: ['./create-request.component.css']
})
export class CreateRequestComponent {
  stepI: any = 1
  stepII: any = 0
  stepIII: any = 0
  stepIV: any = 0
  stepV: any = 0

  stepDoneI: any = 0
  stepDoneII: any = 0
  stepDoneIII: any = 0
  stepDoneIV: any = 0
  stepDoneV: any = 0

  form_I: FormGroup
  isSubmitted_I = false

  form_II: FormGroup
  isSubmitted_II = false

  form_III: FormGroup
  isSubmitted_III = false

  form_IV: FormGroup
  isSubmitted_IV = false

  id: any = 0
  type: any = ''

  row: any = []
  filterAr: any = []
  rm_users: any = []
  branchAr: any = []
  experienceAr: any = []
  bloodGroupAr: any = []

  selectedFiles!: File

  AadharCardFront!: any
  AadharCardBack!: any
  Previous_Policy!: any
  PanCard!: any
  RC_Copy_Front!: any
  RC_Copy_Back!: any
  Other!: any

  emp_Status: any = 0

  statesAr: any = [{ Id: 0, Name: 'NA' }]
  districtAr: any = [{ Id: 0, Name: 'NA' }]
  cityAr: any = [{ Id: 0, Name: 'NA' }]
  pincodeAr: any = [{ Id: 0, Name: 'NA' }]
  banksAr: any = [{ Id: 0, Name: 'NA' }]

  stateData!: any
  rtoData!: any

  searchTxt: string = ''

  constructor (
    public api: ApiService,
    private formBuilder: FormBuilder,
    public router: Router,
    public activatedRoute: ActivatedRoute
  ) {
    this.id = this.activatedRoute.snapshot.paramMap.get('id')

    if (typeof this.id === 'undefined' || this.id == null) {
      this.id = 0
    }

    this.type = 'add'
    this.emp_Status = ''

    this.form_I = this.formBuilder.group({
      file_type: ['', [Validators.required]],
      // insurer_renewal: ['',[Validators.required]],
      // pa_owner: ['',[Validators.required]],
      // pa_owner_tenure: [''],
      product: ['', [Validators.required]],
      policy_type: ['', [Validators.required]],
      vehicle_type: [''],
      Registration_State_Code: [''],
      Registration_District_Code: [''],
      Registration_City_Code: [''],
      Registration_Code: [''],

      state_id: [''],
      rto_id: [''],

      pyp_status: [''],
      pyp_ins_id: [''],
      pyp_expiry_date: [''],
      claim_status: [''],
      owner_change: [],
      ncb_status: [''],
      idv: [''],
      ncb: ['']
    })

    this.form_II = this.formBuilder.group({
      customer_status: ['', [Validators.required]],
      customer_name: [
        '',
        [Validators.required, Validators.pattern('[a-zA-Z ]*$')]
      ],
      customer_email: [
        '',
        [
          Validators.required,
          Validators.pattern('^[A-Za-z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,4}$')
        ]
      ],
      customer_mobile_no: [
        '',
        [Validators.pattern('^((\\+91-?)|0)?[0-9]{10}$')]
      ]
    })

    this.form_III = this.formBuilder.group({
      preferred_quote: ['', [Validators.required]],
      add_ons: [''],
      ins_ids: ['', [Validators.required]]
    })

    this.form_IV = this.formBuilder.group({
      RC_Copy_Front: [''],
      RC_Copy_Back: [''],
      aadhar_card_front: [''],
      aadhar_card_back: [''],
      pancard: [''],
      Previous_Policy: [''],
      other: [''],
      remark: ['', [Validators.required]]
    })

    this.getfillterData()
  }

  ngOnInit () {
    this.getRTO()
  }

  PreferredLimit (e: any) {
    console.log('preffered quote limit', e)
    for (var i = 0; i < this.filterAr['insurer'].length; i++) {
      if (e.length > 4) {
        if (e.indexOf(this.filterAr['insurer'][i]['insurerId']) !== -1) {
          this.filterAr['insurer'][i]['offlineStatus'] = true
        } else {
          this.filterAr['insurer'][i]['offlineStatus'] = false
        }
      } else {
        this.filterAr['insurer'][i]['offlineStatus'] = true
      }
    }
  }

  get formControls () {
    return this.form_I.controls
  }
  get fc_2 () {
    return this.form_II.controls
  }
  get fc_3 () {
    return this.form_III.controls
  }
  get fc_4 () {
    return this.form_IV.controls
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement

    if (name == 'name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
      this.searchTxt = inputElement.value
    } else if (name == 'Registration_Code') {
      inputElement.value = inputElement.value
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
      inputElement.value = inputElement.value.substring(0, 11)
    } else if (name == 'idv') {
      inputElement.value = inputElement.value.replace(/[^0-9]/g, '')
      inputElement.value = inputElement.value.substring(0, 10)
    } else if (name == 'state') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'RTO_Code') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'customer_name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    } else if (name == 'customer_mobile_no') {
      inputElement.value = inputElement.value
        .replace(/[^0-9]/g, '')
        .replace(/^([0-5])/, '')
      inputElement.value = inputElement.value.substring(0, 10)
    } else if (name == 'customer_email') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9@.]/g, '') // Remove invalid characters
        .substring(0, 50) // Limit to 50 characters

      const atCount = (inputElement.value.match(/@/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length

      if (atCount > 1 || dotCount > 2) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    } else if (name == 'insurerName') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'remark') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9@.\s]/g, '')
        .substring(0, 50)
      const atCount = (inputElement.value.match(/@/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length

      if (atCount > 1 || dotCount > 2) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    }
  }

  isChangeVehicle_Type () {
    var lob = 'Motor' //this.form_I.value['lob'];
    var file_type = this.form_I.value['file_type']
    var vehicle_type = this.form_I.value['vehicle_type']

    if (lob == 'Motor') {
      if (file_type == 'New') {
        // this.form_I.get('Registration_State_Code')?.setValidators(null);
        // this.form_I.get('Registration_District_Code')?.setValidators(null);
        // this.form_I.get('Registration_City_Code')?.setValidators(null);
        this.form_I.get('Registration_Code')?.setValidators(null)
      } else {
        // if(vehicle_type == 'Normal'){
        //   this.form_I.get('Registration_State_Code')?.setValidators([Validators.required,Validators.pattern("[a-zA-Z ]*$"),Validators.minLength(2), Validators.maxLength(2)]);
        //   this.form_I.get('Registration_District_Code')?.setValidators([Validators.required,Validators.pattern("^[0-9]*$"),Validators.minLength(2), Validators.maxLength(2)]);
        //   this.form_I.get('Registration_City_Code')?.setValidators([Validators.required,Validators.pattern("^$|^[A-Za-z0-9]+"), Validators.maxLength(3)]);
        //   this.form_I.get('Registration_Code')?.setValidators([Validators.required,Validators.pattern("^^[0-9]*$"),Validators.minLength(4), Validators.maxLength(4)]);
        // }else{
        //   this.form_I.get('Registration_State_Code')?.setValidators(null);
        //   this.form_I.get('Registration_District_Code')?.setValidators(null);
        //   this.form_I.get('Registration_City_Code')?.setValidators(null);
        //   this.form_I.get('Registration_Code')?.setValidators([Validators.required]);
        // }

        this.form_I
          .get('Registration_Code')
          ?.setValidators([
            Validators.required,
            Validators.pattern('^$|^[A-Za-z0-9]+'),
            Validators.maxLength(12)
          ])
      }

      //this.form_I.get('Registration_Code')?.setValue(null);

      // this.form_I.get('Registration_State_Code')?.updateValueAndValidity();
      // this.form_I.get('Registration_District_Code')?.updateValueAndValidity();
      // this.form_I.get('Registration_City_Code')?.updateValueAndValidity();
      this.form_I.get('Registration_Code')?.updateValueAndValidity()
    }

    //
  }

  isChangeFile_Type () {
    // console.log(lob);

    this.form_I.get('product')?.setValue(null)
    this.form_I.get('policy_type')?.setValue(null)

    this.filterAr['policy_type'] = []

    this.form_I.get('product')?.updateValueAndValidity()
    this.form_I.get('policy_type')?.updateValueAndValidity()

    this.isChangeVehicle_Type()
  }

  getRTO () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getRtoByStateId', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['rto'] = result['data']
          this.rtoData = this.filterAr['rto'].map((x: any) => {
            return {
              name: x['registered_city_name'] + ' ' + x['RTO_Code'],
              ...x
            }
          })
        } else {
          //alert(result['message']);
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        // Error log
        //console.log(err.message);
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  getStateByRto (e: any) {
    let postData = {
      rtoId: e
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getStateByRto', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.form_I.get('state_id')?.setValue(result['data'][0]['stateId'])
        } else {
          //alert(result['message']);
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        // Error log
        //console.log(err.message);
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  GetRegistrionNo (e: any, Type: any) {
    //console.log(e.target.value);
    if (Type == 1) {
      var code1 = this.form_I.get('Registration_State_Code')?.value
      if (code1.length == 2) {
        document.getElementById('Registration_District_Code')?.focus()
      }
    }
    if (Type == 2) {
      var code2 = this.form_I.get('Registration_District_Code')?.value
      if (code2.length == 2) {
        document.getElementById('Registration_City_Code')?.focus()
      }
    }
    if (Type == 3) {
      var code3 = this.form_I.get('Registration_City_Code')?.value
      if (code3.length == 3) {
        document.getElementById('Registration_Code')?.focus()
      }
    }
  }

  isChangePypStatus (e: any) {
    var pyp_status = e.target.value

    if (pyp_status == 'Yes') {
      this.form_I.get('pyp_ins_id')?.setValidators([Validators.required])

      this.form_I.get('pyp_expiry_date')?.setValidators([Validators.required])
    } else {
      this.form_I.get('pyp_ins_id')?.setValidators(null)

      this.form_I.get('pyp_expiry_date')?.setValidators(null)
    }
    this.form_I.get('pyp_ins_id')?.updateValueAndValidity()

    this.form_I.get('pyp_expiry_date')?.updateValueAndValidity()
  }

  isChangeCustomerStatus (e: any) {
    var customer_status = e.target.value

    if (customer_status == 'Yes') {
      this.form_II
        .get('customer_name')
        ?.setValidators([
          Validators.required,
          Validators.pattern('[a-zA-Z ]*$')
        ])
      this.form_II
        .get('customer_email')
        ?.setValidators([
          Validators.required,
          Validators.pattern('^[A-Za-z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,4}$')
        ])
      this.form_II
        .get('customer_mobile_no')
        ?.setValidators([
          Validators.required,
          Validators.pattern('^((\\+91-?)|0)?[0-9]{10}$')
        ])
    } else {
      this.form_II.get('customer_name')?.setValidators(null)
      this.form_II.get('customer_email')?.setValidators(null)
      this.form_II.get('customer_mobile_no')?.setValidators(null)
    }

    this.form_II.get('customer_name')?.updateValueAndValidity()
    this.form_II.get('customer_email')?.updateValueAndValidity()
    this.form_II.get('customer_mobile_no')?.updateValueAndValidity()
  }

  isChangepreferred_quoteStatus (e: any) {
    var preferred_quote = e.target.value

    if (preferred_quote == 'Yes') {
      this.form_III.get('ins_ids')?.setValidators([Validators.required])
    } else {
      this.form_III.get('ins_ids')?.setValidators(null)
    }

    this.form_III.get('ins_ids')?.updateValueAndValidity()
  }

  getPolicyType (e: any) {
    if (this.form_I.get('file_type')?.value == 'New') {
      this.form_I.get('policy_type')?.setValue('CP')
      return
    }
    let postData = {
      lob: 'Motor',
      product: e
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getMmvPolicyType', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['policy_type'] = result['data']['data'].map(
            (x: any) => {
              return {
                name: x['policy_type'],
                ...x
              }
            }
          )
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

  getfillterData () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr = result['data']

          this.stateData = this.filterAr['states'].map((x: any) => {
            return {
              name: x['state'],
              ...x
            }
          })
          this.filterAr['insurer'] = result['data']['insurer'].map((x: any) => {
            return {
              name: x['insurerName'],
              ...x
            }
          })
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

  getData () {
    this.api.IsLoading()
    this.api
      .HttpGet(
        'v1/offline-quote/OfflineQuote/filter?id=' +
          this.id +
          '&type=' +
          this.type
      )
      .then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            if (this.type == 'add') {
              this.row = result['data']['row']

              // var state_id =  result['data']['address_details']['state_id'];
              // var district_id =  result['data']['address_details']['district_id'];
              // var city_id =  result['data']['address_details']['city_id'];

              // this.form_I.patchValue(result['data']['peronal_details']);
              // this.form_II.patchValue(result['data']['address_details']);
              // this.form_III.patchValue(result['data']['bank_details']);
            } else {
              this.row = result['data']['row']
            }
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

  Previous (step: any) {
    if (step == 2) {
      this.stepI = 1
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 0
      this.stepV = 0
    } else if (step == 3) {
      this.stepI = 0
      this.stepII = 1
      this.stepIII = 0
      this.stepIV = 0
      this.stepV = 0
    } else if (step == 4) {
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 1
      this.stepIV = 0
      this.stepV = 0
    }
  }

  submitForm1 () {
    // this.stepI = 0;
    //   this.stepII = 1;
    //   this.stepIII = 0;
    //   this.stepIV = 0;
    //   this.stepV = 0;

    //   this.stepDoneI=1;

    //console.log(this.addForm.value);
    this.isSubmitted_I = true
    if (this.form_I.invalid) {
      return
    } else {
      this.stepI = 0
      this.stepII = 1
      this.stepIII = 0
      this.stepIV = 0
      this.stepV = 0

      this.stepDoneI = 1
    }
  }

  submitForm2 () {
    // this.stepI = 0;
    //   this.stepII = 0;
    //   this.stepIII = 1;
    //   this.stepIV = 0;
    //   this.stepV = 0;

    //   this.stepDoneII=1;

    //console.log(this.addForm.value);
    this.isSubmitted_II = true
    if (this.form_II.invalid) {
      return
    } else {
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 1
      this.stepIV = 0
      this.stepV = 0

      this.stepDoneII = 1

      let postData: { [key: string]: any } = {}
      postData['id'] = this.id
      this.appendFormDataObject(postData, this.form_I)

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/getAddons', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.filterAr['add_ons'] = result['data']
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
  }

  submitForm3 () {
    // this.stepI = 0;
    // this.stepII = 0;
    // this.stepIII = 0;
    // this.stepIV = 1;
    // this.stepV = 0;

    // this.stepDoneIII=1;

    //console.log(this.addForm.value);
    this.isSubmitted_III = true
    if (this.form_III.invalid) {
      return
    } else {
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 1
      this.stepV = 0

      this.stepDoneIII = 1
    }
  }

  submitForm4 () {
    this.isSubmitted_IV = true
    if (this.form_IV.invalid) {
      return
    } else {
      this.stepI = 0
      this.stepII = 0
      this.stepIII = 0
      this.stepIV = 1
      this.stepV = 1

      this.stepDoneIV = 1

      // const formData = new FormData()

      // formData.append('id', this.id)

      // Object.keys(this.form_I.controls).forEach(key => {
      //   const control = this.form_I.get(key)
      //   if (control) {
      //     formData.append(key, control.value)
      //   }
      // })
      // Object.keys(this.form_II.controls).forEach(key => {
      //   const control = this.form_II.get(key)
      //   if (control) {
      //     formData.append(key, control.value)
      //   }
      // })
      // Object.keys(this.form_III.controls).forEach(key => {
      //   const control = this.form_III.get(key)
      //   if (control) {
      //     formData.append(key, control.value)
      //   }
      // })

      // formData.append('RC_Copy_Front', this.RC_Copy_Front)
      // formData.append('RC_Copy_Back', this.RC_Copy_Back)
      // formData.append('aadhar_card_front', this.AadharCardFront)
      // formData.append('aadhar_card_back', this.AadharCardBack)
      // formData.append('pancard', this.PanCard)
      // formData.append('other', this.Other)

      // formData.append('remark', this.form_IV.get('remark')?.value)

      let postData: { [key: string]: any } = {}
      postData['id'] = this.id
      postData['remark'] = this.form_IV.get('remark')?.value

      this.appendFormDataObject(postData, this.form_I)
      this.appendFormDataObject(postData, this.form_II)
      this.appendFormDataObject(postData, this.form_III)

      postData['RC_Copy_Front'] = this.RC_Copy_Front
      postData['RC_Copy_Back'] = this.RC_Copy_Back
      postData['aadhar_card_front'] = this.AadharCardFront
      postData['aadhar_card_back'] = this.AadharCardBack
      postData['pancard'] = this.PanCard
      postData['other'] = this.Other

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/addOfflineQuote', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.api.toast('success', result['message'])

            this.router.navigate(['/offline-quote/view-requests'])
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
  }

  // UploadDocs (event: any, Type: any) {
  //   this.selectedFiles = event.target.files[0]
  //   if (event.target.files && event.target.files[0]) {
  //     console.log(this.selectedFiles)
  //     console.log(this.selectedFiles.name)
  //     var str = this.selectedFiles.name
  //     var ar = str.split('.')
  //     console.log(ar)
  //     var ext
  //     for (var i = 0; i < ar.length; i++) ext = ar[i].toLowerCase()
  //     console.log(ext)

  //     if (ext == 'png' || ext == 'jpeg' || ext == 'jpg' || ext == 'pdf') {
  //       console.log('Extenstion is vaild !')
  //       var file_size = event.target.files[0]['size']
  //       const Total_Size = Math.round(file_size / 1024)

  //       console.log(Total_Size + ' kb')

  //       if (Total_Size >= 1024 * 3) {
  //         // allow only 2 mb

  //         this.api.toast('error', 'File size is greater than 3 mb')

  //         if (Type == 'RC_Copy_Front') {
  //           this.form_IV.get('RC_Copy_Front')?.setValue('')
  //         }
  //         if (Type == 'RC_Copy_Back') {
  //           this.form_IV.get('RC_Copy_Back')?.setValue('')
  //         }
  //         if (Type == 'Previous_Policy') {
  //           this.form_IV.get('Previous_Policy')?.setValue('')
  //         }

  //         if (Type == 'aadhar_card_front') {
  //           this.form_IV.get('aadhar_card_front')?.setValue('')
  //         }
  //         if (Type == 'aadhar_card_back') {
  //           this.form_IV.get('aadhar_card_back')?.setValue('')
  //         }
  //         if (Type == 'pancard') {
  //           this.form_IV.get('pancard')?.setValue('')
  //         }
  //         if (Type == 'qualification') {
  //           this.form_IV.get('qualification')?.setValue('')
  //         }
  //         if (Type == 'cheque') {
  //           this.form_IV.get('cheque')?.setValue('')
  //         }
  //         if (Type == 'other') {
  //           this.form_IV.get('other')?.setValue('')
  //         }
  //       } else {
  //         if (Type == 'RC_Copy_Front') {
  //           this.RC_Copy_Front = this.selectedFiles
  //         }
  //         if (Type == 'RC_Copy_Back') {
  //           this.RC_Copy_Back = this.selectedFiles
  //         }
  //         if (Type == 'Previous_Policy') {
  //           this.Previous_Policy = this.selectedFiles
  //         }
  //         if (Type == 'aadhar_card_front') {
  //           this.AadharCardFront = this.selectedFiles
  //         }
  //         if (Type == 'aadhar_card_back') {
  //           this.AadharCardBack = this.selectedFiles
  //         }
  //         if (Type == 'pancard') {
  //           this.PanCard = this.selectedFiles
  //         }

  //         if (Type == 'other') {
  //           this.Other = this.selectedFiles
  //         }
  //       }
  //     } else {
  //       console.log('Extenstion is not vaild !')

  //       //this.api.Toast('Error','Please choose vaild file ! Example :- PNG,JPEG,JPG,PDF');
  //       this.api.toast(
  //         'error',
  //         'Please choose vaild file ! Example :- PNG,JPEG,JPG,PDF'
  //       )

  //       if (Type == 'RC_Copy_Front') {
  //         this.form_IV.get('RC_Copy_Front')?.setValue('')
  //       }
  //       if (Type == 'RC_Copy_Back') {
  //         this.form_IV.get('RC_Copy_Back')?.setValue('')
  //       }
  //       if (Type == 'Previous_Policy') {
  //         this.form_IV.get('Previous_Policy')?.setValue('')
  //       }
  //       if (Type == 'aadhar_card_front') {
  //         this.form_IV.get('aadhar_card_front')?.setValue('')
  //       }
  //       if (Type == 'aadhar_card_back') {
  //         this.form_IV.get('aadhar_card_back')?.setValue('')
  //       }
  //       if (Type == 'pancard') {
  //         this.form_IV.get('pancard')?.setValue('')
  //       }

  //       if (Type == 'other') {
  //         this.form_IV.get('other')?.setValue('')
  //       }
  //     }
  //   }
  // }

  async UploadDocss (event: any, Type: any) {
    this.selectedFiles = event.target.files[0]
    if (event.target.files && this.selectedFiles) {
      const str = this.selectedFiles.name
      const ar = str.split('.')
      const ext = ar[ar.length - 1].toLowerCase()

      if (['png', 'jpeg', 'jpg', 'pdf'].includes(ext)) {
        const file_size = this.selectedFiles.size
        const Total_Size = Math.round(file_size / 1024)

        if (Total_Size >= 1024 * 5) {
          this.api.toast('error', 'File size is greater than 3 MB')
          this.clearFileControl(Type)
        } else {
          // Encrypt the file and set the encrypted string to the respective field
          try {
            const encryptedString = await this.api.encryptAPI(
              this.selectedFiles
            )
            if (encryptedString) {
              // Set the encrypted file value to the respective form control based on the Type
              switch (Type) {
                case 'RC_Copy_Front':
                  // this.form_IV.get('photo')?.setValue(encryptedString);
                  this.RC_Copy_Front = encryptedString
                  break

                case 'RC_Copy_Back':
                  this.RC_Copy_Back = encryptedString
                  break
                case 'aadhar_card_front':
                  this.AadharCardFront = encryptedString
                  break
                case 'aadhar_card_back':
                  this.AadharCardBack = encryptedString
                  break
                case 'pancard':
                  this.PanCard = encryptedString
                  break
                case 'other':
                  this.Other = encryptedString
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

  clearFileControl (Type: string) {
    const control = this.form_IV.get(Type)
    if (control) control.setValue('')
  }

  private appendFormDataObject (
    dataObject: { [key: string]: any },
    form: FormGroup
  ) {
    Object.keys(form.controls).forEach(key => {
      const control = form.get(key)
      if (control) {
        dataObject[key] = control.value
      }
    })
  }
}
