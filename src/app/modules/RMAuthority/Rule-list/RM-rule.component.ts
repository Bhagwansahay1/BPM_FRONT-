import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog } from '@angular/material/dialog'

// import { RightsComponent } from '../../'
import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'
import { Router } from '@angular/router'
import moment from 'moment'
import * as CryptoJS from 'crypto-js'
import { SrDetailsComponent } from '../../common-models/sr-details/sr-details.component'
import { from } from 'rxjs'
import { RMAuthorityComponent } from '../Add-RM-rule/RMAuth-rule.component'
import { StatusActionsComponent } from '../status-action/status-actions.component'
class ColumnsObj {
  SrNo!: string
  id!: string
  lead_id!: string
  status!: any
  sr!: any
  customer_name!: string
  customer_mobile_number!: string
  payment_link!: any
  opsId!: string
  ops_name!: string
  policy_doc!: string
  fuelType!:any
  insurance_Company!:any
  dealerName!:any
  createdAt!: string
  updatedAt!: string
  payment_mode!:any
  brokerName!:any
  ruleName!:any
  product!: any
  companyNames!: any
  dealerNames!: any
  paymentMode!: any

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
  selector: 'rm-rule-list',
  templateUrl: './RM-rule.component.html',
  styleUrls: ['./RM-rule.component.css']
})
export class RMAuthorityList implements OnInit {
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
  urlPath: string = ''
  isQCManager!: any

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
    this.urlPath = this.router.url
    this.getFilter()
    console.log(this.urlPath, 'this.urlPath')
  }

  isEmpty(obj: any): boolean {
    return obj && Object.keys(obj).length === 0;
  }

  getFilter () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.filterAr['status'] = result['data']
          console.log(this.filterAr['status'],"filter status")
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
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

  getfillterDataGetVertical () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getVertical', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          console.log(result['data']);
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

  getfillterDataStatus () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getFilters', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          console.log(result['data']);
          this.filterAr['status'] = result['data']
          console.log(this.filterAr['status'],"filter")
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
  } = {
    startDate: '',
    endDate: ''
  }

  get formControls () {
    return this.searchForm.controls
}

  IsFilterOpen () {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0;
    this.getfillterDataGetVertical();
    this.getfillterDataStatus();
  }

  // Edit (id: any, type: any) {
  //   if (type == '3') {
  //     this.api.toast('error', "You can't take any action on this Admin Id.")
  //   } else {
  //     this.openAddDialog(id, 'add')
  //   }
  // }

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

  Actions (ruleData: any) {
    const dialogConfig = this.dialog.open(StatusActionsComponent, {
      width: '30%',
      height: '40%',
      disableClose: true,
      data: {
        ...ruleData
      }
    })

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload()
    })
  }

  Edit (row: any) {
    const encodedRmRule = encodeURIComponent(JSON.stringify({
      rmRuleId: row.id,
      insuranceCompany: row.companyNames,
      dealerNames: row.dealerNames,
      paymentMode: row.paymentMode,
      fuelType: row.fuelType,
      vehicleType: row.product,
      brokerCode: row.rule.brokerCode,
    }));
    
      this.router.navigate(['/rm-auth/add-rule'], {
        queryParams: { baRuleId: row.baRuleId, rmRuleData: encodedRmRule }
      });
  }

  Details (id: any) {
    this.openAddDialog(id, 'details')
  }


  openAddDialog (_id: any, _type: any) {
    console.log(_id, 'id', _type, 'type')
    if (_type == 'details') {
      const dialogConfig = this.dialog.open(SrDetailsComponent, {
        width: '65%',
        height: '90%',
        disableClose: true,
        data: {
          id: _id.sr.id,
          emp_Status: 0,
          type: _type
        }
      })
      dialogConfig.afterClosed().subscribe((result: any) => {
        //this.Reload();
      })
    }
  }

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
      // status: this.searchForm.value.status,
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
        endDate: ''
        // status: ''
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
      search: '',
      // status:
      //   currentUrl == '/epc/leads'
      //     ? this.searchForm.value.status || ''
      //     : currentUrl == '/epc/pending-document'
      //     ? ['Pending Doc']
      //     : currentUrl == '/epc/pending-payment'
      //     ? ['Pending Payment', 'Payment Done']
      //     : currentUrl == '/epc/my-policies'
      //     ? ['Policy Issued']
      //     : ''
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
        const search = dataTablesParameters.search.value.replace(/[^a-zA-Z0-9 ]/g, '');
        const requestData = {
          ...postData,
          ...this.globalFormValues,
          pageNo,
          pageSize,
          search
        }
        this.api.HttpPost(
          '/v1/bpm/rm-auth/rule/getRules',
          requestData
        ).then((resp: DataTablesResponse) => {
          if (resp && resp.data && resp.data.data) {
            console.log(resp['data']['data'], 'resp.data.leads');
            const fuelTypeMap: { [key: string]: string } = {
              'd': 'Diesel',
              'p': 'Petrol',
              'e': 'Electric',
              'c': 'CNG',
              'l': 'LPG',
              'h': 'Hybrid',
              'o': 'Other'
            };
            this.isQCManager=resp['data']['isQCManager']
            this.dataAr = resp['data']['data'].map((entry: any, index: number) => {
              const cpNames: string[] = entry?.cpNames
              const productKeys: string[] = entry?.rule?.data ? Object.keys(entry.rule.data) : [];
              const firstFuelKey: string = productKeys.length > 0 
                ? Object.keys(entry.rule.data[productKeys[0]])[0].toLowerCase() 
                : "";
            
              let companyNames: Set<string> = new Set();
              let dealerNames: Set<string> = new Set();
              let paymentModes: Set<string> = new Set();
              let fuelKeysSet: Set<string> = new Set();
           
              if (productKeys.length > 0) {
                productKeys.forEach((productKey: string) => {
                  const fuelKeys: string[] = Object.keys(entry.rule.data[productKey]);
                  console.log(fuelKeys,'fuelKeys++')
            
                  fuelKeys.forEach((fuelKey: string) => {
                    if (entry.rule.data[productKey][fuelKey]) {
                      const companies: string[] = Object.keys(entry.rule.data[productKey][fuelKey]);
                      fuelKeysSet.add(fuelTypeMap[fuelKey]);
            
                      companies.forEach((company: string) => {
                        companyNames.add(company);
            
                        const paymentDetails: { [key: string]: string[] } = entry.rule.data[productKey][fuelKey][company];
            
                        if (paymentDetails) {
                          const availablePaymentModes: string[] = Object.keys(paymentDetails);
                          
                          availablePaymentModes.forEach((mode: string) => {
                            paymentModes.add(mode);
            
                            if (Array.isArray(cpNames)) {
                              cpNames.forEach((dealer: string) => {
                                dealerNames.add(dealer);
                              });
                            }
                          });
                        }
                      });
                    }
                  });
                });
              }
            
              return {
                ...entry,
                ruleName: entry.name,
                brokerName: entry.name.replace(/^RM_/, ""),
                product: productKeys.join(", "),
                fuelType: Array.from(fuelKeysSet).join(", ") || "Unknown",
                companyNames: Array.from(companyNames).join(", "),
                dealerNames: Array.from(dealerNames).join(", "),
                paymentMode: Array.from(paymentModes).join(", "),
                SrNo: index + 1 + (pageNo - 1) * pageSize, 
                createdAt: moment(entry.createdAt).format('LLL'),
                updatedAt: moment(entry.updatedAt).format('LLL')
              };
            });
            
            
            that.whereStr = resp.where
            if (that.dataAr.length > 0) {
              that.Is_Export = 1
            } else {
              that.Is_Export = 0
            }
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
              const sanitizedSearchTerm = searchTerm.replace(/[^a-zA-Z0-9 ]/g, '');
              $(this).val(sanitizedSearchTerm);
              dtInstance.search(sanitizedSearchTerm).draw();
            });
        });
      }
    }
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
