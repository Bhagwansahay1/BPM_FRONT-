import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'
import { Router } from '@angular/router'
import moment from 'moment'

class ColumnsObj {
  SrNo!: string
  id!: string
  lead_id!: any
  message!: any
  status!: any
  createdAt!: any
  updatedAt!: any
}

class DataTablesResponse {
  data!: any
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
  where!: any
}

@Component({
  selector: 'app-notification-list',
  templateUrl: './notification-list.component.html',
  styleUrls: ['./notification-list.component.css']
})
export class NotificationListComponent {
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
      start_date: ['', [Validators.required]],
      end_date: ['', [Validators.required]]
    })
  }

  ngOnInit () {
    this.filters()
    this.Get()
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

  search () {
    this.isSubmitted = true
    this.globalFormValues = {
      startDate: moment(this.searchForm.value.start_date).format('YYYY-MM-DD'),
      endDate: moment(this.searchForm.value.end_date).format('YYYY-MM-DD'),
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
    const postData = {
      user_id: this.api.GetUserData('User_Id'),
      user_type: this.api.GetUserData('Type'),
      current_uri: currentUrl,
      pageNo: 1,
      pageSize: 10,
      search: ''
    }

    this.dtOptions = {
      ...this.dtOptions,
      dom: 'lfrtip',
      lengthMenu: [10, 25, 50, 100],
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: (dataTablesParameters: any, callback) => {
        const pageNo =
          dataTablesParameters.start / dataTablesParameters.length + 1
        const pageSize = dataTablesParameters.length
        const search = dataTablesParameters.search.value
        const requestData = {
          ...postData,
          ...this.globalFormValues,
          pageNo,
          pageSize,
          search
        }
        that.http
          .post<DataTablesResponse>(
            this.api.apiUrl + '/v1/bpm/getUnreadNotifications',
            requestData,
            {headers}
          )
          .subscribe(resp => {
            that.dataAr = resp.data.data.leads.map(
              (entry: any, index: any) => ({
                ...entry,
                SrNo: index + 1 + (pageNo - 1) * pageSize,
                createdAt: moment(entry.createdAt).format('LLL'),
                updatedAt: moment(entry.updatedAt).format('LLL')
              })
            )
            if (that.dataAr.length > 0) {
              that.Is_Export = 1
            } else {
              that.Is_Export = 0
            }
            that.Is_Export = that.dataAr.length > 0 ? 1 : 0

            callback({
              recordsTotal: resp.data.data.count,
              recordsFiltered: resp.data.data.count,
              data: []
            })
          })
      },

      columnDefs: [
        {
          targets: [0], // column index (start from 0)
          orderable: false // set orderable false for selected columns
        }
      ]
    }
  }


  onRowClick(row: any) {
    console.log("Clicked Row Data:", row);
  }
}
