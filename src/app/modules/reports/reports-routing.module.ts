import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { BusinessComponent } from './business/business.component';
import { PartnerComponent } from './partner/partner.component';

const routes: Routes = [
  { path:'business',component:BusinessComponent },
  { path:'partner',component:PartnerComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsRoutingModule { }
