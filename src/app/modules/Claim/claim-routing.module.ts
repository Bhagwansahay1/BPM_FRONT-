import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'

import { ClaimReportComponent } from './Claim-report/claim-report.component'
import { ClaimNewCaseComponent } from './new-case/new-case.component'
import { claimStatusComponent } from './claim-status/claim-status.component'
import { ReactiveFormsModule } from '@angular/forms'


const routes: Routes = [
  { path: 'report/employee', component: ClaimReportComponent},
  { path: 'report/cp', component: ClaimReportComponent},
  { path: 'new-case/employee', component: ClaimNewCaseComponent},
  { path : 'new-case/cp', component: ClaimNewCaseComponent},
  { path : 'report/employee/action/:id', component: claimStatusComponent},
  { path : 'report/cp/action/:id', component: claimStatusComponent},
  // { path: 'report/employee', component: EndorsementReportComponent},
  // { path: 'report/cp', component: EndorsementReportComponent},
  // { path: 'pending-doc/employee', component: EndorsementReportComponent},
  // { path: 'pending-doc/cp', component: EndorsementReportComponent},
  // { path: 'raised-to-insurer/employee', component: EndorsementReportComponent},
  // { path: 'raised-to-insurer/cp', component: EndorsementReportComponent},
  // { path: 'rejected/employee', component: EndorsementReportComponent},
  // { path: 'rejected/cp', component: EndorsementReportComponent},
  // { path: 'endorsed/employee', component: EndorsementReportComponent},
  // { path: 'endorsed/cp', component: EndorsementReportComponent},
  // { path: 'pending-payment/employee', component: EndorsementReportComponent},
  // { path: 'pending-payment/cp', component: EndorsementReportComponent},
  // { path: 'all-leads/employee', component: AllRmLeadsComponent},
  // { path: 'all-leads/cp', component: AllRmLeadsComponent},
  // { path: 'my-leads/employee', component: EndorsementReportComponent},
  // { path: 'my-leads/cp', component: EndorsementReportComponent},
]

@NgModule({
  imports: [RouterModule.forChild(routes),ReactiveFormsModule],
  exports: [RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class ClaimRouting {}
