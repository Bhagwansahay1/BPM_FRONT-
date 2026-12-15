import { Component, Inject, OnInit,  ViewChild } from '@angular/core';
import { DataTableDirective } from "angular-datatables";
import { HttpClient, HttpResponse, HttpHeaders } from "@angular/common/http";
import { MatDialog,MatDialogRef,MatDialogConfig, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ApiService } from 'src/app/utl/api.service';
import { AddEmployeeComponent } from '../add-employee/add-employee.component';
import { Router } from '@angular/router';
class ColumnsObj {
  SrNo!: string;
  id!: string;
  status!: any;
  username!: string;
  name!: string;
  vertical_name!: string;
  rm_name!: string;
  created_at!: string;
  updated_at!: string;
}

class DataTablesResponse {
  data!: any;
  draw!: number;
  recordsFiltered!: number;
  recordsTotal!: number;
}

@Component({
  selector: 'app-view-team',
  templateUrl: './view-team.component.html',
  styleUrls: ['./view-team.component.css']
})
export class ViewTeamComponent {

  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective;

  Is_Export: any
  dtOptions: DataTables.Settings = {};
  dataAr!: ColumnsObj[];

  id:any=0;
  isQCManager: any

  constructor(
    public dialogRef: MatDialogRef<ViewTeamComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private http: HttpClient,
    private router : Router,
  ) {

    this.id = this.data.id;

    this.Get();

  }

  CloseModel(): void {
    this.dialogRef.close({
      Status: 'Model Close'
    });
  } 

  Details(_id:any){
    const dialogConfig = this.dialog.open(AddEmployeeComponent, {
      width: "65%",
      height: "90%",
      disableClose: true,
      data: {
        id: _id,
        emp_Status: 0,
        type : 'details'
      },
    });
    dialogConfig.afterClosed().subscribe((result: any) => {
       
    });
  }

  viewTeam(_id:any){
    const dialogConfig = this.dialog.open(ViewTeamComponent, {
      width: "80%",
      height: "80%",
      disableClose: true,
      data: {
        id: _id
      },
    });
    dialogConfig.afterClosed().subscribe((result: any) => {
      
    });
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
    let postData = {
    RM_Id: this.id,
    user_id: this.api.GetUserData('User_Id'),
      user_type: this.api.GetUserData('Type'),
      current_uri: currentUrl,
      pageNo: 1,
      pageSize: 10,
      search: ''
}
    this.dtOptions = {
      ...this.dtOptions,  // Extend the existing configuration
      dom: 'lfrtip',  // Customize the layout of DataTables (e.g., showing length, filter, table, and pagination)
      lengthMenu: [10, 25, 50, 100],
      pageLength: 10,
      serverSide: true,
      processing: true,
      //  dom: 'ilpftripl',
      // searching: false,

      //dom: 'lrt',
      // paging: true,
      ajax: (dataTablesParameters: any, callback) => {
        const pageNo = dataTablesParameters.start / dataTablesParameters.length + 1;
        const pageSize = dataTablesParameters.length;
        const search = dataTablesParameters.search.value; 
        const requestData = {
          ...postData,
          pageNo,
          pageSize,
          search
        };
        that.http
        .post<DataTablesResponse>(
          this.api.apiUrl +
            '/v1/bpm/getEmployee',
            postData,
          {headers}
        )
          .subscribe((resp) => {
            this.isQCManager = resp.data.isQCManager
            that.dataAr = resp.data.users;
            that.dataAr = resp.data.users.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 +(pageNo - 1) * pageSize// Adding 1 to start numbering from 1
            }));
            // that.whereStr = resp.where
            if (that.dataAr.length > 0) {
              // that.Is_Export = 1
            } else {
              // that.Is_Export = 0
            }
            that.Is_Export = that.dataAr.length > 0 ? 1 : 0;
            // //that.SQL_Where_STR = resp.Where;
            // if (that.dataAr.length > 0) {
            //   //that.Is_Export = 1;
            // } else {
            //   //that.Is_Export = 0;
            // }

            callback({
              recordsTotal: resp.data.count,
              recordsFiltered: resp.data.count,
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
    };
  }
  
}
