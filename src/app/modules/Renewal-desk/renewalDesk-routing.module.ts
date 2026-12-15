import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { ReactiveFormsModule } from '@angular/forms'
import { UpcomingRenewalComponent } from './Upcoming-Renewals/upcomingRenewals'
import { RenewalActionComponent } from './renewal-Action/renewalAction'


const routes: Routes = [
  { path: 'upcoming-renewals/employee', component: UpcomingRenewalComponent },
  { path: 'follow-renewals/employee', component: UpcomingRenewalComponent },
  { path: 'not-interested/employee', component: UpcomingRenewalComponent },
  { path: 'renewal-converted/employee', component: UpcomingRenewalComponent },
  { path: 'upcoming-renewals/pos', component: UpcomingRenewalComponent },
  { path: 'follow-renewals/pos', component: UpcomingRenewalComponent },
  { path: 'not-interested/pos', component: UpcomingRenewalComponent },
  { path: 'renewal-converted/pos', component: UpcomingRenewalComponent },
  { path: 'upcoming-renewals/cp', component: UpcomingRenewalComponent },
  { path: 'follow-renewals/cp', component: UpcomingRenewalComponent },
  { path: 'not-interested/cp', component: UpcomingRenewalComponent },
  { path: 'renewal-converted/cp', component: UpcomingRenewalComponent },
  { path: 'report/employee/action/:id', component: RenewalActionComponent },
  { path: 'report/cp/action/:id', component: RenewalActionComponent },
  { path: 'report/pos/action/:id', component: RenewalActionComponent },

  //   { path: 'report/cp', component: ClaimReportComponent},
  //   { path: 'new-case/employee', component: ClaimNewCaseComponent},
  //   { path : 'new-case/cp', component: ClaimNewCaseComponent},
  //   { path : 'report/employee/action/:id', component: claimStatusComponent},
  //   { path : 'report/cp/action/:id', component: claimStatusComponent},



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
  imports: [RouterModule.forChild(routes), ReactiveFormsModule],
  exports: [RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class RenewalDeskRouting { }
