import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { DataTablesModule } from 'angular-datatables'
import { RMAuthorityRouting } from './RM-authority-routing.module'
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

import { RMAuthorityComponent } from './Add-RM-rule/RMAuth-rule.component'
import { RMAuthorityList } from './Rule-list/RM-rule.component'
import { SelectRule } from './Select-BA-rule/select-rule.component'
import { StatusActionsComponent } from './status-action/status-actions.component'
@NgModule({
  declarations: [
    RMAuthorityComponent,
    RMAuthorityList,
    SelectRule,
    StatusActionsComponent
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
    RMAuthorityRouting
  ],
  entryComponents: [RMAuthorityComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class RMAuthorityModule {}