import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { Router } from '@angular/router'
import moment from 'moment'
import * as CryptoJS from 'crypto-js'
import { MatDialog } from '@angular/material/dialog'
import { OfflineActionComponent } from '../offline-action/offline-action.component'
class ColumnsObj {
  SrNo!: string
  id!: string
  quote_id!: string
  actionUser!: string
  quoteCreater!: string
  file_type!: any
  product!: string
  reg_no!: string
  customer_name!: string
  customer_mobile_no!: string
  status!: any
  created_at!: any
  updated_at!: any
}

class DataTablesResponse {
  data!: any
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
}
@Component({
  selector: 'app-view-requests',
  templateUrl: './view-requests.component.html',
  styleUrls: ['./view-requests.component.css']
})
export class ViewRequestsComponent {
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
  maxDate: Date

  mainQuoteDetails: any

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router: Router
  ) {
    this.maxDate = new Date()
    this.searchForm = this.formBuilder.group({
      lob: [''],
      product: [''],
      policy_type: [''],
      ins_id: [''],
      start_date: [''],
      end_date: ['']
    })
  }

  ngOnInit () {
    this.filters()
    this.Get()
  }

  get formControls () {
    return this.searchForm.controls
  }
  globalFormValues: {
    startDate: string
    endDate: string
    lob: string
    product: string
    policy_type: string
    ins_id: string
  } = {
    startDate: '',
    endDate: '',
    lob: '',
    product: '',
    policy_type: '',
    ins_id: ''
  }

  IsFilterOpen () {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0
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
          this.filterAr['insurer'] = result['data']['insurer'].map((x: any) => {
            return {
              name: x['insurerName'],
              ...x
            }
          })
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
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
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
      lob: this.searchForm.value.status,
      product: this.searchForm.value.product,
      policy_type: this.searchForm.value.policy_type,
      ins_id: this.searchForm.value.ins_id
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
      lob: '',
      product: '',
      policy_type: '',
      ins_id: ''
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

  Status (_id: any, _emp_Status: any, type: any) {
    if (type == '3') {
      this.api.toast('error', "You can't take any action on this Admin Id.")
    } else {
      const dialogConfig = this.dialog.open(OfflineActionComponent, {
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
        const requestData = {
          ...postData,
          ...this.globalFormValues,
          pageNo,
          pageSize,
          search
        }
        this.api
          .HttpPost('v1/bpm/getOfflineQuote', requestData)
          .then((resp: DataTablesResponse) => {
            if (resp && resp.data && resp.data.offlineQuote) {
              that.dataAr = resp.data.offlineQuote.map(
                (entry: any, index: any) => ({
                  ...entry,
                  SrNo: index + 1 + (pageNo - 1) * pageSize,
                  created_at: moment(entry.created_at).format('LLL'),
                  updated_at: moment(entry.updated_at).format('LLL')
                })
              )
              this.mainQuoteDetails = resp?.data?.offlineQuote
                ?.map((quote: any) =>
                  quote.preferredInsurer.find(
                    (ins: any) => ins.is_accepted == 1
                  )
                )
                ?.find((ins: any) => ins)
              console.log('this.mainQuoteDetails:- ', this.mainQuoteDetails)
              that.Is_Export = that.dataAr.length > 0 ? 1 : 0
              callback({
                recordsTotal: resp.data.count || 0,
                recordsFiltered: resp.data.count || 0,
                data: []
              })
            } else {
              that.dataAr = []
              that.Is_Export = 0
              callback({
                recordsTotal: 0,
                recordsFiltered: 0,
                data: []
              })
            }
          })
          .catch(() => {
            that.dataAr = []
            that.Is_Export = 0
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
    if (!decryptedUrl.startsWith('Error')) {
      // Open the decrypted URL in a new tab
      window.open(decryptedUrl, '_blank')
    } else {
      console.error('Failed to decrypt URL:', decryptedUrl)
    }
  }
}
