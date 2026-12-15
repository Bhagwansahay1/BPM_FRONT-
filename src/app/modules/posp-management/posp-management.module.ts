import { NgModule,CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { DataTablesModule } from "angular-datatables";
import { PospManagementRoutingModule } from './posp-management-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';

//material 
import {MatDialogModule} from '@angular/material/dialog';
import {MatTabsModule} from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatAutocompleteModule} from '@angular/material/autocomplete';
//material


import { PospLeadsComponent } from './posp-leads/posp-leads.component';
import { PospReportComponent } from './posp-report/posp-report.component';

import { PosRightsComponent } from './models/pos-rights/pos-rights.component';
import { PosDetailsComponent } from './models/pos-details/pos-details.component';
import { PosDocumentsComponent } from './models/pos-documents/pos-documents.component';
import { PosUpdateRmMappingComponent } from './models/pos-update-rm-mapping/pos-update-rm-mapping.component';
import { PosActionsComponent } from './models/pos-actions/pos-actions.component';


@NgModule({
  declarations: [
    PospLeadsComponent,
    PospReportComponent,
    PosRightsComponent,
    PosDetailsComponent,
    PosDocumentsComponent,
    PosUpdateRmMappingComponent,
    PosActionsComponent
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
    DataTablesModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    PospManagementRoutingModule
  ],
  entryComponents:[
    PosRightsComponent,
    PosDetailsComponent,
    PosDocumentsComponent,
    PosUpdateRmMappingComponent,
    PosActionsComponent
  ]
})
export class PospManagementModule { }
