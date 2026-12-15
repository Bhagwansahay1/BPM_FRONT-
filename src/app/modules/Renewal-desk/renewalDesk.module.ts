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
import { RenewalDeskRouting } from './renewalDesk-routing.module'
import { UpcomingRenewalComponent } from './Upcoming-Renewals/upcomingRenewals'
import { RenewalActionComponent } from './renewal-Action/renewalAction'
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { RenewalDetailModelComponenet } from './detail-model/renewalDetail'

//material

@NgModule({
  declarations: [UpcomingRenewalComponent,RenewalActionComponent,RenewalDetailModelComponenet],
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
    NgxMaterialTimepickerModule ,
    DataTablesModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    RenewalDeskRouting,
    MatSidenavModule,
    MatFormFieldModule,
    MatSelectModule,
    MatButtonModule
  ],
  entryComponents: [UpcomingRenewalComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class RenewalDeskModule{}
