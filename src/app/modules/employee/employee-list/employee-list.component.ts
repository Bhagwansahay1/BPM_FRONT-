import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog } from '@angular/material/dialog'
import { AddEmployeeComponent } from '../add-employee/add-employee.component'
import { ViewTeamComponent } from '../view-team/view-team.component'
import { RightsComponent } from '../rights/rights.component'
import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'
import { Router } from '@angular/router'
import moment from 'moment'
class ColumnsObj {
  SrNo!: string
  id!: string
  type!: string
  status!: any
  username!: string
  name!: string
  verticalName!: string
  vertical_id!: any
  isQCManager!: any
  rm_name!: string
  created_at!: string
  updated_at!: string
}

class DataTablesResponse {
  data!: any
  users!: any[]
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
  where!: any
}

@Component({
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.css']
})
export class EmployeeListComponent implements OnInit {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective

  dtOptions: DataTables.Settings = {}
  dataAr!: ColumnsObj[]

  Is_Export: any
  whereStr: any
  IsOpen: any = 0

  searchForm: FormGroup
  isSubmitted = false
  isQCManager: any

  searchTxt: string = ''
  filterAr: any = {}
  maxDate: Date

  salesVerticalId: any
  syncBtn: boolean = false
  host: any = ''

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router: Router
  ) {
    this.maxDate = new Date()
    this.searchForm = this.formBuilder.group({
      vertical_id: [''],
      status: [''],
      start_date: [''],
      end_date: ['']
    })
  }

  ngOnInit () {
    this.Get()
    this.getfillterData()

    const host = window.location.hostname

    if (host === 'uatbpm.flaskitsolutions.com' || host === 'localhost') {
      this.salesVerticalId = 19
      this.syncBtn = true
      this.host = 'uat'
    } else if (host === 'bpm.insurefast.in') {
      this.salesVerticalId = 19
      this.syncBtn = true
      this.host = 'prod'
    } else {
      this.salesVerticalId = ''
      this.syncBtn = false
      this.host = ''
    }
  }

  syncUsers (id: any) {
    let payload = {
      id: id
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/syncCrmUser', payload).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.api.toast('success', result['data']['message'])
        } else {
          alert(result['message'])
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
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

  allowOnlyAlphanumeric (event: KeyboardEvent) {
    const allowedPattern = /^[a-zA-Z0-9 ]*$/
    const inputChar = String.fromCharCode(event.keyCode || event.which)
    if (!allowedPattern.test(inputChar)) {
      event.preventDefault()
    }
  }

  getfillterData () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getVertical', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr = result['data']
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

  // Global variable to store the form values

  globalFormValues: {
    startDate: string
    endDate: string
    status: string
    vertical_id: string
  } = {
    startDate: '',
    endDate: '',
    status: '',
    vertical_id: ''
  }

  get formControls () {
    return this.searchForm.controls
  }

  IsFilterOpen () {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0
  }

  Edit (id: any, type: any) {
    if (type == '3') {
      this.api.toast('error', "You can't take any action on this Admin Id.")
    } else {
      this.openAddDialog(id, 'add')
    }
  }

  Delete (id: any) {
    if (confirm('Are you sure !') == true) {
      this.api.IsLoading()
      this.api.HttpGet('v1/employee/Employee/update_status?id=' + id).then(
        (result: any) => {
          this.api.HideLoading()
          if (result['status'] == true) {
            //alert(result['Message']);
            this.Reload()
          } else {
            this.api.toast('warning', result['message'])
          }
        },
        err => {
          //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
          this.api.HideLoading()
        }
      )
    }
  }

  Details (id: any) {
    this.openAddDialog(id, 'details')
  }
  Status (_id: any, _emp_Status: any, type: any) {
    if (type == '3') {
      this.api.toast('error', "You can't take any action on this Admin Id.")
    } else {
      const dialogConfig = this.dialog.open(AddEmployeeComponent, {
        width: '30%',
        height: '40%',
        disableClose: true,
        data: {
          id: _id,
          emp_Status: _emp_Status,
          type: 'status'
        }
      })
      dialogConfig.afterClosed().subscribe((result: any) => {
        this.Reload()
      })
    }
  }

  openAddDialog (_id: any, _type: any) {
    if (_type == 'details') {
      const dialogConfig = this.dialog.open(AddEmployeeComponent, {
        width: '65%',
        height: '90%',
        disableClose: true,
        data: {
          id: _id,
          emp_Status: 0,
          type: _type
        }
      })
      dialogConfig.afterClosed().subscribe((result: any) => {
        //this.Reload();
      })
    } else if (_type == 'status') {
    } else {
      const dialogConfig = this.dialog.open(AddEmployeeComponent, {
        width: '80%',
        height: '80%',
        disableClose: true,
        data: {
          id: _id,
          emp_Status: 0,
          type: _type
        }
      })
      dialogConfig.afterClosed().subscribe((result: any) => {
        this.Reload()
      })
    }
  }

  viewTeam (_id: any) {
    const dialogConfig = this.dialog.open(ViewTeamComponent, {
      width: '80%',
      height: '80%',
      disableClose: true,
      data: {
        id: _id
      }
    })
    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload()
    })
  }

  viewRights (_id: any) {
    const dialogConfig = this.dialog.open(RightsComponent, {
      width: '98%',
      height: '98%',
      disableClose: true,
      data: {
        id: _id
      }
    })
    dialogConfig.afterClosed().subscribe((result: any) => {
      //this.Reload();
    })
  }

  search () {
    // console.log(this.searchForm.value.startDate,"this.searchForm.value")
    this.isSubmitted = true
    this.globalFormValues = {
      startDate: this.searchForm.value.start_date
        ? moment(this.searchForm.value.start_date).format('YYYY-MM-DD')
        : '',
      endDate: this.searchForm.value.end_date
        ? moment(this.searchForm.value.end_date).format('YYYY-MM-DD')
        : '',
      status: this.searchForm.value.status,
      vertical_id: this.searchForm.value.vertical_id
    }
    console.log(this.globalFormValues, ' this.globalFormValues ')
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
      // console.log(this.searchForm.value,"this.searchForm.value")
    }
  }

  ClearSearch () {
    this.searchForm.reset(),
      (this.globalFormValues = {
        startDate: '',
        endDate: '',
        status: '',
        vertical_id: ''
      }),
      (this.dataAr = []),
      (this.Is_Export = 0)
    this.ResetDT()
  }

  ExcelExport () {
    console.log('Excel Export', this.globalFormValues)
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
    const sanitizeValues = (obj: any) => {
      const sanitizedObj: any = {}
      for (const key in obj) {
        if (obj.hasOwnProperty(key) && typeof obj[key] === 'string') {
          sanitizedObj[key] = obj[key].replace(/[^a-zA-Z0-9 ]/g, '') // Remove special characters
        } else {
          sanitizedObj[key] = obj[key] // Keep non-string values as is
        }
      }
      return sanitizedObj
    }

    this.globalFormValues = sanitizeValues(this.globalFormValues)

    this.dtOptions = {
      ...this.dtOptions, // Extend the existing configuration
      dom: 'lfrtip', // Customize the layout of DataTables (e.g., showing length, filter, table, and pagination)
      lengthMenu: [10, 25, 50, 100],
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: (dataTablesParameters: any, callback) => {
        const pageNo =
          dataTablesParameters.start / dataTablesParameters.length + 1
        const pageSize = dataTablesParameters.length
        const search = dataTablesParameters.search.value.replace(
          /[^a-zA-Z0-9 ]/g,
          ''
        )
        const requestData = {
          ...postData,
          ...this.globalFormValues,
          pageNo,
          pageSize,
          search
        }
        this.api
          .HttpPost('v1/bpm/getEmployee', requestData)
          .then((resp: any) => {
            const dtResp = resp as DataTablesResponse
            this.isQCManager = dtResp.data.isQCManager
            that.dataAr = dtResp.data.users.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 + (pageNo - 1) * pageSize,
              created_at: moment(entry.created_at).format('LLL'),
              updated_at: moment(entry.updated_at).format('LLL')
            }))
            that.whereStr = dtResp.where
            that.Is_Export = that.dataAr.length > 0 ? 1 : 0

            callback({
              recordsTotal: dtResp.data.count,
              recordsFiltered: dtResp.data.count,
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
          const table = dtInstance.table()
          $(table.container())
            .find('input[type="search"]')
            .on('input', function () {
              const searchTerm = $(this).val() as string
              const sanitizedSearchTerm = searchTerm.replace(
                /[^a-zA-Z0-9 ]/g,
                ''
              )
              $(this).val(sanitizedSearchTerm)
              dtInstance.search(sanitizedSearchTerm).draw()
            })
        })
      }
    }
  }
}
