import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { DataTablesModule } from 'angular-datatables'
import { SharedModule } from 'src/app/shared/shared.module'

//material
import { MatDialogModule } from '@angular/material/dialog'
import { MatTabsModule } from '@angular/material/tabs'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatIconModule } from '@angular/material/icon'
import { MatSelectModule } from '@angular/material/select'
import { MatToolbarModule } from '@angular/material/toolbar'
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search'
import { MatSlideToggleModule } from '@angular/material/slide-toggle'
import { MatAutocompleteModule } from '@angular/material/autocomplete'
import { MatDatepickerModule } from '@angular/material/datepicker'
import { MatInputModule } from '@angular/material/input'
import { MatNativeDateModule } from '@angular/material/core'
import { MatButtonModule } from '@angular/material/button'
import { MatSidenavModule } from '@angular/material/sidenav'


import { AccountManagementRouting } from './accountManagement-routing.module'
import { NewReleaseComponent } from './Payout/new-release/newRelease.component'
import { AddNewReleaseComponent } from './Payout/add-New-Release-Action/addNewRelease.component'
import { PayoutReportComponent } from './Payout/payout-report/payoutReport.component'
import { DetailModelComponenet } from '../common-models/detail-model/detailModel.component'
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material'

//material

@NgModule({
  declarations: [NewReleaseComponent,AddNewReleaseComponent,PayoutReportComponent],
  imports: [
    CommonModule,
    MatDialogModule,
    MatTabsModule,
    MatFormFieldModule,
    MatIconModule,
    MatSelectModule,
    MatToolbarModule,
    NgxMatSelectSearchModule,
    MatSlideToggleModule,
    MatAutocompleteModule,
    MatDatepickerModule,
    MatInputModule,
    MatNativeDateModule,
    DataTablesModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    AccountManagementRouting,
    MatSidenavModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule,
    NgxDaterangepickerMd.forRoot()
  ],
  entryComponents: [NewReleaseComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AccountManagementModule{}
