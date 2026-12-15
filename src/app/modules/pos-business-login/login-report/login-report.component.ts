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
import * as CryptoJS from 'crypto-js'
class ColumnsObj {
  SrNo!: string
  id!: string
  sr_no!: any
  status!: any
  remark!: string
  rmName!: string
  agentName!: string
  customer_name!: string
  full_sr_no!: any
  lob!: string
  product!: string
  reg_no!: string
  policy_no!: string
  add_stamp!: any
  update_stamp!: any
  insurerName!: string
}

class DataTablesResponse {
  data!: any
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
  where!: any
}

@Component({
  selector: 'app-login-report',
  templateUrl: './login-report.component.html',
  styleUrls: ['./login-report.component.css']
})
export class LoginReportComponent {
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

  activeLob: any = ''
  apiURL: any = ''

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public router: Router,
    public dialog: MatDialog
  ) {
    if (this.router.url == '/posp-business-login/report/Motor') {
      this.activeLob = 'Motor'
    } else if (this.router.url == '/posp-business-login/report/SME') {
      this.activeLob = 'SME'
    } else if (this.router.url == '/posp-business-login/report/Health') {
      this.activeLob = 'Health'
    } else {
      alert('Unkown URI Segment')
    }

    this.maxDate = new Date()
    this.searchForm = this.formBuilder.group({
      lob: [this.activeLob],
      product: [''],
      policy_type: [''],
      ins_id: [''],
      insurerId: [''],
      start_date: [''],
      end_date: ['']
    })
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

  ngOnInit () {
    this.filters()
    this.Get()
  }

  globalFormValues: { startDate: string; endDate: string, product: any, policy_type: any, ins_id: any, insurerId: any } = {
    startDate: '',
    endDate: '',
    product: '',
    policy_type: '',
    ins_id: '',
    insurerId: ''
  }

  get formControls () {
    return this.searchForm.controls
  }

  IsFilterOpen () {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0
  }

  filters () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.filterAr = result['data']
          this.filterAr['insurer'] = this.filterAr['insurer'].map((item: any) => ({
            ...item,
            name: item.insurerName
          }));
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

  getPolicyType (e: any) {
    const formData = new FormData()
    formData.append('lob', this.searchForm.get('lob')?.value)
    formData.append('product', e)

    this.api.IsLoading()
    this.api
      .HttpPost('v1/business-login/SR/policy_type_in_add_mmv', formData)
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
          product: this.searchForm.value.product,
          policy_type: this.searchForm.value.policy_type,
          ins_id: this.searchForm.value.ins_id,
          insurerId: this.searchForm.value.ins_id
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
      product: '',
      policy_type: '',
      ins_id: '',
      insurerId: ''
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
  }

  Get () {
    if(this.activeLob == 'Health'){
      this.apiURL = 'getChildHealthBusinessLogin'
    } else{
      this.apiURL = 'getChildBusinessLogin'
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
        this.api.HttpPost(
          `v1/bpm/${this.apiURL}`,
          requestData
        ).then((resp: DataTablesResponse) => {
          if (resp && resp.data && resp.data.srData) {
            that.dataAr = resp.data.srData.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 + (pageNo - 1) * pageSize,
              add_stamp: moment(entry.add_stamp).format('LLL'),
              update_stamp: moment(entry.update_stamp).format('LLL')
            }))
            that.Is_Export = that.dataAr.length > 0 ? 1 : 0
            callback({
              recordsTotal: resp.data.count || 0,
              recordsFiltered: resp.data.count || 0,
              data: []
            })
          } else {
            that.dataAr = [];
            that.Is_Export = 0;
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
              data: []
            })
          }
        }).catch(() => {
          that.dataAr = [];
          that.Is_Export = 0;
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
              const sanitizedSearchTerm = searchTerm
              $(this).val(sanitizedSearchTerm);
              dtInstance.search(sanitizedSearchTerm).draw();
            });
        });
      }
    }
  }

  getPolicyPdf(row: any){
    const policyPdf = row.srDocument.find((doc: any) => doc.doc_name === "Policy_PDF" && doc.doc_type === "pdf");
    this.openDecryptedLink(policyPdf.doc_link)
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

  ExcelExport () {
    const dialogConfig = this.dialog.open(ExcelExportComponent, {
      width: '70%',
      height: '70%',
      disableClose: true,
      data: {
        whereConditions: this.whereStr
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
}
