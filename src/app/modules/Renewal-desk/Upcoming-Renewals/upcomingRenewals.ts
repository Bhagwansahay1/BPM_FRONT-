import { Component, OnInit, ViewChild } from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

import { Router, ActivatedRoute } from '@angular/router'
import moment from 'moment'
import * as CryptoJS from 'crypto-js'
// import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { DataTableDirective } from 'angular-datatables'
import { from } from 'rxjs'
import { ExcelExportComponent } from 'src/app/modules/common-models/excel-export/excel-export.component'
import { MatTabGroup } from '@angular/material/tabs'
import { environment } from 'src/environments/environment.development'
import mockData from 'src/assets/mocks/getAllLeads.json';
// import { EndorsementDetailComponent } from '../Endorsement-details/endorsement-details.component'

class ColumnsObj {
  SrNo!: string
  id!: string
  name!: string
  lead_id!: string
  brokerName!: any
  sr!: any
  policy_number!: string
  VehicleTypes!: string
  customer_mobile_number!: string

  payment_link!: any
  opsId!: string
  ops_name!: string
  policy_doc!: string
  fuelType!: any
  insurance_Company!: any
  createdAt!: string
  status!: String
  emp_name!: String
  rm_cp_name!: String
  
  dealer_name!: string
  product!: String
  endorsement_type!: String
  client_name!: String
  isQCManager!: any
  created_by_name!: String
  lastModifiedByName!: String
  updatedAt!: string
  insuranceCompany!: string
  customer_name!: string
  cp_code!: any
  rm_name!: any
  phone_number!: any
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
  selector: 'Renewal-Desk',
  templateUrl: './upcomingRenewals.html',
  styleUrls: ['./upcomingRenewals.css']
})
export class UpcomingRenewalComponent implements OnInit {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective
  @ViewChild('tabGroup') tabGroup!: MatTabGroup

  dtOptions: DataTables.Settings = {}
  dataAr: any = { data: [] }
  payOuts: any = []
  tableHeaders: any = []
  renewalID: any
  isDrawerOpen: boolean = false
  selectedRuleData: any = null

  Is_Export: any
  whereStr: any
  IsOpen: any = 0
  isEdit: boolean = false

  searchForm: FormGroup
  isSubmitted = false

  searchTxt: string = ''
  filterAr: any = []
  maxDate: Date
  urlPath: any
  showFiller = false
  user_type: any
  url_type: any
  form_type: any = ''
  cpId: any = ''
  rmNames!: any
  cpNames!: any
  leadStatus: any = ''

  isDetailDrawerOpen: boolean = false
  detailsData: any = null
  tableHedars: any = []
  detailsHeading: String = 'Lead Details'
  detailDocumentData: any = null

  constructor(
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router: Router
  ) {
    this.maxDate = new Date()
    this.searchForm = this.formBuilder.group({
      rm_id: [''],
      agent_id: [''],
      status: [''],
      start_date: [''],
      end_date: ['']
    })
  }

  async ngOnInit() {
    console.log("dataAr", this.dataAr);

    this.user_type = this.api.GetUserData('Type')
    if (this.user_type == 1 || this.user_type == 3) {
      this.url_type = '/employee'
    } else if (this.user_type == 2) {
      this.url_type = "/pos"
    }
    else {
      this.url_type = '/cp'
    }

    let a = this.router.url
    let b = a.split('/')
    this.urlPath = b[2]
    console.log(this.urlPath, 'urlPath');
    
    this.getFilter()
    await this.getHeaders()
    this.Get()    
    console.log(this.dataAr,"dataAr");
    
  }

  isEmpty(obj: any): boolean {
    return obj && Object.keys(obj).length === 0
  }

  getFilter() {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.filterAr['status'] = result['data']['ClaimStatus']
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
      }
    )
  }

  onDateInput(event: any, field: string) {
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

  // onCTA(payload: any) {
  //   // Implement your logic here e.g. open a drawer, route, etc.
  //   this.isEdit = false
  //   this.selectedRuleData = null
  //   this.form_type = 'add'
  //   this.cpId = payload.id
  //   this.isDrawerOpen = true
  // }

  handleDetailDrawerClose(result: any) {
    this.isDetailDrawerOpen = false
    this.detailsData = null
    this.tableHedars = []
    if (result && result.success) {
      this.Reload()
    }
  }

  ExcelExport() {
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

  async viewDetails(row: any) {
    console.log('View Details:- ', row)
    console.log(this.payOuts, "payOuts");
    const payoutData = this.payOuts.find((payout: any) => payout.id === row.id)
    
    console.log('Payout Data:- ', payoutData);
    

    const docFields = [
      'claim_form',
      'estimate_doc',
      'rc',
      'dl',
      'fir',
      'aadhar_front',
      'aadhar_back',
      'pan',
      'cl',
      'other_doc'
    ]

    this.detailsData = Object.entries(payoutData)
      .filter(([key]) => !docFields.includes(key))
      .map(([key, value]) => {
        let formattedValue

        if (key === 'remark' && Array.isArray(value)) {
          // Show just the 'remark' text
          formattedValue = value.map(v => v.remark || '-').join(', ')
        } else if (key.toLowerCase().includes('date') && value) {
          // Format any date field (like payout_release_date)
          formattedValue = moment(value).format('YYYY-MM-DD')
        } else {
          formattedValue = value ?? '-'
        }

        return {
          'Field Name': this.formatFieldName(key),
          'Field Value': formattedValue
        }
      })

    this.detailDocumentData = docFields.map(key => ({
      key: this.formatFieldName(key),
      value: payoutData[key] ?? 'null'
    }))

    this.renewalID = row.id
    this.tableHedars = ['Field Name', 'Field Value']
    console.log(this.tableHeaders, 'tableHeaders');
    
    this.isDetailDrawerOpen = true
  }

  formatFieldName(key: string): string {
    return key
      .replace(/_/g, ' ') // replace underscores with spaces
      .replace(
        /\w\S*/g,
        word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      ) // capitalize each word
  }

  GetDetails(id: any): Promise<void> {
    return new Promise((resolve, reject) => {
      this.api.HttpPost('v1/bpm/renewal/getAllLeads', { firm_name: id }).then(
        (result: any) => {
          if (result['status'] == 'success') {
            resolve(result['data'])
          } else {
            resolve()
          }
        },
        (error: any) => {
          resolve()
        }
      )
    })
  }

  getfillterDataGetVertical() {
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
        this.api.HideLoading()
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  getAgents(e: any) {
    this.filterAr['agents'] = []

    let postData = {
      RM_Id: e.value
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
        } else {
          //alert(result['message']);
          //this.api.toast('warning',result['message']);
        }
      },
      err => {
        // Error log
        // this.api.HideLoading();
        // this.api.toast('error',err.error.errors[0].displayMessage);
      }
    )
  }

  getEmployees() {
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
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  getfillterDataStatus() {
    this.api.IsLoading()

    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result?.status === 'success') {
          const rawData = result?.data?.table?.data || []

          this.rmNames = Array.from(
            new Set(rawData.map((item: any) => item.rmName).filter(Boolean))
          )

          this.cpNames = Array.from(
            new Set(rawData.map((item: any) => item.cpName).filter(Boolean))
          )
        } else {
          this.api.toast('warning', result.message)
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast(
          'error',
          err?.error?.errors?.[0]?.displayMessage || 'Something went wrong'
        )
      }
    )
  }

  // Global variable to store the form values

  globalFormValues: {
    rm_id: string
    agent_id: string
    startDate: string
    endDate: string
    status: string
  } = {
      rm_id: '',
      agent_id: '',
      startDate: '',
      endDate: '',
      status: ''
    }

  get formControls() {
    return this.searchForm.controls
  }

  IsFilterOpen() {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0
    // this.getfillterDataGetVertical()
    this.getEmployees()
    this.getfillterDataStatus()
  }

  // Edit (id: any, type: any) {
  //   if (type == '3') {
  //     this.api.toast('error', "You can't take any action on this Admin Id.")
  //   } else {
  //     this.openAddDialog(id, 'add')
  //   }
  // }

  Delete(id: any) {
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

  AssignMe(row: any) {
    const postData = {
      id: row.id,
      user_id: this.api.GetUserData('User_Id')
    }
    const { id } = row
    const userConfirmed = confirm(
      'Are you sure you want to assign this lead to yourself?'
    )
    if (!userConfirmed) {
      return
    }
    if (userConfirmed == true) {
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/endorsement/assignMe', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.api.toast('success', result['message'])
            location.reload()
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
  }

  AddNew() {
    // this.selectedRuleData = JSON.parse(JSON.stringify(row));
    this.isEdit = false
    this.selectedRuleData = null
    this.form_type = 'add'
    this.isDrawerOpen = true
  }

  Edit(row: any) {
    this.selectedRuleData = JSON.parse(JSON.stringify(row))
    this.isEdit = true
    this.form_type = 'edit'
    this.isDrawerOpen = true
  }

  handleDrawerClose(result: any) {
    this.isDrawerOpen = false
    this.selectedRuleData = null
    this.isEdit = false
    this.form_type = 'add'

    if (result && result.success) {
      this.Reload() // Reload your data
    }
  }

  // Edit(row: any) {
  //   const encodedRule = encodeURIComponent(JSON.stringify(row));

  //   const dialogConfig = this.dialog.open(BusinessAuthorityComponent, {
  //     width: '30%',
  //     height: '40%',
  //     disableClose: true,
  //     data: { ruleId: row.id, editRuleData: encodedRule } // Use `data` instead of `queryParams`
  //   });

  //   dialogConfig.afterClosed().subscribe((result: any) => {
  //     this.Reload();
  //   });
  // }

  // Edit (row: any) {

  //   const encodedRule = encodeURIComponent(JSON.stringify(row));

  //   this.router.navigate(['/business-auth/add-rule'], {
  //     queryParams: { ruleId: row.id, editRuleData: encodedRule }
  //   });
  //   // const dialogConfig = this.dialog.open(BusinessAuthorityComponent, {
  //   //   width: '80%',
  //   //   height: '80%',
  //   //   disableClose: true,
  //   //   data: {
  //   //     id: row.lead_id,
  //   //     type: 'edit'
  //   //   }
  //   // })

  //   // dialogConfig.afterClosed().subscribe((result: any) => {
  //   //   this.Reload()
  //   // })
  // }

  //   Details (id: any) {
  //     this.openAddDialog(id, 'details')
  //   }

  //   openAddDialog (_id: any, _type: any) {
  //     if (_type == 'details') {
  //       const dialogConfig = this.dialog.open(EndorsementDetailComponent, {
  //         width: '65%',
  //         height: '90%',
  //         disableClose: true,
  //         data: {
  //           id: _id.sr.id,
  //           emp_Status: 0,
  //           type: _type
  //         }
  //       })
  //       dialogConfig.afterClosed().subscribe((result: any) => {
  //         //this.Reload();
  //       })
  //     }
  //   }

  // viewTeam (_id: any) {
  //   const dialogConfig = this.dialog.open(ViewTeamComponent, {
  //     width: '80%',
  //     height: '80%',
  //     disableClose: true,
  //     data: {
  //       id: _id
  //     }
  //   })
  //   dialogConfig.afterClosed().subscribe((result: any) => {
  //     this.Reload()
  //   })
  // }

  // viewRights (_id: any) {
  //   const dialogConfig = this.dialog.open(RightsComponent, {
  //     width: '98%',
  //     height: '98%',
  //     disableClose: true,
  //     data: {
  //       id: _id
  //     }
  //   })
  //   dialogConfig.afterClosed().subscribe((result: any) => {
  //     //this.Reload();
  //   })
  // }

  search() {
    this.isSubmitted = true
    const agentIds =
      this.searchForm.value?.agent_id != ''
        ? this.searchForm.value?.agent_id?.map((agent: any) => agent?.id)
        : ''
    this.globalFormValues = {
      startDate: this.searchForm.value.start_date
        ? moment(this.searchForm.value.start_date).format('YYYY-MM-DD')
        : '',
      endDate: this.searchForm.value.end_date
        ? moment(this.searchForm.value.end_date).format('YYYY-MM-DD')
        : '',
      rm_id: this.searchForm.value?.rm_id,
      agent_id: agentIds,
      status: this.searchForm.value.status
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

  ClearSearch() {
    this.searchForm.reset(),
      (this.globalFormValues = {
        rm_id: '',
        agent_id: '',
        startDate: '',
        endDate: '',
        status: ''
      }),
      (this.dataAr = []),
      (this.Is_Export = 0)
    this.ResetDT()
  }

  //   ExcelExport () {
  //     const dialogConfig = this.dialog.open(ExcelExportComponent, {
  //       width: '70%',
  //       height: '70%',
  //       disableClose: true,
  //       data: {
  //         whereConditions: this.globalFormValues
  //       }
  //     })
  //     dialogConfig.afterClosed().subscribe((result: any) => {
  //       //this.Reload();
  //     })
  //   }

  Reload() {
    this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {
      var pageinfo = dtInstance.page.info().page
      dtInstance.page(pageinfo).draw(false)
    })
  }

  ResetDT() {
    this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {
      dtInstance.search('').column(0).search('').draw()
    })
  }

  Action(obj: any) {
    if (this.url_type == '/employee') {
      this.router.navigate(['renewal/report/employee/action/' + obj?.id])
    } else {
      this.router.navigate(['renewal/report/cp/action/' + obj?.id])
    }
  }

  Get() {
    const that = this
    const currentUrl = this.router.url
    const token = this.api.GetUserData('Token')
    const refreshToken = this.api.GetUserData('RefreshToken')
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`, // Token
      'Content-Type': 'application/json', // JSON
      refreshToken: refreshToken
    })
    // const postData = {
    //   user_id: this.api.GetUserData('User_Id'),
    //   user_type: this.api.GetUserData('Type'),
    //   current_uri: currentUrl,
    //   pageNo: 1,
    //   pageSize: 10,
    //   search: '',
    //   status: this.leadStatus,
    // }

    const postData = {
      user_id: this.api.GetUserData('User_Id'),
      user_type: this.api.GetUserData('Type'),
      current_uri: currentUrl,
      pageNo: 1,
      pageSize: 10,
      search: '',
      status:
        this.urlPath == 'upcoming-renewals'
          ? ['UPCOMING']
          : this.urlPath == 'follow-renewals'
          ? ['FOLLOW_UP','NOT_REACHABLE']
          : this.urlPath == 'not-interested'
          ? ['NOT_INTERESTED']
          : this.urlPath == 'renewal-converted'
          ? ['CONVERTED']
          : ''
    }
    console.log('Post Data:- ', postData);
    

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

    console.log('DT OPTIONS:-', this.dtOptions)
    // debugger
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
        const search = dataTablesParameters.search.value.replace(
          /[^a-zA-Z0-9 ]/g,
          ''
        )

        // if (environment.useMock) {
        //   console.log("⚡ Using Mock Data for getAllLeads");

        //   this.dataAr =  mockData?.data?.data["table"];   
        //   this.payOuts = mockData?.data?.data['leads']; 
        //   console.log("payOuts", this.payOuts);
        //   debugger
        //   callback({
        //     recordsTotal: this.payOuts.length,
        //     recordsFiltered: this.payOuts.length,
        //     data: []
        //   });
        //   return;
        // }
        

        const requestData = {
          ...this.globalFormValues,
          ...postData,
          pageNo,
          pageSize,
          search
        }
        console.log('Request Data:- ', requestData);
        
        // Use ApiService.HttpPost for consistent token/refreshToken management
        that.api.HttpPost('v1/bpm/renewal/getAllLeads', requestData)
          .then((resp: DataTablesResponse) => {
            if (resp && resp.data && resp.data.data) {
              this.dataAr = resp.data.data['table']
              if (resp.data.data['table']['data'].length > 0) {
                this.Is_Export = 1
              } else {
                this.Is_Export = 0
              }
              this.payOuts = resp.data.data['leads']
              callback({
                recordsTotal: resp.data.data.count,
                recordsFiltered: resp.data.data.count,
                data: []
              })
            } else {
              this.dataAr = []
              this.Is_Export = 0
              this.payOuts = []
              callback({
                recordsTotal: 0,
                recordsFiltered: 0,
                data: []
              })
            }
          })
          .catch((error) => {
            // Handle API error gracefully
            this.dataAr = []
            this.Is_Export = 0
            this.payOuts = []
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
              data: []
            })
            // Optionally log or show error
            // this.api.toast('error', 'Failed to load claim data.')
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

          // Debounce function using arrow syntax
          const debounce = (func: (...args: any[]) => void, delay: number) => {
            let timeout: any
            return (...args: any[]) => {
              clearTimeout(timeout)
              timeout = setTimeout(() => func(...args), delay)
            }
          }

          const searchHandler = debounce(() => {
            // Get input value
            const inputElement = $(table.container()).find(
              'input[type="search"]'
            )[0] as HTMLInputElement
            const searchTerm = inputElement.value

            // Sanitize input
            const sanitizedSearchTerm = searchTerm.replace(
              /[^a-zA-Z0-9_ ]/g,
              ''
            )

            inputElement.value = sanitizedSearchTerm

            // 🔥 API is hit here (only once after typing stops)
            dtInstance.search(sanitizedSearchTerm).draw()
          }, 800)

          $(table.container())
            .find('input[type="search"]')
            .off('input')
            .on('input', searchHandler)
        })
      }
    }
  }

  // getHeaders (): Promise<any> {
  //   return new Promise((resolve, reject) => {
  //     const currentUrl = this.router.url
  //     const postData = {
  //       user_id: this.api.GetUserData('User_Id'),
  //       user_type: this.api.GetUserData('Type'),
  //       current_uri: currentUrl,
  //       pageNo: 1,
  //       pageSize: 10,
  //       search: ''
  //     }
  //     this.api
  //       .HttpPost('v1/bpm/claim/getAllLeads', postData)
  //       .then((result: any) => {
  //         this.tableHeaders = result.data.data['table']['headers']
  //         resolve(true)
  //       })
  //       .catch((error: any) => {
  //         console.error('Error fetching headers:', error)
  //         reject(error)
  //       })
  //   })
  // }

  getHeaders(): Promise<any> {
    return new Promise((resolve, reject) => {
      // if (environment.useMock) {
      //   console.log("⚡ Mock headers for table");
      //   this.tableHeaders = mockData.data.data["table"]["headers"];
      //   console.log(this.tableHeaders, "data");
      //   resolve(true);
      //   return;
      // }

      const currentUrl = this.router.url;
      const postData = {
        user_id: this.api.GetUserData("User_Id"),
        user_type: this.api.GetUserData("Type"),
        current_uri: currentUrl,
        pageNo: 1,
        pageSize: 10,
        search: ""
      };
      this.api
        .HttpPost("v1/bpm/renewal/getAllLeads", postData)
        .then((result: any) => {
          this.tableHeaders = result.data.data["table"]["headers"];
          resolve(true);
        })
        .catch((error: any) => {
          console.error("Error fetching headers:", error);
          reject(error);
        });
    });
  }


  async decryptString(
    secretKey: string,
    encryptedString: string
  ): Promise<string> {
    // Parse the encrypted string as Base64
    const input = CryptoJS.enc.Base64.parse(encryptedString)

    // Extract the IV (first 16 bytes) and the ciphertext (remaining bytes)
    const iv = CryptoJS.lib.WordArray.create(input.words.slice(0, 4), 16) // First 16 bytes (128 bits)
    const ciphertext = CryptoJS.lib.WordArray.create(
      input.words.slice(4),
      input.sigBytes - 16
    ) // Remaining bytes

    // Generate the key by hashing the secret key
    const hashedKey = CryptoJS.SHA256(secretKey)

    // Create a CipherParams object with the ciphertext
    const cipherParams = CryptoJS.lib.CipherParams.create({
      ciphertext: ciphertext
    })

    // Decrypt the ciphertext using the hashed key and IV
    const decrypted = CryptoJS.AES.decrypt(cipherParams, hashedKey, {
      iv: iv,
      mode: CryptoJS.mode.CTR,
      padding: CryptoJS.pad.NoPadding // NoPadding because CTR mode doesn't require padding
    })

    // Convert the decrypted data to a UTF-8 string
    return CryptoJS.enc.Utf8.stringify(decrypted)
  }

  async openDecryptedLink(encryptedUrl: string) {
    let secretKey = this.api.secretKey
    const decryptedUrl = await this.decryptString(secretKey, encryptedUrl)
    if (!decryptedUrl.startsWith('Error')) {
      // Open the decrypted URL in a new tab
      window.open(decryptedUrl, '_blank')
    } else {
      console.error('Failed to decrypt URL:', decryptedUrl)
    }
  }
}

