import { Component, Inject, OnInit } from '@angular/core'
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms'
import {
  MatDialog,
  MatDialogRef,
  MatDialogConfig,
  MAT_DIALOG_DATA
} from '@angular/material/dialog'
import { ApiService } from 'src/app/utl/api.service'
import * as CryptoJS from 'crypto-js'
import moment from 'moment'
@Component({
  selector: 'offline-action',
  templateUrl: './offline-action.component.html',
  styleUrls: ['./offline-action.component.css']
})
export class OfflineActionComponent
 implements OnInit {
  stepI: any = 1
  stepII: any = 0
  stepIII: any = 0
  stepIV: any = 0
  stepV: any = 0

  stepDoneI: any = 0
  stepDoneII: any = 0
  stepDoneIII: any = 0
  stepDoneIV: any = 0
  stepDoneV: any = 0

  id: any = 0
  type: any = ''

  row: any = []
  fillterAr: any = []
  designationArr: any = []
  verticalArr: any = []
  zoneArr: any = []
  rm_users: any = []
  branchAr: any = []
  experienceAr: any = []
  bloodGroupAr: any = []
  empDetails: any

  selectedFiles!: File

  AadharCardFront!: any
  AadharCardBack!: any
  PanCard!: any
  Photo!: any
  ExperienceLetter!: any
  Resume!: any
  Other!: any

  emp_Status: any = 0
  host: any = ''
  status: any

  statesAr: any = [{ id: 0, name: 'NA' }]
  districtAr: any = [{ id: 0, name: 'NA' }]
  cityAr: any = [{ id: 0, name: 'NA' }]
  pincodeAr: any = [{ id: 0, name: 'NA' }]

  searchTxt: string = ''
  minDate: string
  maxDate: string
  minWorkToDate: string = ''

  // Current array to search
  currentArray: any[] = this.statesAr

  updateSearchDataset (dataset: string) {
    switch (dataset) {
      case 'states':
        this.currentArray = this.statesAr
        break
      case 'districts':
        this.currentArray = this.districtAr
        break
      case 'cities':
        this.currentArray = this.cityAr
        break
      case 'pincodes':
        this.currentArray = this.pincodeAr
        break
      default:
        this.currentArray = this.statesAr
    }
  }

  constructor (
    public dialogRef: MatDialogRef<OfflineActionComponent
    >,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    public api: ApiService,
    private formBuilder: FormBuilder
  ) {
    this.id = this.data.id
    this.type = this.data.type
    this.emp_Status = this.data.emp_Status
    const today = new Date()
    const minYear = today.getFullYear() - 18
    const minMonth = today.getMonth()
    const minDay = today.getDate()
    this.minDate = new Date(minYear, minMonth, minDay)
      .toISOString()
      .split('T')[0]
    this.maxDate = today.toISOString().split('T')[0]

  }

  ngOnInit () {
    this.host = window.location.hostname;
  }

  CloseModel (): void {
    this.dialogRef.close({
      Status: 'Model Close'
    })
  }

  setStatus(e: any){
    this.status = e
  }

  UpdateStatus () {
    let postData = {
      id: this.id,
      status: this.status,
      prevStatus: this.emp_Status
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/updateOfflineQuoteStatus', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['message'])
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
