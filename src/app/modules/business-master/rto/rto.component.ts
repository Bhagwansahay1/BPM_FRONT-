import { Component, OnInit, ViewChild } from '@angular/core'
import { DataTableDirective } from 'angular-datatables'
import { HttpClient, HttpResponse, HttpHeaders } from '@angular/common/http'
import { FormGroup, FormBuilder } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { MatDialog, MatDialogConfig } from '@angular/material/dialog'
import { AddRtoComponent } from '../modal/add-rto/add-rto.component'
import { Router } from '@angular/router'
import moment from 'moment';
class ColumnsObj {
  SrNo!: string
  id!: string
  state_id!: any
  registered_state_name!: string
  registered_city_name!: string
  RTO_Code!: string
  code!: string
  status!: any
  createdAt!: any
  updatedAt!: any
  stateId!: any
}

class DataTablesResponse {
  data!: any
  draw!: number
  recordsFiltered!: number
  recordsTotal!: number
}

@Component({
  selector: 'app-rto',
  templateUrl: './rto.component.html',
  styleUrls: ['./rto.component.css']
})
export class RtoComponent {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective

  dtOptions: DataTables.Settings = {}
  dataAr!: ColumnsObj[]

  Is_Export: any

  constructor (
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    private router: Router
  ) {}

  ngOnInit () {
    this.Get()
  }

  Edit (id: any, stateId: any, state: any, name: any, code: any, status: any) {
    this.openAddDialog(id, stateId, state, name, code, status)
  }

  Delete(id:any){
    let postData={
      id:id
    }
    
    if(confirm('Are you sure !') == true){
      this.api.IsLoading();
      this.api.IsLoading();
      this.api.HttpPost('/v1/bpm/deleteRto',postData).then((result:any) => {
      this.api.HideLoading(); 
          if(result['status'] == 'success'){
               //alert(result['Message']);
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


  openAddDialog (
    _id: any,
    _state_id: any,
    _state_name: any,
    _name: any,
    _code: any,
    _status: any
  ) {
    const dialogConfig = this.dialog.open(AddRtoComponent, {
      width: '40%',
      height: '50%',
      disableClose: true,
      data: {
        id: _id,
        state_id: {state: _state_name, stateId: Number(_state_id)},
        name: _name,
        code: _code,
        status: _status
      }
    })

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload()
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
        this.api.HttpPost('v1/bpm/getRto', requestData)
          .then((resp: DataTablesResponse) => {
            this.dataAr = resp.data.rto.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 + (pageNo - 1) * pageSize,
              createdAt: moment(entry.createdAt).format('LLL'),
              updatedAt: moment(entry.updatedAt).format('LLL')
            }));
            this.Is_Export = this.dataAr.length > 0 ? 1 : 0;
            callback({
              recordsTotal: resp.data.count,
              recordsFiltered: resp.data.count,
              data: []
            });
          })
          .catch(() => {
            this.dataAr = [];
            this.Is_Export = 0;
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
              data: []
            });
          });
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
}
