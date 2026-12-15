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
  selector: 'app-add-state',
  templateUrl: './add-state.component.html',
  styleUrls: ['./add-state.component.css']
})
export class AddStateComponent {
  addForm: FormGroup
  isSubmitted = false
  id: any = 0
  stateId: any = 0

  constructor (
    public dialogRef: MatDialogRef<AddStateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id
    // this.stateId = this.data.stateId

    this.addForm = this.formBuilder.group({
      name: [this.data.name, Validators.required],
      status: [this.data.status, Validators.required]
    })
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

  submitForm () {
    //console.log(this.addForm.value);
    this.isSubmitted = true
    if (this.addForm.invalid) {
      return
    } else {
      const fields = this.addForm.value

      let postData = {
        state: fields['name'],
        status: fields['status'],
        stateId: this.stateId,
        id: this.id
      }

      this.api.IsLoading()
      if (this.id == 0) {
        this.api.HttpPost('/v1/bpm/addState', postData).then(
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
        this.api.HttpPost('/v1/bpm/editState', postData).then(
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
  // submitForm(){

  //   //console.log(this.addForm.value);
  //   this.isSubmitted = true;
  //   if(this.addForm.invalid){
  //     return;
  //   }else{

  //     const fields = this.addForm.value;
  //     let postData = {
  //       name:fields['name'],
  //       status: fields['status'],
  //       id:this.id
  //     }
  //     const formData = new FormData();

  //     formData.append("id", this.id);
  //     formData.append("name", fields["name"]);
  //     formData.append("status", fields["status"]);

  // 	this.api.IsLoading();
  // 	this.api.HttpPost('v1/business-master/State/index',postData).then((result:any) => {
  //   if(this.id == 0){
  //     // this.api.HttpPost('',postData).then(
  //       (result:any) => {
  //         this.api.HideLoading()
  //                     if (result['status'] == 'success') {
  //             this.api.toast('success', result['data']['message'])
  //             this.CloseModel()
  //           } else {
  //             this.api.toast('warning', result['message'])
  //           }
  //       },
  //       (err) => {
  //         this.api.HideLoading()
  //         this.api.toast('error','err.error.errors[0].displayMessage' +err.meddage)
  //       }
  //     )
  //   }else {
  //     this.api.HttpPost('v1/bpm/editLob', postData).then(
  //       (result: any) => {
  //         this.api.HideLoading()

  //         if (result['status'] == 'success') {
  //           this.api.toast('success', result['data']['message'])
  //           this.CloseModel()
  //         } else {
  //           this.api.toast('warning', result['message'])
  //         }
  //       },
  //       err => {
  //         this.api.HideLoading()
  //         this.api.toast('error', err.error.errors[0].displayMessage)
  //       }
  //     )
  //   }

  // 		// if(result['status'] == true){
  // 		//   this.api.toast('success',result['message']);
  //     //   this.CloseModel();

  // 		// }else{
  // 		// 	//alert(result['message']);
  // 		// 	this.api.toast('warning',result['message']);
  // 		// }

  // 	},
  //   // (err) => {
  // 	  // Error log
  // 	  //console.log(err.message);
  // 	  // this.api.HideLoading();
  // 	  //alert(err.message);
  // 	  // this.api.toast('error',err.error.errors[0].displayMessage);
  //     // }
  //     );
  // }

  // }
}
