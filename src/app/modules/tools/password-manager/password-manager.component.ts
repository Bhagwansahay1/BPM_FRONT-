import { Component,  OnInit,  ViewChild } from '@angular/core';
import { DataTableDirective } from "angular-datatables";
import { HttpClient, HttpResponse, HttpHeaders } from "@angular/common/http";
import { ApiService } from 'src/app/utl/api.service';
import { FormGroup, FormBuilder } from "@angular/forms";
import { MatDialog, MatDialogConfig } from "@angular/material/dialog";
import { Router } from '@angular/router';
import moment from 'moment';

class ColumnsObj {
  SrNo!: string;
  id!: string;
  userName!: string;
  password!: string;
  password_star_marked!: string;
  stars!: string;
  status!: any;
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
  selector: 'app-password-manager',
  templateUrl: './password-manager.component.html',
  styleUrls: ['./password-manager.component.css']
})
export class PasswordManagerComponent {


  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective;

  dtOptions: DataTables.Settings = {};
  dataAr!: ColumnsObj[];

  Is_Export: any;
  whereStr:any;
 
 
  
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

  

  ClearSearch(){
      
      //this.searchForm.reset();
      this.Is_Export = 0;
      this.ResetDT();

  }

  view(index:any){
    if(this.dataAr[index]['status']==false){
      this.dataAr[index]['password_star_marked'] =  this.dataAr[index]['password'];
      this.dataAr[index]['status'] = true;
    }else{
      this.dataAr[index]['password_star_marked'] =  this.dataAr[index]['stars'];
      this.dataAr[index]['status'] = false;
    }
  }
 
  copycmd(password:string){

    var textToBeCopied = password;  
	  let textarea = null;
	
    textarea = document.createElement("textarea");
    textarea.style.height = "0px";
    textarea.style.left = "-100px";
    textarea.style.opacity = "0";
    textarea.style.position = "fixed";
    textarea.style.top = "-100px";
    textarea.style.width = "0px";
    document.body.appendChild(textarea);
    // Set and select the value (creating an active Selection range).
    textarea.value = textToBeCopied;
    textarea.select();
    // Ask the browser to copy the current selection to the clipboard.
    let successful = document.execCommand("copy");
    if (successful) {
      // do something
	    this.api.toast('success','Copied to clipboard.');
    } else {
      // handle the error
    }
    if (textarea && textarea.parentNode) {
      textarea.parentNode.removeChild(textarea);
    }  
    
  }
 
 
 
  Reload() {
    this.datatableElement.dtInstance.then((dtInstance: DataTables.Api) => {
      var pageinfo = dtInstance.page.info().page;
      dtInstance.page(pageinfo).draw(false);
    });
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
        this.api.HttpPost(
          'v1/bpm/getUserNamePassword',
          requestData
        ).then((resp: DataTablesResponse) => {
          if (resp && resp.data && resp.data.userData) {
            this.dataAr = resp.data.userData.map((entry:any, index:any)=>(
              {
                ...entry,
                SrNo: index + 1 + (pageNo - 1) * pageSize,
                updated_at: moment(entry.updated_at).format('LLL') 
              }
            ))
            this.whereStr = resp.where;
            this.Is_Export = this.dataAr.length > 0 ? 1 : 0;
            callback({
              recordsTotal: resp.data.count || 0,
              recordsFiltered: resp.data.count || 0,
              data: [],
            });
          } else {
            this.dataAr = [];
            this.Is_Export = 0;
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
              data: [],
            });
          }
        }).catch(() => {
          this.dataAr = [];
          this.Is_Export = 0;
          callback({
            recordsTotal: 0,
            recordsFiltered: 0,
            data: [],
          });
        })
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
