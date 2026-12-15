import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'

import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'
import { Router } from '@angular/router'
import moment from 'moment'

class ColumnsObj {
  SrNo!: string
  id!: string
  caseUrl!: any
  customerName!: any
  customerEmail!: string
  customerMobile!: string
  make!: string
  model!: string
  variant!: string
  productType!: string
  policyType!: string
  registrationNumber!: string
  vehicleType!: any
  kycStatus!: any
  createdAt!: any
}

class DataTablesResponse {
  data!: any
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
  where!: any
}

@Component({
  selector: 'app-direct-internal-leads',
  templateUrl: './direct-internal-leads.component.html',
  styleUrls: ['./direct-internal-leads.component.css']
})
export class DirectInternalLeadsComponent {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective

  dtOptions: DataTables.Settings = {}
  dataAr!: ColumnsObj[]

  Is_Export: any
  whereStr: any
  IsOpen: any = 0

  searchForm: FormGroup
  isSubmitted = false

  searchTxt: string = ''
  filterAr: any = []
  rmArr: any = []
  agentsArr: any = []
  productArr: any = []
  maxDate: Date
  apiURL: any
  activeLob: any
  host: any
  userType:any=[]

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router: Router
  ) {
    this.maxDate = new Date()
    this.searchForm = this.formBuilder.group({
      lob: ['Motor'],
      rm_id: [''],
      agent_id: [''],
      product: [''],
      policy_type: [''],
      tenure_category: [''],
      ins_id: [''],
      business_type: [''],
      case_status: [''],
      start_date: [''],
      end_date: ['']
    })
  }

  ngOnInit () {
    this.activeLob = window.location.pathname.split('/')[3]
    this.filters()
    this.Get()
    this.host = this.router.url
  }

  globalFormValues: {
    startDate: string
    endDate: string
    rm_id: string
    agent_id: string
    ins_id: string
    product: string
    policy_type: string
    business_type: string
    case_status: string
  } = {
    startDate: '',
    endDate: '',
    rm_id: '',
    agent_id: '',
    ins_id: '',
    product: '',
    policy_type: '',
    business_type: '',
    case_status: ''
  }
  get formControls () {
    return this.searchForm.controls
  }

  IsFilterOpen () {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0

    this.getEmployees()
    this.getAgents()
  }


  onDateInput (event: any, field: string) {
    const inputElement = event.target as HTMLInputElement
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
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'rm_id') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'agent_id') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    }else if (name == 'product') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'policy_type') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'business_type') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'case_status') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    }
  }

  filters () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr = result['data']
          this.filterAr['insurer'] = result['data']['insurer'].map((x: any) => {
            return {
              name: x['insurerName'],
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
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  getEmployees () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getEmployee', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.rmArr = result['data']['users']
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

  getAgents () {
    this.filterAr['agents'] = []

    this.api.HttpPost('v1/bpm/getAgent', {}).then(
      (result: any) => {
        if (result['status'] == 'success') {
          this.agentsArr = result['data']['users']
        } else {
          //alert(result['message']);
          //this.api.toast('warning',result['message']);
        }
      },
      err => {
        // Error log
        //console.log(err.message);
        // this.api.HideLoading();
        // this.api.toast('error',err.error.errors[0].displayMessage);
      }
    )
  }

  // getPolicyType (e: any) {
  //   const formData = new FormData()
  //   formData.append('lob', this.searchForm.get('lob')?.value)
  //   formData.append('product', e)
  //   let postData = {
  //     lob: this.searchForm.get('lob')?.value,
  //     product: e
  //   }
  //   this.api.IsLoading();
  //   this.api.HttpPost('v1/bpm/getMmvPolicyType',postData).then((result:any) => {
  //   this.api.HideLoading();

  //     if(result['status'] == 'success'){
  //       this.filterAr['policy_type'] = result['data']['data'];

  //     }else{
  //       this.api.toast('warning',result['message']);
  //     }
  //       },
  //       err => {
  //         // Error log
  //         //console.log(err.message);
  //         this.api.HideLoading()
  //         this.api.toast('error', err.error.errors[0].displayMessage)
  //       }
  //     )
  // }

  // getTenureCategory (e: any) {
  //   const formData = new FormData()
  //   formData.append('lob', this.searchForm.get('lob')?.value)
  //   formData.append('product', this.searchForm.get('product')?.value)
  //   formData.append('policy_type', e)

  //   let postData = {
  //     lob: this.searchForm.get('lob')?.value,
  //     product: this.searchForm.get('product')?.value,
  //     policy_type: e
  //   };

  //   this.api.IsLoading();
  //   this.api.HttpPost('v1/bpm/getTenureByPolicyType',postData).then((result:any) => {
  //   this.api.HideLoading();

  //     if(result['status'] == 'success'){
  //       this.filterAr['tenure_category'] = result['data']['data'].map((x:any)=>{
  //         return {
  //           name : x['tenure_category'],
  //           ...x,
  //         }
  //       })

  //     }else{
  //       //alert(result['message']);
  //       //this.api.toast('warning',result['message']);
  //     }
  //       },
  //       err => {
  //         // Error log
  //         //console.log(err.message);
  //         // this.api.HideLoading();
  //         // this.api.toast('error',err.error.errors[0].displayMessage);
  //       }
  //     )
  // }

  search () {
    this.isSubmitted = true
    this.globalFormValues = {
      startDate: this.searchForm.value.start_date
              ? moment(this.searchForm.value.start_date).format('YYYY-MM-DD')
              : '',
            endDate: this.searchForm.value.end_date
              ? moment(this.searchForm.value.end_date).format('YYYY-MM-DD')
              : '',
      rm_id: this.searchForm.value.rm_id,
      agent_id: this.searchForm.value.agent_id,
      ins_id: this.searchForm.value.ins_id,
      product: this.searchForm.value.product,
      policy_type: this.searchForm.value.policy_type,
      business_type: this.searchForm.value.business_type,
      case_status: this.searchForm.value.case_status
    }
    if (this.searchForm.invalid) {
      return
    } else {
      this.Is_Export = 0
      this.dataAr = []

      this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {
        dtInstance
          .column(0)
          .search(JSON.stringify(this.searchForm.value))
          .draw()
      })
    }
  }

  ClearSearch () {
    this.searchForm.reset()
    this.globalFormValues = {
      startDate: '',
      endDate: '',
      rm_id: '',
      agent_id: '',
      ins_id: '',
      product: '',
      policy_type: '',
      business_type: '',
      case_status: ''
    }
    ;(this.dataAr = []), (this.Is_Export = 0)
    this.ResetDT()
  }

  Reload () {
    this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {
      var pageinfo = dtInstance.page.info().page
      dtInstance.page(pageinfo).draw(false)
    })
  }

  ResetDT () {
    this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {
      dtInstance.search('').column(0).search('').draw()
    })
  }

  Get () {
    const that = this
    const currentUrl = this.router.url
    const token = this.api.GetUserData('Token')
    const refreshToken = this.api.GetUserData('RefreshToken')
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`, // Token
      'Content-Type': 'application/json', // JSON
      refreshToken: refreshToken
    })

    this.apiURL = this.activeLob == 'Motor' ? 'getAllCustomerJourneyRegistrationNoWise' : 'getDirectInternalLeadsHealth'
    if(this.activeLob == 'Motor'){
      this.userType = currentUrl == '/my-cases/direct-leads/Motor' ? [0] : currentUrl == '/my-cases/internal-leads/Motor' ? [1,4] : 0
    } else if(this.activeLob == 'Health'){
      this.userType = currentUrl == '/my-cases/direct-leads/Health' ? [0] : currentUrl == '/my-cases/internal-leads/Health' ? [1,4] : 0
    }

    const postData = {
      user_id: this.api.GetUserData('User_Id'),
      user_type: this.api.GetUserData('Type'),
      userType: this.userType,
      current_uri: currentUrl,
      pageNo: 1,
      pageSize: 10,
      search: ''
    }
    const sanitizeValues = (obj: any) => {
      const sanitizedObj: any = {};
      for (const key in obj) {
        if (obj.hasOwnProperty(key) && typeof obj[key] === 'string') {
          sanitizedObj[key] = obj[key].replace(/[^a-zA-Z0-9 ]/g, ''); // Remove special characters
        } else {
          sanitizedObj[key] = obj[key]; // Keep non-string values as is
        }
      }
      return sanitizedObj;
    };
  
    this.globalFormValues = sanitizeValues(this.globalFormValues);
    this.dtOptions = {
      ...this.dtOptions,
      dom: 'lfrtip',
      lengthMenu: [10, 25, 50, 100],
      pageLength: 10,
      serverSide: true,
      processing: true,
      //  dom: 'ilpftripl',
      // searching: false,

      //dom: 'lrt',
      // paging: true,
      ajax: (dataTablesParameters: any, callback) => {
        const pageNo =
          dataTablesParameters.start / dataTablesParameters.length + 1
        const pageSize = dataTablesParameters.length
        const search = dataTablesParameters.search.value;
        const requestData = {
          ...postData,
          ...this.globalFormValues,
          pageNo,
          pageSize,
          search
        }
        this.api
          .HttpPost(`/v1/bpm/${this.apiURL}`, requestData)
          .then((resp: any) => {
            this.dataAr = resp.data.userJourney.map(
              (entry: any, index: any) => ({
                ...entry,
                SrNo: index + 1 + (pageNo - 1) * pageSize,
                created_at: moment(entry.created_at).format('LLL') // Format created_at
              })
            )
            this.Is_Export = this.dataAr.length > 0 ? 1 : 0
            callback({
              recordsTotal: resp.data.totalMotorCaseCount,
              recordsFiltered: resp.data.totalMotorCaseCount,
              data: []
            })
          })
          .catch(() => {
            this.dataAr = []
            this.Is_Export = 0
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
              data: []
            })
          })
      },

      columnDefs: [
        {
          targets: [0], // column index (start from 0)
          orderable: false // set orderable false for selected columns
        }
      ],
      initComplete: function () {
        that.datatableElement.dtInstance.then((dtInstance: any) => {
          const table = dtInstance.table();
          $(table.container())
            .find('input[type="search"]')
            .on('input', function () {
              const searchTerm = $(this).val() as string;
              const sanitizedSearchTerm = searchTerm;
              $(this).val(sanitizedSearchTerm);
              dtInstance.search(sanitizedSearchTerm).draw();
            });
        });
      }
    }
  }

  ExcelExport () {
    const dialogConfig = this.dialog.open(ExcelExportComponent, {
      width: '70%',
      height: '70%',
      disableClose: true,
      data: {
        whereConditions: this.globalFormValues
      }
    })
    dialogConfig.afterClosed().subscribe((result: any) => {
      //this.Reload();
    })
  }
}
