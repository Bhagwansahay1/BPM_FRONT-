import { Component, OnInit, ViewChild } from "@angular/core";
import { DataTableDirective } from "angular-datatables";
import { HttpClient, HttpResponse, HttpHeaders } from "@angular/common/http";
import { FormGroup, FormBuilder } from "@angular/forms";
import { ApiService } from "src/app/utl/api.service";
import { MatDialog, MatDialogConfig } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { PosRightsComponent } from "../models/pos-rights/pos-rights.component";
import { PosDetailsComponent } from "../models/pos-details/pos-details.component";
import { PosDocumentsComponent } from "../models/pos-documents/pos-documents.component";
import { PosActionsComponent } from "../models/pos-actions/pos-actions.component";
import moment from 'moment';
import * as CryptoJS from "crypto-js";
class ColumnsObj {
  SrNo!: string;
  id!: string;
  IsQCManager!: any;
  enc_id!: string;
  sr_no!: any;
  status!: any;
  pos_status!: any;
  remark!: string;
  username!: string;
  name!: string;
  mobile_no!: string;
  email!: string;
  created_at!: any;
  updated_at!: any;
}

class DataTablesResponse {
  data!: any;
  draw!: number;
  recordsFiltered!: number;
  recordsTotal!: number;
}

@Component({
  selector: "app-posp-report",
  templateUrl: "./posp-report.component.html",
  styleUrls: ["./posp-report.component.css"],
})
export class PospReportComponent {
  @ViewChild(DataTableDirective, { static: false })
  datatableElement!: DataTableDirective;

  dtOptions: DataTables.Settings = {};
  dataAr!: ColumnsObj[];

  Is_Export: any;

  posp_status: any;
  report_title: any;

  report_url: any;

  constructor(
    public api: ApiService,
    private http: HttpClient,
    private formBuilder: FormBuilder,
    public dialog: MatDialog,
    public router: Router,
  ) {
    //alert(this.router.url);
    if (this.router.url == "/posp-management/new-posp") {
      this.posp_status = "0";
      this.report_title = "New POSP";

      this.report_url = "new-posp";
    } else if (this.router.url == "/posp-management/verified-docs") {
      this.posp_status = "5";
      this.report_title = "Verified Docs";

      this.report_url = "verified-docs";
    } else if (this.router.url == "/posp-management/under-training-posp") {
      this.posp_status = "6";
      this.report_title = "Under Training POSP";

      this.report_url = "under-training-posp";
    } else if (this.router.url == "/posp-management/verified-posp") {
      this.posp_status = "7";
      this.report_title = "Verified POSP";

      this.report_url = "verified-posp";
    } else if (this.router.url == "/posp-management/incomplete-posp") {
      this.posp_status = "8";
      this.report_title = "Incomplete POSP";

      this.report_url = "incomplete-posp";
    } else if (this.router.url == "/posp-management/rejected-posp") {
      this.posp_status = "9";
      this.report_title = "Rejected POSP";

      this.report_url = "rejected-posp";
    } else if (this.router.url == "/posp-management/noc-released-posp") {
      this.posp_status = "10";
      this.report_title = "NOC Released POSP";

      this.report_url = "noc";
    } else {
      //alert('Unkown URI Segment');
    }
  }

  ngOnInit() {
    this.Get();
  }

  Edit(id: any) {
    this.openAddDialog(id);
  }

  updateLoginStatus(id: any, status: any) {
    if (confirm("Are you sure !") == true) {
      this.api.IsLoading();
      this.api
        .HttpGet(
          "v1/my-posp/POSP/updateLoginStatus?id=" + id + "&status=" + status,
        )
        .then(
          (result: any) => {
            this.api.HideLoading();
            if (result["status"] == true) {
              alert(result["message"]);
              this.Reload();
            } else {
              this.api.toast("warning", result["message"]);
            }
          },
          (err) => {
            //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
            this.api.HideLoading();
          },
        );
    }
  }

  Delete(id: any) {
    if (confirm("Are you sure !") == true) {
      this.api.IsLoading();
      this.api.HttpGet("v1/employee/Vertical/delete?id=" + id).then(
        (result: any) => {
          this.api.HideLoading();
          if (result["status"] == true) {
            //alert(result['Message']);
            this.Reload();
          } else {
            this.api.toast("warning", result["message"]);
          }
        },
        (err) => {
          //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
          this.api.HideLoading();
        },
      );
    }
  }

  openAddDialog(_id: any) {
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

  posDetails(id: any) {
    const dialogConfig = this.dialog.open(PosDetailsComponent, {
      width: "60%",
      height: "90%",
      disableClose: true,
      data: {
        id: id,
      },
    });

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload();
    });
  }

  posDocuments(id: any) {
    const dialogConfig = this.dialog.open(PosDocumentsComponent, {
      width: "40%",
      height: "50%",
      disableClose: true,
      data: {
        id: id,
      },
    });

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload();
    });
  }

  posRights(id: any) {
    const dialogConfig = this.dialog.open(PosRightsComponent, {
      width: "40%",
      height: "50%",
      disableClose: true,
      data: {
        id: id,
      },
    });

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload();
    });
  }

  Actions(_id: any, _type: any) {
    const dialogConfig = this.dialog.open(PosActionsComponent, {
      width: "30%",
      height: "40%",
      disableClose: true,
      data: {
        id: _id,
        posp_stage: this.posp_status,
        type: _type,
      },
    });

    dialogConfig.afterClosed().subscribe((result: any) => {
      this.Reload();
    });
  }

  PassNow(id: any) {
    let postData = {
      pos_id: id,
    };
    if (confirm("Are you sure !") == true) {
      this.api.IsLoading();
      this.api.HttpPost("v1/bpm/posp/passNow", postData).then(
        (result: any) => {
          this.api.HideLoading();
          if (result["status"] == "success") {
            this.api.toast("success", result["message"]);
            this.Reload();
          } else {
            this.api.toast("warning", result["message"]);
          }
        },
        (err) => {
          //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
          this.api.HideLoading();
        },
      );
    }
  }

  // DownloadCertificate(id:any){
  //   let url = this.api.apiUrl+'/v1/my-posp/POSP/certificate?type=pdf-view&id='+id;
  //   window.open(url,'POSP Certificate','width=700,height=600,toolbar=0,menubar=0,location=0');
  // }

  DownloadCertificate(id: any) {
    let postData = {
      id: id,
    };
    this.api.IsLoading();
    this.api.HttpPost("v1/bpm/posp/getCertificate", postData).then(
      (result: any) => {
        this.api.HideLoading();
        if (result["status"] == "success") {
          this.openDecryptedLink(result["data"]["url"]);
        } else {
          this.api.toast("warning", result["message"]);
        }
      },
      (err) => {
        //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
        this.api.HideLoading();
      },
    );
  }

  DownloadNoc_Certificate(id: any) {
    let postData = {
      pos_id: id,
    };
    this.api.IsLoading();
    this.api.HttpPost("v1/bpm/posp/getNocCertificate", postData).then(
      (result: any) => {
        this.api.HideLoading();
        if (result["status"] == "success") {
          this.openDecryptedLink(result["data"]["url"]);
        } else {
          this.api.toast("warning", result["message"]);
        }
      },
      (err) => {
        //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
        this.api.HideLoading();
      },
    );
  }

  globalFormValues: { startDate: string; endDate: string } = {
    startDate: "",
    endDate: "",
  };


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

  // Get() {
  //   const that = this;

  //   this.dtOptions = {
  //     pageLength: 10,
  //     serverSide: true,
  //     processing: true,
  //     //  dom: 'ilpftripl',
  //     // searching: false,

  //     //dom: 'lrt',
  //     // paging: true,
  //     ajax: (dataTablesParameters: any, callback) => {
  //       that.http
  //         .post<DataTablesResponse>(this.api.apiUrl + "/v1/my-posp/POSP/GridData"+this.api.extraParms('&type='+this.posp_status),
  //           dataTablesParameters,
  //           {}
  //         )
  //         .subscribe((resp) => {
  //           that.dataAr = resp.data;
  //           //that.SQL_Where_STR = resp.Where;
  //           if (that.dataAr.length > 0) {
  //             that.Is_Export = 1;
  //           } else {
  //             that.Is_Export = 0;
  //           }

  //           callback({
  //             recordsTotal: resp.recordsTotal,
  //             recordsFiltered: resp.recordsFiltered,
  //             data: [],
  //           });
  //         });
  //     },

  //     columnDefs: [
  //       {
  //         targets: [0], // column index (start from 0)
  //         orderable: false, // set orderable false for selected columns
  //       },
  //     ],
  //   };
  // }

  Get() {
    const that = this;
    const currentUrl = this.router.url;
        const token = this.api.GetUserData('Token')
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`, // Token
      'Content-Type': 'application/json' // JSON
    })
    const postData = {
      user_id: this.api.GetUserData("User_Id"),
      user_type: this.api.GetUserData("Type"),
      current_uri: currentUrl,
      status: this.posp_status,
      pageNo: 1,
      pageSize: 10,
      search: "",
    };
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
      ...this.dtOptions, // Extend the existing configuration
      dom: "lfrtip", // Customize the layout of DataTables (e.g., showing length, filter, table, and pagination)
      lengthMenu: [10, 25, 50, 100],
      pageLength: 10,
      serverSide: true,
      processing: true,
      ajax: (dataTablesParameters: any, callback) => {
        const pageNo =
          dataTablesParameters.start / dataTablesParameters.length + 1;
        const pageSize = dataTablesParameters.length;
        const search = dataTablesParameters.search.value.replace(/[^a-zA-Z0-9 ]/g, '');
        const requestData = {
          ...postData,
          ...this.globalFormValues,
          pageNo,
          pageSize,
          search,
        };
        this.api.HttpPost(
          "/v1/bpm/getPosp",
          requestData
        ).then((resp: DataTablesResponse) => {
          if (resp && resp.data && resp.data.users) {
            that.dataAr = resp.data.users.map((entry: any, index: any) => ({
              ...entry,
              SrNo: index + 1 + (pageNo - 1) * pageSize, // Adding 1 to start numbering from 1
              created_at: moment(entry.created_at).format("LLL"), // Format created_at
              updated_at: moment(entry.updated_at).format("LLL"),
            }));
            that.Is_Export = that.dataAr.length > 0 ? 1 : 0;
            callback({
              recordsTotal: resp.data.count || 0,
              recordsFiltered: resp.data.count || 0,
              data: [],
            });
          } else {
            that.dataAr = [];
            that.Is_Export = 0;
            callback({
              recordsTotal: 0,
              recordsFiltered: 0,
              data: [],
            });
          }
        }).catch(() => {
          that.dataAr = [];
          that.Is_Export = 0;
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

  ReleaseNoc(id: any) {

    let postData = {
      pos_id: id
    }
    if (confirm("Are you sure !") == true) {
      this.api.IsLoading();
      this.api.HttpPost("v1/bpm/posp/releaseNoc", postData).then(
        (result: any) => {
          this.api.HideLoading();
          if (result["status"] == 'success') {
            this.api.toast("success", result["message"]);
            this.Reload();
          } else {
            this.api.toast("warning", result["message"]);
          }
        },
        (err) => {
          //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
          this.api.HideLoading();
        },
      );
    }
  }

  async decryptString(
    secretKey: string,
    encryptedString: string,
  ): Promise<string> {
    // Parse the encrypted string as Base64
    const input = CryptoJS.enc.Base64.parse(encryptedString);

    // Extract the IV (first 16 bytes) and the ciphertext (remaining bytes)
    const iv = CryptoJS.lib.WordArray.create(input.words.slice(0, 4), 16); // First 16 bytes (128 bits)
    const ciphertext = CryptoJS.lib.WordArray.create(
      input.words.slice(4),
      input.sigBytes - 16,
    ); // Remaining bytes

    // Generate the key by hashing the secret key
    const hashedKey = CryptoJS.SHA256(secretKey);

    // Create a CipherParams object with the ciphertext
    const cipherParams = CryptoJS.lib.CipherParams.create({
      ciphertext: ciphertext,
    });

    // Decrypt the ciphertext using the hashed key and IV
    const decrypted = CryptoJS.AES.decrypt(cipherParams, hashedKey, {
      iv: iv,
      mode: CryptoJS.mode.CTR,
      padding: CryptoJS.pad.NoPadding, // NoPadding because CTR mode doesn't require padding
    });

    // Convert the decrypted data to a UTF-8 string
    return CryptoJS.enc.Utf8.stringify(decrypted);
  }

  async openDecryptedLink(encryptedUrl: string) {
    let secretKey = this.api.secretKey;
    const decryptedUrl = await this.decryptString(secretKey, encryptedUrl);

    if (decryptedUrl != "") {
      // Open the decrypted URL in a new tab
      // window.open(decryptedUrl, "_blank");
      window.open(
        decryptedUrl,
        "POSP Certificate",
        "width=700,height=600,toolbar=0,menubar=0,location=0",
      );
    } else {
      console.error("Failed to decrypt URL:", decryptedUrl);
    }
  }
}
