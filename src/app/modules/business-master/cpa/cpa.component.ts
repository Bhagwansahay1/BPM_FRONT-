import { Component,  OnInit,  ViewChild } from '@angular/core';
import { DataTableDirective } from "angular-datatables";
import { HttpClient, HttpResponse, HttpHeaders } from "@angular/common/http";
import { FormGroup, FormBuilder } from "@angular/forms";
import { ApiService } from 'src/app/utl/api.service';
import { MatDialog, MatDialogConfig } from "@angular/material/dialog";
import { AddCpaComponent } from '../modal/add-cpa/add-cpa.component';
import { Router } from '@angular/router';
import moment from 'moment';

class ColumnsObj {
  SrNo!: string;
  id!: string;
  insurerName!: string;
  productName!: string;
  cpa_amt!: any;
  effective_date!: any;
  add_stamp!: any;
}

class DataTablesResponse {
  data!: any;
  draw!: number;
  recordsFiltered!: number;
  recordsTotal!: number;
}

@Component({
  selector: 'app-cpa',
  templateUrl: './cpa.component.html',
  styleUrls: ['./cpa.component.css']
})
export class CpaComponent {



  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective;

  dtOptions: DataTables.Settings = {};
  dataAr!: ColumnsObj[];

  Is_Export: any;

  constructor(
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router : Router,
  ) {

  }

  ngOnInit() {
    this.Get();
  }

  Edit(id:any,name:any,status:any){
    this.openAddDialog(id,name,status);
  }

  Delete(id:any){
    let postData = {
      id: id
    }
    if(confirm('Are you sure !') == true){
      this.api.IsLoading();
      this.api.HttpPost('v1/bpm/deleteCpaInsurer', postData).then((result:any) => {
      this.api.HideLoading(); 
        if (result['status'] == 'success') {
          this.api.toast('success',result['data']['message']);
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

  openAddDialog(_id:any,_name:any,_status:any) {
    const dialogConfig = this.dialog.open(AddCpaComponent, {
        width: "50%",
        height: "60%",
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
      ...this.dtOptions,  // Extend the existing configuration
      dom: 'lfrtip',  // Customize the layout of DataTables (e.g., showing length, filter, table, and pagination)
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
        this.api.HttpPost('v1/bpm/getCpaInsurer', requestData)
          .then((resp: DataTablesResponse) => {
            this.dataAr = resp.data.insurerCpa.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 + (pageNo - 1) * pageSize,
              add_stamp: moment(entry.add_stamp).format('LLL'),
              effective_date: moment(entry.effective_date).format('LLL')
            }));
            this.Is_Export = this.dataAr.length > 0 ? 1 : 0;
            callback({
              recordsTotal: resp.data.count,
              recordsFiltered: resp.data.count,
              data: [],
            });
          })
          .catch(() => {
            this.dataAr = [];
            this.Is_Export = 0;
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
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



