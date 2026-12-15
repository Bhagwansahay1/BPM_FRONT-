import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { DataTablesModule } from 'angular-datatables'
import { EpcManagementRoutingModule } from './epc-management-routing.module'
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
//material

import { LeadPoolManagementComponent } from './lead-pool/lead-pool-management.component'
import { EpcLeadManagementComponent } from './my-lead/epc-lead-management.component'
import { LeadActionComponent } from './lead-action/lead-action.component'
import { LeadDetailComponent } from './lead-detail/lead-detail.component'
import { AllRmLeadsManagementComponent } from './AllRmLeads/all-rm-leads-management.component'
import { AssignOpsComponent } from './model/assign.component'

@NgModule({
  declarations: [
    LeadPoolManagementComponent,
    EpcLeadManagementComponent,
    LeadActionComponent,
    LeadDetailComponent,
    AllRmLeadsManagementComponent,
    AssignOpsComponent
  ],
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
    EpcManagementRoutingModule
  ],
  entryComponents: [EpcLeadManagementComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class EpcManagementModule {}
