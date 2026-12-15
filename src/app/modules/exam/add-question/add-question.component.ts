import { Component, ViewEncapsulation, Inject } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'

@Component({
  selector: 'app-add-question',
  templateUrl: './add-question.component.html',
  styleUrls: ['./add-question.component.css']
})
export class AddQuestionComponent {
  form_I: FormGroup
  isSubmitted_I = false

  id: any = 0
  type: any = ''
  row: any = []
  contentHtmlStr: string = ''

  constructor (
    public dialogRef: MatDialogRef<AddQuestionComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id

    this.form_I = this.formBuilder.group({
      question: ['', Validators.required],
      option_1: ['', Validators.required],
      option_2: ['', Validators.required],
      option_3: ['', Validators.required],
      option_4: ['', Validators.required],
      answer: ['', Validators.required]
    })

    if (this.id > 0) {
      this.getData()
    }
  }

  get formControls () {
    return this.form_I.controls
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  getData () {
    this.api.IsLoading()
    this.api.HttpGet('v1/exam/Exam/ViewById?id=' + this.id).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.row = result['data']

          this.form_I.patchValue(this.row)
        } else {
          //this.CloseModel();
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

  submitForm () {
    //console.log(this.addForm.value);
    this.isSubmitted_I = true
    if (this.form_I.invalid) {
      return
    } else {
      const formData = new FormData()

      formData.append('id', this.id)

      Object.keys(this.form_I.controls).forEach(key => {
        const control = this.form_I.get(key)
        if (control) {
          formData.append(key, control.value)
        }
      })

      this.api.IsLoading()
      this.api.HttpPost('v1/exam/Exam/AddQuestion', formData).then(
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
