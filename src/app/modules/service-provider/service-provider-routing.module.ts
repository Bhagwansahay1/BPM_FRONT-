import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddSpComponent } from './add-sp/add-sp.component';
import { SpReportComponent } from './sp-report/sp-report.component';


const routes: Routes = [
  { path:'add-sp',component:AddSpComponent},
  { path:'edit-sp/:id',component:AddSpComponent},
  { path:'sp-report',component:SpReportComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ServiceProviderRoutingModule { }
