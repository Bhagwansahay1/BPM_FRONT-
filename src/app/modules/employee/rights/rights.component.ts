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
  selector: 'app-rights',
  templateUrl: './rights.component.html',
  styleUrls: ['./rights.component.css']
})
export class RightsComponent {
  id: any = 0
  dataAr: any = []
  crmDataArr: any = []

  constructor (
    public dialogRef: MatDialogRef<RightsComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id

    this.getData()
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  getData () {
    let postData = {
      id: this.id
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getEmployeeMenus', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['data']['status'] == true) {
          const data = result?.data?.data || []

          if (data.some((item: any) => 'isBpmMenu' in item)) {
            this.dataAr = data.filter((item: any) => item?.isBpmMenu === true)
          } else {
            this.dataAr = data
          }

           if (data.some((item: any) => 'isCrmMenu' in item)) {
            this.crmDataArr = data.filter((item: any) => item?.isCrmMenu === true)
          } else {
            this.crmDataArr = []
          }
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

  changeSelection (e: any, index: any, jindex: any, kindex: any) {
    const isChecked = e.target.checked

    if (jindex === 'main') {
      this.dataAr[index].isChecked = isChecked
    } else if (kindex === null || kindex === undefined) {
      this.dataAr[index]['sub_menu'][jindex].isChecked = isChecked
    } else {
      this.dataAr[index]['sub_menu'][jindex]['third_level'][kindex].isChecked =
        isChecked
    }
  }

  changeSelectionViewAndExport (
    e: any,
    index: number,
    jindex: number,
    kindex: number | null,
    type: string
  ): void {
    const isChecked = e?.target?.checked
    let selectedValue = e?.target?.value

    if (type === 'All' || type === 'AllThird') {
      selectedValue = '1'
    } else if (type === 'Team' || type === 'TeamThird') {
      selectedValue = '2'
    } else if (type === 'Self' || type === 'SelfThird') {
      selectedValue = '3'
    }

    if (type === 'Export') {
      this.dataAr[index]['sub_menu'][jindex]['is_export'] = isChecked
    } else if (type === 'ExportThird') {
      this.dataAr[index]['sub_menu'][jindex]['third_level'][kindex!][
        'is_export'
      ] = isChecked
    } else if (type.includes('Third')) {
      this.dataAr[index]['sub_menu'][jindex]['third_level'][kindex!][
        'is_view'
      ] = selectedValue
    } else {
      this.dataAr[index]['sub_menu'][jindex]['is_view'] = selectedValue
    }
  }

  changeExcelCol_Selection (e: any, index: any, jindex: any, kindex: any) {
    const isChecked = e.target.checked
    this.dataAr[index]['sub_menu'][jindex]['excel_columns'][kindex][
      'is_default'
    ] = isChecked
  }

  changeAll_Selection (e: any, index: any, jindex: any) {
    const isChecked = e.target.checked
    const excelCols = this.dataAr[index]['sub_menu'][jindex]['excel_columns']
    for (let i = 0; i < excelCols.length; i++) {
      excelCols[i]['is_default'] = isChecked
    }
  }

  // CRM

  changeSelectionCRM (e: any, index: any, jindex: any, kindex: any) {
    const isChecked = e.target.checked

    if (jindex === 'main') {
      this.crmDataArr[index].isChecked = isChecked
    } else if (kindex === null || kindex === undefined) {
      this.crmDataArr[index]['sub_menu'][jindex].isChecked = isChecked
    } else {
      this.crmDataArr[index]['sub_menu'][jindex]['third_level'][
        kindex
      ].isChecked = isChecked
    }
  }

  changeSelectionViewAndExportCRM (
    e: any,
    index: number,
    jindex: number,
    kindex: number | null,
    type: string
  ): void {
    const isChecked = e?.target?.checked
    let selectedValue = e?.target?.value

    if (type === 'All' || type === 'AllThird') {
      selectedValue = '1'
    } else if (type === 'Team' || type === 'TeamThird') {
      selectedValue = '2'
    } else if (type === 'Self' || type === 'SelfThird') {
      selectedValue = '3'
    }

    if (type === 'Export') {
      this.crmDataArr[index]['sub_menu'][jindex]['is_export'] = isChecked
    } else if (type === 'ExportThird') {
      this.crmDataArr[index]['sub_menu'][jindex]['third_level'][kindex!][
        'is_export'
      ] = isChecked
    } else if (type.includes('Third')) {
      this.crmDataArr[index]['sub_menu'][jindex]['third_level'][kindex!][
        'is_view'
      ] = selectedValue
    } else {
      this.crmDataArr[index]['sub_menu'][jindex]['is_view'] = selectedValue
    }
  }

  changeExcelCol_SelectionCRM (e: any, index: any, jindex: any, kindex: any) {
    const isChecked = e.target.checked
    this.crmDataArr[index]['sub_menu'][jindex]['excel_columns'][kindex][
      'is_default'
    ] = isChecked
  }

  changeAll_SelectionCRM (e: any, index: any, jindex: any) {
    const isChecked = e.target.checked
    const excelCols =
      this.crmDataArr[index]['sub_menu'][jindex]['excel_columns']
    for (let i = 0; i < excelCols.length; i++) {
      excelCols[i]['is_default'] = isChecked
    }
  }

  submit () {
    console.log('data Arr', this.dataAr)
    const finalArr = [...this.dataAr, ...this.crmDataArr]
    let postData = {
      id: this.id,
      data: JSON.stringify(finalArr)
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/updateUserRights', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == true) {
          this.api.toast('success', result['message'])

          this.CloseModel()
        } else {
          //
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
