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
  selector: 'app-regional-office-add',
  templateUrl: './regional-office-add.component.html',
  styleUrls: ['./regional-office-add.component.css']
})
export class RegionalOfficeAddComponent {
  addForm: FormGroup
  isSubmitted = false
  id: any = 0
  zones: any = []

  constructor (
    public dialogRef: MatDialogRef<RegionalOfficeAddComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id

    this.addForm = this.formBuilder.group({
      zone_id: [this.data.zone_id, Validators.required],
      name: [this.data.name, Validators.required],
      status: [this.data.status, Validators.required]
    })

    this.zone()
  }

  get formControls () {
    return this.addForm.controls
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  zone () {
    this.api.IsLoading()
    this.api.HttpGet('v1/employee/Zone/list').then(
      (result: any) => {
        this.api.HideLoading()
        if (result['status'] == true) {
          //alert(result['Message']);
          this.zones = result['data']
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        //this.api.ErrorMsg('Network Error, Please try again ! '+ err.message);
        this.api.HideLoading()
      }
    )
  }

  submitForm () {
    //console.log(this.addForm.value);
    this.isSubmitted = true
    if (this.addForm.invalid) {
      return
    } else {
      const fields = this.addForm.value
      const formData = new FormData()

      formData.append('id', this.id)
      formData.append('zone_id', fields['zone_id'])
      formData.append('name', fields['name'])
      formData.append('status', fields['status'])

      this.api.IsLoading()
      this.api.HttpPost('v1/employee/RegionalOffice/index', formData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == true) {
            this.api.toast('success', result['message'])
            this.CloseModel()
          } else {
            //alert(result['message']);
            this.api.toast('warning', result['message'])
          }
        },
        err => {
          // Error log
          //console.log(err.message);
          this.api.HideLoading()
          //alert(err.message);
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
    }
  }
}
