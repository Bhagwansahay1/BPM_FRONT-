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
  selector: 'app-add-rto',
  templateUrl: './add-rto.component.html',
  styleUrls: ['./add-rto.component.css']
})
export class AddRtoComponent {
  addForm: FormGroup
  isSubmitted = false
  id: any = 0
  state_id: any = 0

  statesAr: any = [{ id: 0, name: 'NA' }]

  searchTxt: string = ''

  constructor (
    public dialogRef: MatDialogRef<AddRtoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id
    // this.state_id = this.data.state_id;

    this.addForm = this.formBuilder.group({
      state_id: [this.data.state_id, [Validators.required]],
      name: [this.data.name, [Validators.required]],
      code: [this.data.code, [Validators.required]],
      status: [this.data.status, [Validators.required]]
    })
    console.log(this.data, ' add form')

    this.getState()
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
    if (name == 'state') {
      inputElement.value = inputElement.value.replace(/[^a-zA-Z\s]/g, '')
      this.searchTxt = inputElement.value
    } else if (name == 'name') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z\s]/g, '')
        .substring(0, 50)
    } else if (name == 'code') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9\-]/g, '')
        .substring(0, 5)
    }
  }

  getState () {
    this.api.IsLoading()
    console.log(this.data, 'data')
    this.api.HttpPost('/v1/bpm/getState', {}).then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == 'success') {
          this.statesAr = result['data']['state'].map((x: any) => {
            return {
              name: x['state'],
              ...x
            }
          })
          if (this.id != 0 && this.data.state_id) {
            const selectedState = this.statesAr.find(
              (x: any) => x.stateId === this.data.state_id.stateId
            )
            if (selectedState) {
              this.addForm.get('state_id')?.setValue(selectedState)
              console.log(selectedState, 'selectedState')
            }
          }

          // if (this.id != 0 && this.data.state_id != 0) {
          //   const selectedState = this.statesAr.find(
          //     (x: any) => x.stateId == this.data.state_id
          //   );
          //   if (selectedState) {
          //     this.addForm.get('state_id')?.setValue(selectedState.stateId);
          //     console.log(selectedState, 'selectedState');
          //   }
          // } else {
          //   // Ensure the state is not pre-filled in add mode
          //   this.addForm.get('state_id')?.setValue(null);
          // }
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

  // submitForm(){

  //   //console.log(this.addForm.value);
  //   this.isSubmitted = true;
  //   if(this.addForm.invalid){
  //     return;
  //   }else{

  //     const fields = this.addForm.value;
  //     const formData = new FormData();

  //     formData.append("id", this.id);
  //     formData.append("state_id", fields["state_id"]);
  //     formData.append("name", fields["name"]);
  //     formData.append("code", fields["code"]);
  //     formData.append("status", fields["status"]);

  // 	this.api.IsLoading();
  // 	this.api.HttpPost('v1/business-master/RTO/index',formData).then((result:any) => {
  // 	this.api.HideLoading();

  // 		if(result['status'] == true){
  // 		  this.api.toast('success',result['message']);
  //       this.CloseModel();

  // 		}else{
  // 			//alert(result['message']);
  // 			this.api.toast('warning',result['message']);
  // 		}

  // 	}, (err) => {
  // 	  // Error log
  // 	  //console.log(err.message);
  // 	  this.api.HideLoading();
  // 	  //alert(err.message);
  // 	  this.api.toast('error',err.error.errors[0].displayMessage);
  //     });
  // }

  // }
  submitForm () {
    //console.log(this.addForm.value);
    this.isSubmitted = true
    if (this.addForm.invalid) {
      return
    } else {
      const fields = this.addForm.value
      let postData = {
        registered_city_name: fields['name'],
        registered_state_name: fields['state_id']['state'],
        stateId: fields['state_id']['stateId'],
        RTO_Code: fields['code'],
        status: fields['status'],
        id: this.id
      }

      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('/v1/bpm/addRto', postData).then(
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
        this.api.HttpPost('v1/bpm/editRto', postData).then(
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
