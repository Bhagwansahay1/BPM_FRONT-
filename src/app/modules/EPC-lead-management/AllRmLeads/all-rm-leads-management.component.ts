import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog } from '@angular/material/dialog'
import { LeadPoolManagementComponent } from '../lead-pool/lead-pool-management.component'
// import { RightsComponent } from '../../'
import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'
import { Router } from '@angular/router'
import moment from 'moment'
import * as CryptoJS from 'crypto-js'
import { SrDetailsComponent } from '../../common-models/sr-details/sr-details.component'
import { AssignOpsComponent } from '../model/assign.component'
class ColumnsObj {
  SrNo!: string
  id!: string
  lead_id!: string
  ops_id!: any
  status!: any
  sr!: any
  customer_name!: string
  payout_mode!: any
  vehicle_type!: any
  child_name!: any
  policy_doc!: any
  payment_link!: any
  customer_mobile_number!: any
  isQCManager!: any
  ops_name!: string
  rm_name!: any
  createdAt!: string
  updatedAt!: string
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
  selector: 'app-epc-list',
  templateUrl: './all-rm-leads-management.component.html',
  styleUrls: ['./all-rm-leads-management.component.css']
})
export class AllRmLeadsManagementComponent implements OnInit {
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
  filterAr: any = {}
  maxDate: Date
  urlPath: any

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router: Router
  ) {
    this.maxDate = new Date()
    this.searchForm = this.formBuilder.group({
      ins_id: [''],
      rm_id: [''],
      agent_id: [''],
      status: [''],
      start_date: [''],
      end_date: ['']
    })
  }

  ngOnInit () {
    this.urlPath = this.router.url
    this.Get()
    this.getEmployees()
    this.getfillterData()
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

  // Actions (_id: any) {
  //   const dialogConfig = this.dialog.open(EpcActionsComponent, {
  //     width: '30%',
  //     height: '40%',
  //     disableClose: true,
  //     data: {
  //       id: _id
  //     }
  //   })

  //   dialogConfig.afterClosed().subscribe((result: any) => {
  //     this.Reload()
  //   })
  // }

  getfillterData () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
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
    rm_id: any
    agent_id: any
    ins_id: any
    status: any
  } = {
    startDate: '',
    endDate: '',
    rm_id: '',
    agent_id: '',
    ins_id: '',
    status: ''
  }

  get formControls () {
    return this.searchForm.controls
  }

  IsFilterOpen () {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0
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

  Edit (row: any) {
    console.log(row, 'row')
    const dialogConfig = this.dialog.open(LeadPoolManagementComponent, {
      width: '80%',
      height: '80%',
      disableClose: true,
      data: {
        id: row.lead_id,
        type: 'add'
      }
    })

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload()
    })
  }

  Details (id: any) {
    this.openAddDialog(id, 'details')
  }

  openAddDialog (_id: any, _type: any) {
    if (_type == 'details') {
      const dialogConfig = this.dialog.open(SrDetailsComponent, {
        width: '65%',
        height: '90%',
        disableClose: true,
        data: {
          id: _id.sr.id
        }
      })
      dialogConfig.afterClosed().subscribe((result: any) => {})
    }
  }

  search () {
    console.log('SearchForm', this.searchForm)
    // console.log(this.searchForm.value.startDate,"this.searchForm.value")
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
        status: this.searchForm.value.status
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
        rm_id: '',
        agent_id: '',
        ins_id: '',
        status: ''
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

  isEmpty (obj: any): boolean {
    return obj && Object.keys(obj).length === 0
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
      search: '',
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
          .HttpPost('/v1/bpm/epc/getAllLeadsRM', requestData)
          .then((resp: any) => {
            this.dataAr = resp.data.leads.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 + (pageNo - 1) * pageSize, // Adding 1 to start numbering from 1
              payout_mode: entry.payout_mode.join(', '),
              createdAt: moment(entry.createdAt).format('LLL'), // Format created_at
              updatedAt: moment(entry.updatedAt).format('LLL')
            }))
            this.whereStr = resp.where
            this.Is_Export = this.dataAr.length > 0 ? 1 : 0
            callback({
              recordsTotal: resp.data.count,
              recordsFiltered: resp.data.count,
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

  Assign (row: any) {
    const dialogConfig = this.dialog.open(AssignOpsComponent, {
      width: '35%',
      height: '30%',
      disableClose: true,
      data: {
        row: row
      }
    })

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Get()
    })
  }

  UnAssign (row: any) {
    const { lead_id } = row
    const userConfirmed = confirm(
      'Are you sure you want to un-assign this lead?'
    )
    if (!userConfirmed) {
      return
    }
    if (userConfirmed == true) {
      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/epc/unAssign', { lead_id }).then(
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

  async decryptString (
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

  async openDecryptedLink (encryptedUrl: string) {
    console.log('DocLink', encryptedUrl)
    let secretKey = this.api.secretKey
    const decryptedUrl = await this.decryptString(secretKey, encryptedUrl)
    console.log('Decrypted Link', decryptedUrl)
    if (!decryptedUrl.startsWith('Error')) {
      // Open the decrypted URL in a new tab
      window.open(decryptedUrl, '_blank')
    } else {
      console.error('Failed to decrypt URL:', decryptedUrl)
    }
  }

  getAgents (e: any) {
    console.log('getAgents', e)

    let postData = {
      RM_Id: e.value
    }
    this.filterAr['agents'] = []
    this.api.HttpPost('v1/bpm/getAgent', postData).then(
      (result: any) => {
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
        //console.log(err.message);
        // this.api.HideLoading();
        // this.api.toast('error',err.error.errors[0].displayMessage);
      }
    )
  }
}
