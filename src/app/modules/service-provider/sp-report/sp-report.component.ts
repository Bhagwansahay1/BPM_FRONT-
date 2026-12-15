import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'
import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'
import { PosDetailsComponent } from '../../posp-management/models/pos-details/pos-details.component'
import { SpActionsComponent } from '../models/sp-actions/sp-actions.component'
import { AddBankComponent } from '../models/add-bank/add-bank.component'
import { Router } from '@angular/router'
import moment from 'moment'
import { RightsComponent } from '../../employee/rights/rights.component'

class ColumnsObj {
  SrNo!: string
  id!: string
  action_manager!: string
  sr_no!: any
  status!: any
  remark!: string
  rm_name!: string
  name!: string
  username!: string
  mobile_no!: string
  email!: string
  created_at!: any
  updated_at!: any
}

class DataTablesResponse {
  data!: any
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
  where!: any
}

@Component({
  selector: 'app-sp-report',
  templateUrl: './sp-report.component.html',
  styleUrls: ['./sp-report.component.css']
})
export class SpReportComponent {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective

  dtOptions: DataTables.Settings = {}
  dataAr!: ColumnsObj[]

  Is_Export: any
  whereStr: any
  IsOpen: any = 0
  isQCManager: any

  searchForm: FormGroup
  isSubmitted = false

  searchTxt: string = ''
  filterAr: any = []
  maxDate: Date
  rmData: any = []
  rmId: any = []

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router: Router
  ) {
    this.maxDate = new Date()
    this.searchForm = this.formBuilder.group({
      status: [''],
      start_date: [''],
      end_date: ['']
    })
  }

  ngOnInit () {
    this.Get()
    this.getfillterData()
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

  globalFormValues: { startDate: string; endDate: string; status: string; rm_id: any } = {
    startDate: '',
    endDate: '',
    status: '',
    rm_id: ''
  }

  get formControls () {
    return this.searchForm.controls
  }

  IsFilterOpen () {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0
    this.getEmployees()
  }

  posDetails (id: any) {
    const dialogConfig = this.dialog.open(PosDetailsComponent, {
      width: '60%',
      height: '90%',
      disableClose: true,
      data: {
        id: id
      }
    })

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload()
    })
  }

  search () {

    this.isSubmitted = true
    this.globalFormValues = {
      startDate: this.searchForm.value.start_date
              ? moment(this.searchForm.value.start_date).format('YYYY-MM-DD')
              : '',
            endDate: this.searchForm.value.end_date
              ? moment(this.searchForm.value.end_date).format('YYYY-MM-DD')
              : '',
      status: this.searchForm.value.status,
      rm_id: this.searchForm.value.rm_id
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
    ;(this.globalFormValues = { startDate: '', endDate: '', status: '', rm_id: '' }),
      (this.dataAr = []),
      (this.Is_Export = 0)
    this.ResetDT()
  }

  Actions (_row: any) {
    const dialogConfig = this.dialog.open(SpActionsComponent, {
      width: '30%',
      height: '40%',
      disableClose: true,
      data: {
        row: _row
      }
    })

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload()
    })
  }
  AddBank (_id: any) {
    const dialogConfig = this.dialog.open(AddBankComponent, {
      width: '60%',
      height: '60%',
      disableClose: true,
      data: {
        id: _id
      }
    })

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload()
    })
  }

  ExcelExport () {
    console.log('SP Global Form', this.globalFormValues)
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
    this.rmId = []
    this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {
      dtInstance.search('').column(0).search('').draw()
    })
  }

  getEmployees () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getEmployee', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.rmData = result['data']['users'].map((x: any) => {
            return {
              name: x['rm'],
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

  getFilteredAgents (e: any) {
    this.rmId = e.value
    this.Get()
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
      ajax: (dataTablesParameters: any, callback) => {
        const pageNo =
          dataTablesParameters.start / dataTablesParameters.length + 1
        const pageSize = dataTablesParameters.length
        const search = dataTablesParameters.search.value.replace(/[^a-zA-Z0-9 ]/g, '');
        const requestData = {
          ...postData,
          ...this.globalFormValues,
          pageNo,
          pageSize,
          search,
          RM_Id: this.rmId
        }
        this.api.HttpPost(
          'v1/bpm/getAgent',
          requestData
        ).then((resp: DataTablesResponse) => {
          if (resp && resp.data && resp.data.users) {
            this.isQCManager = resp.data.isQCManager
            this.dataAr = resp.data.users.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 + (pageNo - 1) * pageSize,
              created_at: moment(entry.created_at).format('LLL'),
              updated_at: moment(entry.updated_at).format('LLL')
            }))
            this.Is_Export = this.dataAr.length > 0 ? 1 : 0
            callback({
              recordsTotal: resp.data.count || 0,
              recordsFiltered: resp.data.count || 0,
              data: []
            })
          } else {
            this.dataAr = [];
            this.Is_Export = 0;
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
              data: []
            })
          }
        }).catch(() => {
          this.dataAr = [];
          this.Is_Export = 0;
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
              const sanitizedSearchTerm = searchTerm.replace(/[^a-zA-Z0-9 ]/g, '');
              $(this).val(sanitizedSearchTerm);
              dtInstance.search(sanitizedSearchTerm).draw();
            });
        });
      }
    }
  }
}
