import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'

import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'
import { SrDetailsComponent } from '../../common-models/sr-details/sr-details.component'
import { Router } from '@angular/router'
import moment from 'moment'
import * as CryptoJS from 'crypto-js'
class ColumnsObj {
  SrNo!: string
  id!: string
  product!: string
  policy_type!: string
  customer_name!: string
  customer_mobile_no!: string
  customer_email!: string
  insurer_name!: string
  reg_no!: string
  policy_no!: string
  issuance_date!: any
  policy_doc!: string
}

class DataTablesResponse {
  data!: any
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
  where!: any
}

@Component({
  selector: 'app-my-polices',
  templateUrl: './my-polices.component.html',
  styleUrls: ['./my-polices.component.css']
})
export class MyPolicesComponent {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective

  dtOptions: DataTables.Settings = {}
  dataAr!: ColumnsObj[]

  Is_Export: any
  whereStr: any
  IsOpen: any = 0
  insurerData: any

  searchForm: FormGroup
  isSubmitted = false

  searchTxt: string = ''
  filterAr: any = []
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

  get formControls () {
    return this.searchForm.controls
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

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'product') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'policy_type') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 15)
      this.searchTxt = inputElement.value
    } else if (name == 'ins_id') {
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
          this.insurerData = this.filterAr['insurer'].map((x: any) => {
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
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  getPolicyType (e: any) {
    const formData = new FormData()
    // formData.append('lob',this.searchForm.get('lob')?.value);
    formData.append('product', e)

    this.api.IsLoading()
    this.api
      .HttpPost('v1/business-login/OnlineBookedPolicies/policy_type', formData)
      .then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            this.filterAr['policy_type'] = result['data']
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

  search () {
    this.isSubmitted = true
    this.globalFormValues = {
      startDate: this.searchForm.value.start_date
        ? moment(this.searchForm.value.start_date).format('YYYY-MM-DD')
        : '',
      endDate: this.searchForm.value.end_date
        ? moment(this.searchForm.value.end_date).format('YYYY-MM-DD')
        : '',
      lob: this.searchForm.value.lob,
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
    ;(this.globalFormValues = {
      startDate: '',
      endDate: '',
      lob: '',
      product: '',
      policy_type: '',
      ins_id: ''
    }),
      (this.dataAr = []),
      (this.Is_Export = 0)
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
      search: '',
      getCount: 1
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
        const search = dataTablesParameters.search.value
        const requestData = {
          ...postData,
          ...this.globalFormValues,
          pageNo,
          pageSize,
          search
        }
        this.api
          .HttpPost('/v1/bpm/getBookedCase', requestData)
          .then((resp: any) => {
            this.dataAr = resp.data.motorPolicyCases.map(
              (entry: any, index: any) => ({
                ...entry,
                SrNo: index + 1 + (pageNo - 1) * pageSize,
                issuance_date: moment(entry.issuance_date).format('LLL'), // Format created_at
                updated_at: moment(entry.updated_at).format('LLL')
              })
            )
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
        id: id
      }
    })
    dialogConfig.afterClosed().subscribe((result: any) => {
      //this.Reload();
    })
  }

  openPolicyDoc (policyDocUrl: string): void {
    window.open(policyDocUrl, '_blank')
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
}
