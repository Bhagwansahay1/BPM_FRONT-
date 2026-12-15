import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { PospReportComponent } from './posp-report/posp-report.component';
import { AddPospComponent } from './add-posp/add-posp.component';
import { PospLeadsComponent } from './posp-leads/posp-leads.component';

const routes: Routes = [
  { path:'add-posp', component:AddPospComponent },
  { path:'edit-posp/:type/:id', component:AddPospComponent },
  { path:'posp-report', component:PospReportComponent },
  { path:'posp-leads', component:PospLeadsComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MyPospRoutingModule { }
