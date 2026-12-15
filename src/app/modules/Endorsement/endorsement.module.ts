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

import { EndorsementReportComponent } from './Endorsement-report/endorsement-report.component'

import { EndorsementRouting } from './endorsement-routing.module'
import { RaiseEndorsementComponent } from './Raise-Endorsement/raise-endorsement.component'
import { EndorsementDetailComponent } from './Endorsement-details/endorsement-details.component'
import { EndorsementActionComponent } from './Endorsement-action/Endorsement-action.component'
import { AllRmLeadsComponent } from './All-RM-Leads/all-Rm-leads.component'
import { AssignOpsComponent } from './model/assign.component'

//material

@NgModule({
  declarations: [EndorsementReportComponent,RaiseEndorsementComponent,EndorsementDetailComponent ,EndorsementActionComponent,AllRmLeadsComponent,AssignOpsComponent],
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
    EndorsementRouting,
    MatSidenavModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  entryComponents: [EndorsementReportComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class EndorsementModule{}
