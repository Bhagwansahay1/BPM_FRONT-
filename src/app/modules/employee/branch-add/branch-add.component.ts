import { Component, Inject } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

@Component({
  selector: 'app-branch-add',
  templateUrl: './branch-add.component.html',
  styleUrls: ['./branch-add.component.css']
})
export class BranchAddComponent {
  addForm: FormGroup
  isSubmitted = false
  id: any = 0
  zones: any = []
  RegionalOfficeAr: any = []

  constructor (
    public dialogRef: MatDialogRef<BranchAddComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id
    console.log(this.data)

    this.addForm = this.formBuilder.group({
      // zone_id: [this.data.zone_id, Validators.required],
      // regional_id: [this.data.regional_id, Validators.required],
      zone_id: [0],
      regional_id: [0],
      name: [this.data.name, Validators.required],
      status: [this.data.status, Validators.required]
    })

    // this.zone();
    // this.RegionalOffice();
  }

  get formControls () {
    return this.addForm.controls
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }
  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    }
  }

  //   zone(){
  //       this.api.IsLoading();
  //       this.api.HttpGet('v1/employee/Zone/list').then((result:any) => {
  //       this.api.HideLoading();
  //           if(result['status'] == true){
  //                //alert(result['Message']);
  //                this.zones = result['data'];
  //           }else{
  //               this.api.toast('warning',result['message']);
  //           }

  //       }, (err) => {
  //         //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
  //         this.api.HideLoading();
  //       });
  //   }

  //   RegionalOffice(){
  //     this.api.IsLoading();
  //     this.api.HttpGet('v1/employee/RegionalOffice/list').then((result:any) => {
  //     this.api.HideLoading();
  //         if(result['status'] == true){
  //              //alert(result['Message']);
  //              this.RegionalOfficeAr = result['data'];
  //         }else{
  //             this.api.toast('warning',result['message']);
  //         }

  //     }, (err) => {
  //       //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
  //       this.api.HideLoading();
  //     });
  // }

  submitForm () {
    //console.log(this.addForm.value);
    this.isSubmitted = true
    if (this.addForm.invalid) {
      return
    } else {
      const fields = this.addForm.value

      let postData = {
        name: fields['name'],
        status: fields['status'],
        id: this.id
      }
      const formData = new FormData()

      formData.append('id', this.id)
      formData.append('zone_id', fields['zone_id'])
      formData.append('regional_id', fields['regional_id'])
      formData.append('name', fields['name'])
      formData.append('status', fields['status'])

      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('v1/bpm/addBranch', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['data']['message'])
              this.CloseModel()
            } else {
              this.api.toast('warning', result['message'])
            }
          },
          err => {
            this.api.HideLoading()
            this.api.toast('error', err.error.errors[0].displayMessage)
          }
        )
      } else {
        this.api.HttpPost('v1/bpm/editBranch', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['data']['message'])
              this.CloseModel()
            } else {
              this.api.toast('warning', result['message'])
            }
          },
          err => {
            this.api.HideLoading()
            this.api.toast('error', err.error.errors[0].displayMessage)
          }
        )
      }
    }
  }
}
