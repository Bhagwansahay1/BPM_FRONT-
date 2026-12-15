import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'
import { ExcelExportComponent } from '../../common-models/excel-export/excel-export.component'

class ColumnsObj {
  SrNo!: string
  id!: string
  sr_no!: any
  status!: any
  remark!: string
  rm_name!: string
  agent_name!: string
  customer_name!: string
  lob!: string
  product!: string
  reg_no!: string
  policy_no!: string
  created_at!: any
  updated_at!: any
}

class DataTablesResponse {
  data!: any[]
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
  where!: any
}

@Component({
  selector: 'app-business',
  templateUrl: './business.component.html',
  styleUrls: ['./business.component.css']
})
export class BusinessComponent {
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

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog
  ) {
    this.searchForm = this.formBuilder.group({
      lob: [''],
      product: [''],
      policy_type: [''],
      ins_id: [''],
      start_date: ['', [Validators.required]],
      end_date: ['', [Validators.required]]
    })
  }

  ngOnInit () {
    this.filters()
    this.Get()
  }

  get formControls () {
    return this.searchForm.controls
  }

  IsFilterOpen () {
    this.IsOpen = this.IsOpen == 0 ? 1 : 0
  }

  filters () {
    this.api.IsLoading()
    this.api.HttpGet('v1/business-login/SR/filter?id=0').then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.filterAr = result['data']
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
    this.api.HttpPost('v1/business-login/SR/policy_type', formData).then(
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
    this.Is_Export = 0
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
    const that = this

        const token = this.api.GetUserData('Token')
    const refreshToken = this.api.GetUserData('RefreshToken')
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`, // Token
      'Content-Type': 'application/json', // JSON
      refreshToken: refreshToken
    })

    this.dtOptions = {
      pageLength: 10,
      serverSide: true,
      processing: true,
      //  dom: 'ilpftripl',
      // searching: false,

      //dom: 'lrt',
      // paging: true,
      ajax: (dataTablesParameters: any, callback) => {
        // Use ApiService.HttpPost for consistent token/refreshToken management
        that.api.HttpPost('/v1/business-login/SR/GridData?type=business-report&User_Id=' + that.api.GetUserData('User_Id'), dataTablesParameters)
          .then((resp: DataTablesResponse) => {
            that.dataAr = resp.data
            that.whereStr = resp.where
            if (that.dataAr.length > 0) {
              that.Is_Export = 1
            } else {
              that.Is_Export = 0
            }
            callback({
              recordsTotal: resp.recordsTotal,
              recordsFiltered: resp.recordsFiltered,
              data: []
            })
          })
          .catch((error) => {
            // Handle API error gracefully
            that.dataAr = []
            that.Is_Export = 0
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
              data: []
            })
            // Optionally log or show error
            // that.api.toast('error', 'Failed to load business data.')
          })
      },

      columnDefs: [
        {
          targets: [0], // column index (start from 0)
          orderable: false // set orderable false for selected columns
        }
      ]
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
}
