import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { ApiService } from 'src/app/utl/api.service'
import { FormGroup, FormBuilder } from '@angular/forms'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'
import { Router } from '@angular/router'
import moment from 'moment'

class ColumnsObj {
  SrNo!: string
  id!: string
  bulk_id!: string
  upload_username!: string
  validation_msg!: string
  upload_status!: string
  pos_code!: string
  rm_code!: string
  rm_name!: string
  agent_name!: string
  status!: any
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
  selector: 'app-offline-bulk-sr',
  templateUrl: './offline-bulk-sr.component.html',
  styleUrls: ['./offline-bulk-sr.component.css']
})
export class OfflineBulkSrComponent {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective

  dtOptions: DataTables.Settings = {}
  dataAr!: ColumnsObj[]

  Is_Export: any
  whereStr: any

  DownloadFormatUrl: any = ''
  bulk_id: any = ''

  selectedFiles!: File

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router: Router
  ) {
    this.DownloadFormatUrl =
      this.api.apiUrl + '/v1/tools/Bulk_SR/donwload_sample_format'
  }

  ngOnInit () {
    this.Get()
  }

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

  UploadExcel (event: any) {
    this.selectedFiles = event.target.files[0]

    if (event.target.files && event.target.files[0]) {
      console.log(this.selectedFiles, 'this.selectedFiles')
      // console.log(this.selectedFiles.name);
      var str = this.selectedFiles.name
      var ar = str.split('.')
      //console.log(ar);
      var ext
      for (var i = 0; i < ar.length; i++) ext = ar[i].toLowerCase()
      //console.log(ext);

      if (ext == 'xlsx') {
        console.log('Extenstion is vaild !')
        var file_size = event.target.files[0]['size']
        const Total_Size = Math.round(file_size / 1024)

        console.log(Total_Size + ' kb')

        if (Total_Size >= 1024 * 2) {
          // allow only 2 mb
          this.api.toast('warning', 'File size is greater than 2 mb')
        } else {
          const currentUrl = this.router.url
          const formData = new FormData()
          formData.append('file', this.selectedFiles)
          formData.append('current_uri', currentUrl)
          formData.append('user_id', this.api.GetUserData('User_Id'))
          formData.append('type', this.api.GetUserData('Type'))
          this.api.IsLoading()
          this.api.HttpPostFormData('v1/bpm/uploadSrData', formData).then(
            (result: any) => {
              this.api.HideLoading()

              if (result['status'] == 'success') {
                this.bulk_id = result['bulk_id']
                this.updateAgentMapping()
                this.Reload()
              } else {
                //alert(result['message']);
                this.api.toast('warning', result['message'])
              }
            },
            err => {
              this.api.HideLoading()
              //console.log(err.message);
              //this.api.toast('warning',err.message);
            }
          )
        }
      } else {
        console.log('Extenstion is not vaild !')

        this.api.toast('warning', 'Please choose vaild file ! Example :- xlsx')
      }
    }
  }

  updateAgentMapping () {
    //this.api.IsLoading();
    this.api
      .HttpGet('v1/tools/Bulk_SR/updateAgentMapping?bulk_id=' + this.bulk_id)
      .then(
        (result: any) => {
          //this.api.HideLoading();

          if (result['status'] == true) {
            this.updateAgentMapping()
          } else {
            //alert(result['message']);
            //this.api.toast('warning',result['message']);
            this.updateInsurerMapping()
          }
        },
        err => {
          // Error log
          //console.log(err.message);
          //this.api.HideLoading();
          //alert(err.message);
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
  }

  updateInsurerMapping () {
    //this.api.IsLoading();
    this.api
      .HttpGet(
        'v1/tools/Bulk_SR/updateInsurerMapping?type=insurer&bulk_id=' +
          this.bulk_id
      )
      .then(
        (result: any) => {
          //this.api.HideLoading();

          if (result['status'] == true) {
            this.updateInsurerMapping()
          } else {
            //alert(result['message']);
            //this.api.toast('warning',result['message']);

            this.updatePreviousInsurerMapping()
          }
        },
        err => {
          // Error log
          //console.log(err.message);
          //this.api.HideLoading();
          //alert(err.message);
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
  }

  updatePreviousInsurerMapping () {
    //this.api.IsLoading();
    this.api
      .HttpGet(
        'v1/tools/Bulk_SR/updateInsurerMapping?type=previous-insurer&bulk_id=' +
          this.bulk_id
      )
      .then(
        (result: any) => {
          //this.api.HideLoading();

          if (result['status'] == true) {
            this.updatePreviousInsurerMapping()
          } else {
            //alert(result['message']);
            //this.api.toast('warning',result['message']);

            this.updateRTOMapping()
          }
        },
        err => {
          // Error log
          //console.log(err.message);
          //this.api.HideLoading();
          //alert(err.message);
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
  }

  updateRTOMapping () {
    //this.api.IsLoading();
    this.api
      .HttpGet('v1/tools/Bulk_SR/updateRTOMapping?bulk_id=' + this.bulk_id)
      .then(
        (result: any) => {
          //this.api.HideLoading();

          if (result['status'] == true) {
            //this.api.toast('success',result['message']);

            this.updateRTOMapping()
          } else {
            //alert(result['message']);
            //this.api.toast('warning',result['message']);
            this.checkValidations()
          }
        },
        err => {
          // Error log
          //console.log(err.message);
          //this.api.HideLoading();
          //alert(err.message);
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
  }

  checkValidations () {
    //this.api.IsLoading();
    this.api
      .HttpGet('v1/tools/Bulk_SR/checkValidations?bulk_id=' + this.bulk_id)
      .then(
        (result: any) => {
          //this.api.HideLoading();

          if (result['status'] == true) {
            //this.api.toast('success',result['message']);

            this.checkValidations()
          } else {
            //alert(result['message']);
            //this.api.toast('warning',result['message']);
            this.finalUpload()
            this.Reload()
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

  finalUpload () {
    //this.api.IsLoading();
    this.api
      .HttpGet('v1/tools/Bulk_SR/finalUpload?bulk_id=' + this.bulk_id)
      .then(
        (result: any) => {
          //this.api.HideLoading();

          if (result['status'] == true) {
            //this.api.toast('success',result['message']);

            this.finalUpload()
          } else {
            //alert(result['message']);
            this.api.toast('success', result['message'])
            this.Reload()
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

  ClearSearch () {
    //this.searchForm.reset();
    this.Is_Export = 0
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
      //  dom: 'ilpftripl',
      // searching: false,

      //dom: 'lrt',
      // paging: true,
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
          '/v1/bpm/getBulkSrData',
          requestData
        ).then((resp: DataTablesResponse) => {
          if (resp && resp.data && resp.data.srData) {
            this.dataAr = resp.data.srData.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 + (pageNo - 1) * pageSize,
              created_at: moment(entry.created_at).format('LLL'), // Format created_at
              updated_at: moment(entry.updated_at).format('LLL')
            }))
            this.whereStr = resp.where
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

  ExcelExport () {}
}
