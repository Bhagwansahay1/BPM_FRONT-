import { NgModule,CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { DataTablesModule } from "angular-datatables";
import { SharedModule } from 'src/app/shared/shared.module';
import { BusinessMasterRoutingModule } from './business-master-routing.module';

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

 
import { LobComponent } from './lob/lob.component';
import { BrokerComponent } from './broker/broker.component';
import { ProductComponent } from './product/product.component';
import { MmvComponent } from './mmv/mmv.component';
import { StateComponent } from './state/state.component';
import { RtoComponent } from './rto/rto.component';
import { InsurerComponent } from './insurer/insurer.component';

import { AddLobComponent } from './modal/add-lob/add-lob.component';
import { AddBrokerComponent } from './modal/add-broker/add-broker.component';
import { AddMmvComponent } from './modal/add-mmv/add-mmv.component';
import { AddRtoComponent } from './modal/add-rto/add-rto.component';
import { AddStateComponent } from './modal/add-state/add-state.component';
import { AddInsurerComponent } from './modal/add-insurer/add-insurer.component';
import { AddProductComponent } from './modal/add-product/add-product.component';
import { CpaComponent } from './cpa/cpa.component';
import { AddCpaComponent } from './modal/add-cpa/add-cpa.component';
import { BanksComponent } from './banks/banks.component';
import { AddBankComponent } from './modal/add-bank/add-bank.component';
import {MatSidenavModule} from '@angular/material/sidenav';
import { FirmComponent } from './firm/firm.component';
import { AddFirmComponent } from './modal/add-firm/add-firm.component';
import { StatusModelComponenet } from '../common-models/status-model/statusModel.component';
import { DetailModelComponenet } from '../common-models/detail-model/detailModel.component';
import { HealthPlanComponent } from './health plans/health-plan.component';
import { AddHealthPlanComponent } from './modal/add-health-plan/add-health-plan.component';



@NgModule({
  declarations: [
    LobComponent,
    BrokerComponent,
    ProductComponent,
    MmvComponent,
    StateComponent,
    RtoComponent,
    AddLobComponent,
    AddBrokerComponent,
    AddMmvComponent,
    AddRtoComponent,
    AddStateComponent,
    InsurerComponent,
    AddInsurerComponent,
    AddProductComponent,
    CpaComponent,
    AddCpaComponent,
    BanksComponent,
    AddBankComponent,
    FirmComponent,
    AddFirmComponent,
    StatusModelComponenet,
    HealthPlanComponent,
    AddHealthPlanComponent
    // DetailModelComponenet
  ],
  imports: [
    CommonModule,
    FormsModule, 
    ReactiveFormsModule,
    DataTablesModule,
    MatDialogModule,
    MatTabsModule,
    MatFormFieldModule,
    MatIconModule,
    MatSelectModule,
    MatToolbarModule,
    NgxMatSelectSearchModule,
    MatSlideToggleModule,
    MatAutocompleteModule,
    SharedModule,
    BusinessMasterRoutingModule,
    MatSidenavModule,
  ],
  entryComponents:[
    AddLobComponent,
    AddBrokerComponent,
    AddMmvComponent,
    AddRtoComponent,
    AddStateComponent,
    AddInsurerComponent,
    AddBankComponent,
    AddHealthPlanComponent
  ],
  schemas:[CUSTOM_ELEMENTS_SCHEMA]
})
export class BusinessMasterModule { }
