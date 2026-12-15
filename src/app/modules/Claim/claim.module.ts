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
import { ClaimReportComponent } from './Claim-report/claim-report.component'
import { ClaimRouting } from './claim-routing.module'
import { ClaimNewCaseComponent } from './new-case/new-case.component'
import { ClaimCreateComponent } from './Claim-action/claim-action.component'
import { claimStatusComponent } from './claim-status/claim-status.component'
import { ClaimDetailModelComponenet } from './detail-model/detailModel.component'
import { DistinctPipe } from 'src/app/pipe/distinct.pipe'

//material

@NgModule({
  declarations: [ClaimReportComponent, ClaimCreateComponent , ClaimNewCaseComponent, claimStatusComponent, ClaimDetailModelComponenet, DistinctPipe],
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
    ClaimRouting,
    MatSidenavModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  entryComponents: [ClaimReportComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ClaimModule{}
