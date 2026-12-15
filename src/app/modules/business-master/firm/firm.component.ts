import { Component, OnInit, ViewChild } from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'


import { Router, ActivatedRoute } from '@angular/router'
import moment from 'moment'
import * as CryptoJS from 'crypto-js'
import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { DataTableDirective } from 'angular-datatables'
import { from } from 'rxjs'
import { StatusModelComponenet } from '../../common-models/status-model/statusModel.component'
// import { EndorsementDetailComponent } from '../Endorsement-details/endorsement-details.component'

class ColumnsObj {
  SrNo!: string
  id!: string
  name!: string
  lead_id!: string
  brokerName!: any
  sr!: any
  policy_number!: string
  account_number!:any
  customer_mobile_number!: string
  payment_link!: any
  opsId!: string
  gstin_number!:any
  policy_doc!: string
  fuelType!:any
  insurance_Company!:any
  createdAt!: string
  status!:String;
  emp_name!:String;
  rm_cp_name!:String;
  pan_number!:any
  product!:String;
  endorsement_type!:String;
  client_name!:String;
  created_by_name!:String;
  lastModifiedByName!:String;
  updatedAt!: string
  insuranceCompany!: string
  firm_name!: string
  account_holder_name!:any
  tds_percentage!:any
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
  selector: 'firm-Report',
  templateUrl: './firm.component.html',
  styleUrls: ['./firm.component.css']
})

export class FirmComponent implements OnInit {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective

  dtOptions: DataTables.Settings = {}
  dataAr!: ColumnsObj[]

  isDrawerOpen: boolean = false;
  selectedRuleData: any = null;

  isDetailDrawerOpen: boolean = false;
  detailsData: any = null;
  tableHedars: any = [];
  detailsHeading: String = "Firm Details";
  detailDocumentData: any = null;


  Is_Export: any
  isQCManager: any
  whereStr: any
  IsOpen: any = 0
  isEdit: boolean = false;

  searchForm: FormGroup
  isSubmitted = false

  searchTxt: string = ''
  filterAr: any = []
  maxDate: Date
  urlPath: any
  showFiller = false;
  user_type:any
  url_type:any
  form_type: any = ''

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router: Router,
  
  ) {
    this.maxDate = new Date()
    this.searchForm = this.formBuilder.group({
      status: [''],
      start_date: [''],
      end_date: ['']
    })
  }

  async ngOnInit () {
    this.user_type=this.api.GetUserData('Type')
    // if(this.user_type == 1 || this.user_type == 3){
    //   this.url_type = "/employee"
    // }else{
    //   this.url_type = "/cp"
    // }
   
    let a = this.router.url
    let b = a.split('/')
    this.urlPath = b[2]
    // this.getFilter()
    await this.Get(0);
  }


  
  isEmpty(obj: any): boolean {
    return obj && Object.keys(obj).length === 0;
  }

  // getFilter () {
  //   this.api.IsLoading()
  //   this.api.HttpPost('v1/bpm/getFilters', {}).then(
  //     (result: any) => {
  //       this.api.HideLoading()
  //       if (result['status'] == 'success') {
  //         this.filterAr['status'] = result['data']
  //         console.log(this.filterAr['status'],"filter status")
  //       } else {
  //         this.api.toast('warning', result['message'])
  //       }
  //     },
  //     err => {
  //       this.api.HideLoading()
  //     }
  //   )
  // }

  onDateInput (event: any, field: string) {
    const inputElement = event.target as HTMLInputElement
    console.log(inputElement.value, 'inputElement.value')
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

  
    Actions (_row: any) {
      const dialogConfig = this.dialog.open(StatusModelComponenet, {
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

  formatFieldName(key: string): string {
    return key
      .replace(/_/g, ' ')                   // replace underscores with spaces
      .replace(/\w\S*/g, (word) =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      ); // capitalize each word
  }

  async viewDetails (row: any) {
    console.log(row,'')
    const data:any = await this.GetDetails(row.firm_name);
    const firmDetailsData = data['firm'][0];

    const docFields = ['cancle_cheque', 'gstin_doc', 'pan_doc', 'passbook_image'];

    this.detailsData = Object.entries(firmDetailsData)
    .filter(([key]) => !docFields.includes(key))
    .map(([key, value]) => ({
      "Field Name": this.formatFieldName(key),
      "Field Value": value ?? '-'
    }));

    this.detailDocumentData = docFields.map((key) => ({
      key: this.formatFieldName(key),
      value: firmDetailsData[key] ?? 'null'
    }));

    this.tableHedars = ["Field Name", "Field Value"];
    console.log(this.detailsData,"firmDetailsData",this.detailDocumentData)
    this.isDetailDrawerOpen = true;
  }

  AssignMe(row: any) {
    console.log(row,'')
    const postData ={
      id : row.id,
      user_id: this.api.GetUserData('User_Id'),
    }
    const { id } = row;
    console.log 
    const userConfirmed = confirm('Are you sure you want to assign this lead to yourself?');
    if (!userConfirmed) {
      return;
    }
    if(userConfirmed == true){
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
    console.log('Editing row:');
    // this.selectedRuleData = JSON.parse(JSON.stringify(row));
    this.isEdit = false;
    this.selectedRuleData = null;
    this.form_type = 'add'
    this.isDrawerOpen = true;
  }


  Edit(row: any) {
    console.log('Editing row:', row);
    this.selectedRuleData = JSON.parse(JSON.stringify(row));
    this.isEdit = true;
    this.form_type = 'edit'
    this.isDrawerOpen = true;
  }

  handleDrawerClose(result: any) {
    this.isDrawerOpen = false;
    this.selectedRuleData = null;
    this.isEdit = false;
    this.form_type = 'add';
    
    if (result && result.success) {
      this.Reload(); // Reload your data
    }
  }

  handleDetailDrawerClose(result: any) {
    this.isDetailDrawerOpen = false;
    this.detailsData = null;
    this.tableHedars = [];
    if (result && result.success) {
      this.Reload();
    }
  }

  // Edit(row: any) {
  //   const encodedRule = encodeURIComponent(JSON.stringify(row));
  //   console.log(row,'row')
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
  //   // console.log(row, 'row#############')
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
//     console.log(_id, 'id', _type, 'type')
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

  GetDetails(id: any): Promise<void> {
    return new Promise((resolve, reject) => {
      this.api.HttpPost('/v1/bpm/getFirm', { firm_name: id }).then(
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

  Get(id:any): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log(this.dataAr, "gvaSZjhdgcjhgascdjhasgvdhsavdhcvahvdjhv",id);
      console.log('Path*****', this.urlPath);
  
      const that = this;
      const currentUrl = this.router.url;
          const token = this.api.GetUserData('Token')
          const headers = new HttpHeaders({
            Authorization: `Bearer ${token}`, // Token
            'Content-Type': 'application/json' // JSON
          })
  
      let postData:any = {
        user_id: this.api.GetUserData('User_Id'),
        user_type: this.api.GetUserData('Type'),
        current_uri: currentUrl,
        pageNo: 1,
        pageSize: 10,
        search: '',
        status:
          this.urlPath == 'report'
            ? ['Lead Requested']
            : this.urlPath == 'my-leads'
            ? ['Lead Assigned', 'Pending Doc', 'Raised To Insurer', 'Lead Rejected']
            : this.urlPath == 'pending-doc'
            ? ['Pending Doc']
            : this.urlPath == 'raised-to-insurer'
            ? ['Raised To Insurer']
            : this.urlPath == 'rejected'
            ? ['Lead Rejected']
            : this.urlPath == 'endorsed'
            ? ['Policy Endorsed']
            : this.urlPath == 'pending-payment'
            ? ['Payment Link Shared', 'Payment Done']
            : ''
      };

      if(id){
        postData = {
          ...postData,
          id: id
        }
      }

      console.log(postData, 'postData');
  
      const sanitizeValues = (obj: any) => {
        const sanitizedObj: any = {};
        for (const key in obj) {
          if (obj.hasOwnProperty(key) && typeof obj[key] === 'string') {
            sanitizedObj[key] = obj[key].replace(/[^a-zA-Z0-9 ]/g, '');
          } else {
            sanitizedObj[key] = obj[key];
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
          const pageNo = dataTablesParameters.start / dataTablesParameters.length + 1;
          const pageSize = dataTablesParameters.length;
          const search = dataTablesParameters.search.value.replace(/[^a-zA-Z0-9 ]/g, '');

          const requestData = {
            ...postData,
            ...this.globalFormValues,
            pageNo,
            pageSize,
            search
          };
          console.log(requestData, "requestData");

          this.api.HttpPost('v1/bpm/getFirm', requestData)
            .then((resp: DataTablesResponse) => {
              this.dataAr = resp.data.firm.map((entry: any, index: number) => ({
                ...entry,
                SrNo: index + 1 + (pageNo - 1) * pageSize,
                createdAt: moment(entry.createdAt).format('LLL'),
                updatedAt: moment(entry.updatedAt).format('LLL')
              }));
              callback({
                recordsTotal: resp.data.count,
                recordsFiltered: resp.data.count,
                data: []
              });
              resolve();
            })
            .catch((err) => {
              console.error('Error fetching firm data', err);
              this.dataAr = [];
              callback({
                recordsTotal: 0,
                recordsFiltered: 0,
                data: []
              });
              reject(err);
            });
        },
        columnDefs: [
          {
            targets: [0],
            orderable: false
          }
        ],
        initComplete: function () {
          that.datatableElement.dtInstance.then((dtInstance: any) => {
            const table = dtInstance.table();
            $(table.container())
              .find('input[type="search"]')
              .on('input', function () {
                const searchTerm = $(this).val() as string;
                const sanitizedSearchTerm = searchTerm.replace(/[^a-zA-Z0-9_ ]/g, '');
                $(this).val(sanitizedSearchTerm);
                dtInstance.search(sanitizedSearchTerm).draw();
              });
          });
        }
      };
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