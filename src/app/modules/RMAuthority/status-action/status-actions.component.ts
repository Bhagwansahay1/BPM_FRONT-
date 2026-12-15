import { Component, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormGroup, FormBuilder, Validators } from "@angular/forms";
import { ApiService } from 'src/app/utl/api.service';

@Component({
  selector: 'status-actions',
  templateUrl: './status-actions.component.html',
  styleUrls: ['./status-actions.component.css']
})
export class StatusActionsComponent {
  searchTxt: string = '';
  rm_ar: any = [];
  pos_id: any;
  posp_stage: any = '';
  training_type: any = '';

  searchForm: FormGroup;
  isSubmitted = false;

  constructor(
    public dialogRef: MatDialogRef<StatusActionsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder,
  ) {
    this.pos_id = this.data.id;
    this.searchForm = this.formBuilder.group({
      status: ['', [Validators.required]],
    });
  }


  get formControls() {
    return this.searchForm.controls;
  }


  CloseModel(): void {
    this.dialogRef.close({
      Status: 'Model Close'
    });
  }

  submitForm() {
    this.isSubmitted = true;
    if (this.searchForm.invalid) {
      return;
    } else {
      let postData = {
        rule: this.data.rule,
        rule_id: this.data.id,
        status: this.searchForm.get('status')?.value,
      }

      this.api.IsLoading();
      this.api.HttpPost('v1/bpm/rm-auth/rule/approve', postData).then((result: any) => {
        this.api.HideLoading();

        if (result['status'] == 'success') {

          this.api.toast('success', result['message']);

          this.CloseModel();

        } else {
          this.api.toast('warning', result['message']);
        }
      }, (err) => {
        this.api.HideLoading();
        this.api.toast('error', err.error.errors[0].displayMessage)
      });
    }
  }
}

