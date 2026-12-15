import { Component,  OnInit,  ViewChild } from '@angular/core';
import { DataTableDirective } from "angular-datatables";
import { HttpClient, HttpResponse, HttpHeaders } from "@angular/common/http";
import { ApiService } from 'src/app/utl/api.service';
import { MatDialog} from '@angular/material/dialog';
import { TrainingModuleViewComponent } from '../modals/training-module-view/training-module-view.component';
import { Router } from '@angular/router';


class ColumnsObj {
  SrNo!: string;
  id!: string;
  name!: string;
  content!: string;
  created_at!: any;
  updated_at!: any;
}

class DataTablesResponse {
  data!: any;
  draw!: number;
  recordsFiltered!: number;
  recordsTotal!: number;
  where!:any;
}


@Component({
  selector: 'app-training-module-report',
  templateUrl: './training-module-report.component.html',
  styleUrls: ['./training-module-report.component.css']
})
export class TrainingModuleReportComponent {


  
  
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective;

  dtOptions: DataTables.Settings = {};
  dataAr!: ColumnsObj[];

  Is_Export: any;
  whereStr:any;
  
  
  constructor(
    public api: ApiService,
    private http: HttpClient,
    public dialog: MatDialog,
    private router : Router
  ) {

     

  }

  ngOnInit() {
  
    this.Get();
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

  view(_id:any,_type:any){
    const dialogConfig = this.dialog.open(TrainingModuleViewComponent, {
      width: "80%",
      height: "80%",
      disableClose: true,
      data: {
        id: _id, 
        type: _type, 
      },
    });
    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload();
    });
  }
  

ClearSearch(){
	  
    //this.searchForm.reset();
    this.Is_Export = 0;
    this.ResetDT();

 }

 
 
 
  Reload() {
    this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {
      var pageinfo = dtInstance.page.info().page;
      dtInstance.page(pageinfo).draw(false);
    });
  }
 
  ResetDT() {
    this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {
      dtInstance.search("").column(0).search("").draw();
    });
  }
 
  Get() {
    const that = this;
    const currentUrl = this.router.url;
        const token = this.api.GetUserData('Token')
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`, // Token
      'Content-Type': 'application/json' // JSON
    })
    const postData = {
      user_id: this.api.GetUserData('User_Id'),
      user_type: this.api.GetUserData('Type'),
      current_uri: currentUrl,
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
        that.http
          .post<DataTablesResponse>(this.api.apiUrl + "/v1/bpm/training/grindData", requestData, {headers}
          )
          .subscribe((resp) => {
            that.dataAr = resp.data.data;
            that.whereStr = resp.where;
            if (that.dataAr.length > 0) {
              that.Is_Export = 1;
            } else {
              that.Is_Export = 0;
            }

            callback({
              recordsTotal: resp.recordsTotal,
              recordsFiltered: resp.recordsFiltered,
              data: [],
            });
          });
      },

      columnDefs: [
        {
          targets: [0], // column index (start from 0)
          orderable: false, // set orderable false for selected columns
        },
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
    };
  }


}
