import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LobComponent } from './lob/lob.component';
import { BrokerComponent } from './broker/broker.component';
import { InsurerComponent } from './insurer/insurer.component';
import { ProductComponent } from './product/product.component';
import { MmvComponent } from './mmv/mmv.component';
import { StateComponent } from './state/state.component';
import { RtoComponent } from './rto/rto.component';
import { CpaComponent } from './cpa/cpa.component';
import { BanksComponent } from './banks/banks.component';
import { FirmComponent } from './firm/firm.component';
import { StatusModelComponenet } from '../common-models/status-model/statusModel.component';
import { DetailModelComponenet } from '../common-models/detail-model/detailModel.component';
import { HealthPlanComponent } from './health plans/health-plan.component';

const routes: Routes = [
  { path:'lob',component:LobComponent},
  { path:'broker',component:BrokerComponent},
  { path:'insurer',component:InsurerComponent},
  { path:'insurer-cpa',component:CpaComponent},
  { path:'product',component:ProductComponent},
  { path:'make-model',component:MmvComponent},
  { path:'state',component:StateComponent},
  { path:'rto',component:RtoComponent},
  { path:'banks',component:BanksComponent},
  { path:'firm',component:FirmComponent},
  // { path:'status',component:StatusModelComponenet},
  { path:'detail',component:DetailModelComponenet},
  { path:'health-plans',component:HealthPlanComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BusinessMasterRoutingModule { }
