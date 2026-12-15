import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { QcReportComponent } from './qc-report/qc-report.component';
import { SrComponent } from './sr/sr.component';
import { OtherSrComponent } from './other-sr/other-sr.component';

const routes: Routes = [
  { path:'qc-report/Motor', component:QcReportComponent},
  { path:'qc-report/SME', component:QcReportComponent},
  { path:'qc-report/Health', component:QcReportComponent},
  { path:'qc-report/Travel', component:QcReportComponent},
  { path:'qc-report/Personal-Accident', component:QcReportComponent},
  //{ path:'qc-report', component:QcReportComponent},
  { path:'sr/:type/:id', component:SrComponent},
  { path:'other-sr/:type/:id', component:OtherSrComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BusinessLoginRoutingModule { }
