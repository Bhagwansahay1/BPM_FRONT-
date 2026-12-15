import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'
import { Router, ActivatedRoute } from '@angular/router'
import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'
import { SrDetailsComponent } from '../../common-models/sr-details/sr-details.component'
import moment from 'moment'

class ColumnsObj {
  SrNo!: string
  id!: string
  sr_no!: any
  full_sr_no!: any
  broker!: any
  status!: any
  remark!: string
  rmName!: string
  agentName!: string
  customer_name!: string
  lob!: string
  product!: string
  reg_no!: string
  policy_no!: string
  add_stamp!: any
  update_stamp!: any
}

class DataTablesResponse {
  data!: any
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
  where!: any
}

@Component({
  selector: 'app-qc-report',
  templateUrl: './qc-report.component.html',
  styleUrls: ['./qc-report.component.css']
})
export class QcReportComponent {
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

  activeLob: any = ''
  apiURL: any = ''
  lsFilters: any
  IsSearch: any = false

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public router: Router,
    public dialog: MatDialog
  ) {
    if (this.router.url == '/business-login/qc-report/Motor') {
      this.activeLob = 'Motor'
    } else if (this.router.url == '/business-login/qc-report/SME') {
      this.activeLob = 'SME'
    } else if (this.router.url == '/business-login/qc-report/Health') {
      this.activeLob = 'Health'
    } else if (this.router.url == '/business-login/qc-report/Travel') {
      this.activeLob = 'Travel'
    } else if (
      this.router.url == '/business-login/qc-report/Personal-Accident'
    ) {
      this.activeLob = 'Personal-Accident'
    } else {
      alert('Unkown URI Segment')
    }

    this.maxDate = new Date()
    this.searchForm = this.formBuilder.group({
      lob: [this.activeLob],
      rm_id: [''],
      agent_id: [''],
      broker_id: [''],
      product: [''],
      policy_type: [''],
      tenure_category: [''],
      ins_id: [''],
      source: [''],
      business_type: [''],
      start_date: [''],
      end_date: ['']
    })
  }

  ngOnInit () {
    this.lsFilters = this.api.GetFilterData()
    this.filters()
    this.Get()
    this.getFiltersFromLocalStorage()
  }

  getFiltersFromLocalStorage () {
    console.log('Local Storage Filter:- ', this.lsFilters)

    if (this.lsFilters != false) {
      this.IsOpen = 1
      this.getEmployees()
    }
    if (this.lsFilters?.rm_id) {
      this.searchForm.get('rm_id')?.setValue(this.lsFilters?.rm_id)
      this.getAgents(this.lsFilters?.rm_id)
    }
    if (this.lsFilters?.rm_id && this.lsFilters?.agent_id) {
      this.searchForm.get('agent_id')?.setValue(this.lsFilters?.agent_id)
    }
    if (this.lsFilters?.ins_id) {
      this.searchForm.get('ins_id')?.setValue(this.lsFilters?.ins_id)
    }
    if (this.lsFilters?.product) {
      this.searchForm.get('product')?.setValue(this.lsFilters?.product)
      this.getPolicyType(this.lsFilters?.product)
    }
    if (this.lsFilters?.policy_type) {
      this.searchForm.get('policy_type')?.setValue(this.lsFilters?.policy_type)
      this.getTenureCategory(this.lsFilters?.policy_type)
    }
    if (this.lsFilters?.tenure_category) {
      this.searchForm
        .get('tenure_category')
        ?.setValue(this.lsFilters?.tenure_category)
    }
    if (this.lsFilters?.source) {
      this.searchForm.get('source')?.setValue(this.lsFilters?.source)
    }
    if (this.lsFilters?.business_type) {
      this.searchForm
        .get('business_type')
        ?.setValue(this.lsFilters?.business_type)
    }
    if (this.lsFilters?.start_date && this.lsFilters?.end_date) {
      this.searchForm.get('start_date')?.setValue(this.lsFilters?.start_date)
      this.searchForm.get('end_date')?.setValue(this.lsFilters?.end_date)
    }
    // if (this.IsSearch == true) {
    //   this.search()
    // }
  }

  IsFilterOpen () {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0

    this.getEmployees()
    this.getAgents('')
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

  filters () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr = result['data']
          if (
            Array.isArray(result['data']['insurer']) &&
            result['data']['insurer'].length > 0
          ) {
            this.filterAr['insurer'] = result['data']['insurer'].map(
              (x: any) => {
                return {
                  name: x['insurerName'],
                  ...x
                }
              }
            )
          } else {
            this.filterAr['insurer'] = [] // Ensure insurer is always an array
          }
          // this.filterAr['insurer'] = result['data']['insurer'].map((x:any)=>{
          //   return {
          //     name : x['insurerName '],
          //     ...x,
          //   }
          // })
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
          this.filterAr['rm'] = result['data']['users'].map((x: any) => {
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
  globalFormValues: {
    rm_id: string
    agent_id: string
    broker_id: string
    ins_id: string
    product: string
    policy_type: string
    tenure_category: string
    source: string
    business_type: string
    startDate: string
    endDate: string
  } = {
    rm_id: '',
    agent_id: '',
    broker_id: '',
    ins_id: '',
    product: '',
    policy_type: '',
    tenure_category: '',
    source: '',
    business_type: '',
    startDate: '',
    endDate: ''
  }
  get formControls () {
    return this.searchForm.controls
  }

  getAgents (e: any) {
    console.log('ID in Agent Method:- ', e)
    this.filterAr['agents'] = []

    let postData = {
      RM_Id: e.value || e
    }

    //this.api.IsLoading();
    this.api.HttpPost('v1/bpm/getAgent', postData).then(
      (result: any) => {
        //this.api.HideLoading();

        if (result['status'] == 'success') {
          this.filterAr['agents'] = result['data']['users'].map((x: any) => {
            return {
              name: x['agents'],
              ...x
            }
          })

          if (this.lsFilters?.rm_id && this.lsFilters?.agent_id) {
            this.searchForm.get('agent_id')?.setValue(this.lsFilters?.agent_id)
          }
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

  getPolicyType (e: any) {
    const formData = new FormData()
    formData.append('lob', this.searchForm.get('lob')?.value)
    formData.append('product', e)

    let postData = {
      lob: this.searchForm.get('lob')?.value,
      product: e
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getMmvPolicyType', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr['policy_type'] = result['data']['data']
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

  getTenureCategory (e: any) {
    const formData = new FormData()
    formData.append('lob', this.searchForm.get('lob')?.value)
    formData.append('product', this.searchForm.get('product')?.value)
    formData.append('policy_type', e)

    let postData = {
      lob: this.searchForm.get('lob')?.value,
      product: this.searchForm.get('product')?.value,
      policy_type: e
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getTenureByPolicyType', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          // this.filterAr['tenure_category'] = result['data']['data'].map(
          //   (x: any) => {
          //     return {
          //       name: x['tenure_category'],
          //       ...x
          //     }
          //   }
          // )

          const seen = new Set()

          this.filterAr['tenure_category'] = result['data']['data']
            .filter((x: any) => {
              if (seen.has(x['tenure_category'])) return false
              seen.add(x['tenure_category'])
              return true
            })
            .map((x: any) => ({
              name: x['tenure_category'],
              ...x
            }))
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
    console.log(this.searchForm.value)
    if (this.searchForm?.value?.source?.length > 1) {
      this.searchForm.value.source = this.searchForm.value.source.flatMap(
        (item: any) => item.split(',')
      )
    }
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
      broker_id: this.searchForm.value.broker_id,
      ins_id: this.searchForm.value.ins_id,
      product: this.searchForm.value.product,
      policy_type: this.searchForm.value.policy_type,
      tenure_category: this.searchForm.value.tenure_category,
      source: this.searchForm.value.source,
      business_type: this.searchForm.value.business_type
    }
    if (this.searchForm.invalid) {
      return
    } else {
      localStorage.setItem('Filters', JSON.stringify(this.searchForm.value))
      this.IsSearch = true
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
    ;(this.globalFormValues = {
      rm_id: '',
      agent_id: '',
      broker_id: '',
      ins_id: '',
      product: '',
      policy_type: '',
      tenure_category: '',
      source: '',
      business_type: '',
      startDate: '',
      endDate: ''
    }),
      (this.dataAr = []),
      (this.Is_Export = 0)
    this.ResetDT()
  }

  Edit (id: any) {
    this.openAddDialog(id)
  }

  Delete (id: any) {
    if (confirm('Are you sure !') == true) {
      this.api.IsLoading()
      this.api.HttpGet('v1/employee/Vertical/delete?id=' + id).then(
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

  openAddDialog (_id: any) {
    // const dialogConfig = this.dialog.open(AddVerticalComponent, {
    //     width: "40%",
    //     height: "50%",
    //     disableClose: true,
    //     data: {
    //       id: _id,
    //       name : _name,
    //       status : _status
    //     },
    // });
    // dialogConfig.afterClosed().subscribe((result: any) => {
    //   this.Reload();
    // });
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
    this.IsSearch = false
    localStorage.removeItem('Filters')
  }

  Get () {
    if(this.activeLob == 'Health'){
      this.apiURL = 'getHealthBusinessLogin'
    } else{
      this.apiURL = 'getBusinessLogin'
    }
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
      lob: this.activeLob,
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

    console.log('***********', this.lsFilters)

    this.globalFormValues =
      this.lsFilters != false
        ? sanitizeValues(this.lsFilters)
        : sanitizeValues(this.globalFormValues)

    this.dtOptions = {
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
        this.api
          .HttpPost(`v1/bpm/${this.apiURL}`, requestData)
          .then((resp: any) => {
            this.isQCManager = resp.data.isQCManager
            that.dataAr = resp.data.srData.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 + (pageNo - 1) * pageSize,
              add_stamp: moment(entry.add_stamp).format('LLL'),
              update_stamp: moment(entry.update_stamp).format('LLL')
            }))
            that.Is_Export = that.dataAr.length > 0 ? 1 : 0
            callback({
              recordsTotal: resp.data.count,
              recordsFiltered: resp.data.count,
              data: []
            })
          })
          .catch(err => {
            this.api.toast('error', err?.error?.errors[0]?.displayMessage)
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
          const table = dtInstance.table()
          $(table.container())
            .find('input[type="search"]')
            .on('input', function () {
              const searchTerm = $(this).val() as string
              const sanitizedSearchTerm = searchTerm
              $(this).val(sanitizedSearchTerm)
              dtInstance.search(sanitizedSearchTerm).draw()
            })
        })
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

  srDetails (id: any) {
    const dialogConfig = this.dialog.open(SrDetailsComponent, {
      width: '70%',
      height: '80%',
      disableClose: true,
      data: {
        id: id,
        lob: this.activeLob
      }
    })
    dialogConfig.afterClosed().subscribe((result: any) => {
      //this.Reload();
    })
  }
}
