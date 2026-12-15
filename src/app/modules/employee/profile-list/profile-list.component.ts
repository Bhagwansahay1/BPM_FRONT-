import { Component,  OnInit,  ViewChild } from '@angular/core';
import { DataTableDirective } from "angular-datatables";
import { HttpClient, HttpResponse, HttpHeaders } from "@angular/common/http";
import { FormGroup, FormBuilder } from "@angular/forms";
import { ApiService } from 'src/app/utl/api.service';
import { MatDialog, MatDialogConfig } from "@angular/material/dialog";
import { ProfileAddComponent } from '../profile-add/profile-add.component';

class ColumnsObj {
  SrNo!: string;
  id!: string;
  name!: string;
  status!: any;
  add_stamp!: any;
  update_stamp!: any;
}

class DataTablesResponse {
  data!: any[];
  draw!: number;
  recordsFiltered!: number;
  recordsTotal!: number;
}


@Component({
  selector: 'app-profile-list',
  templateUrl: './profile-list.component.html',
  styleUrls: ['./profile-list.component.css']
})
export class ProfileListComponent {

  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective;

  dtOptions: DataTables.Settings = {};
  dataAr!: ColumnsObj[];

  Is_Export: any;

  constructor(
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog
  ) {

  }

  ngOnInit() {
    this.Get();
  }

  Edit(id:any,name:any,status:any){
    this.openAddDialog(id,name,status);
  }

  Delete(id:any){
    
    if(confirm('Are you sure !') == true){
    
      this.api.IsLoading();
      this.api.HttpGet('v1/employee/Profile/delete?id='+id).then((result:any) => {
      this.api.HideLoading(); 
          if(result['status'] == true){
               //alert(result['Message']);
               this.Reload();
          }else{
              this.api.toast('warning',result['message']);
          }

      }, (err) => {
        //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
        this.api.HideLoading();
      });
      
    }


  }

  openAddDialog(_id:any,_name:any,_status:any) {
    const dialogConfig = this.dialog.open(ProfileAddComponent, {
        width: "40%",
        height: "50%",
        disableClose: true,
        data: {
          id: _id,
          name : _name,
          status : _status
        },
    });

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload();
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
        const token = this.api.GetUserData('Token')
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`, // Token
      'Content-Type': 'application/json' // JSON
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
        that.api.HttpPost('/v1/employee/Profile/GridData?User_Id=' + that.api.GetUserData('User_Id'), dataTablesParameters)
          .then((resp: DataTablesResponse) => {
            that.dataAr = resp.data;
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
          })
          .catch((error) => {
            // Handle API error gracefully
            that.dataAr = [];
            that.Is_Export = 0;
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
              data: [],
            });
            // Optionally log or show error
            // that.api.toast('error', 'Failed to load profile data.');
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
