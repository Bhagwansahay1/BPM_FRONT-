import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog } from '@angular/material/dialog'
import { AddQuestionComponent } from '../add-question/add-question.component'

class ColumnsObj {
  SrNo!: string
  id!: string
  title!: string
  option_1!: string
  option_2!: string
  option_3!: string
  option_4!: string
  answer!: any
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
  selector: 'app-questions-report',
  templateUrl: './questions-report.component.html',
  styleUrls: ['./questions-report.component.css']
})
export class QuestionsReportComponent {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective

  dtOptions: DataTables.Settings = {}
  dataAr!: ColumnsObj[]

  Is_Export: any
  whereStr: any

  constructor (
    public api: ApiService,
    private http: HttpClient,
    public dialog: MatDialog
  ) {}

  ngOnInit () {
    this.Get()
  }

  add (_id: any) {
    const dialogConfig = this.dialog.open(AddQuestionComponent, {
      width: '60%',
      height: '95%',
      disableClose: true,
      data: {
        id: _id
      }
    })
    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload()
    })
  }

  trash (id: any) {
    if (confirm('Are you sure!') == true) {
      this.api.IsLoading()
      this.api.HttpGet('v1/exam/Exam/Trash?id=' + id).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            this.api.toast('success', result['message'])

            this.Reload()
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
        that.http
          .post<DataTablesResponse>(
            this.api.apiUrl +
              '/v1/exam/Exam/GridData' +
              this.api.extraParms(''),
            dataTablesParameters,
            {headers}
          )
          .subscribe(resp => {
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
      },

      columnDefs: [
        {
          targets: [0], // column index (start from 0)
          orderable: false // set orderable false for selected columns
        }
      ]
    }
  }
}
