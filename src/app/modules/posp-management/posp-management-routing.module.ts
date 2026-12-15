import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PospLeadsComponent } from './posp-leads/posp-leads.component';
import { PospReportComponent } from './posp-report/posp-report.component';

const routes: Routes = [
  {path:'posp-leads',component:PospLeadsComponent},

  {path:'new-posp',component:PospReportComponent},
  {path:'verified-docs',component:PospReportComponent},
  {path:'under-training-posp',component:PospReportComponent},
  {path:'verified-posp',component:PospReportComponent},
  {path:'incomplete-posp',component:PospReportComponent},
  {path:'rejected-posp',component:PospReportComponent},
  {path:'noc-released-posp',component:PospReportComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PospManagementRoutingModule { }
