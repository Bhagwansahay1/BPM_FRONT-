import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { NewReleaseComponent } from './Payout/new-release/newRelease.component'
import { AddNewReleaseComponent } from './Payout/add-New-Release-Action/addNewRelease.component'
import { PayoutReportComponent } from './Payout/payout-report/payoutReport.component'
import { DetailModelComponenet } from '../common-models/detail-model/detailModel.component'


// import { EndorsementReportComponent } from './Endorsement-report/endorsement-report.component'

// import { RaiseEndorsementComponent } from './Raise-Endorsement/raise-endorsement.component'
// import { EndorsementDetailComponent } from './Endorsement-details/endorsement-details.component'
// import { EndorsementActionComponent } from './Endorsement-action/Endorsement-action.component'
// import { AllRmLeadsComponent } from './All-RM-Leads/all-Rm-leads.component'


const routes: Routes = [
  { path: 'new-release', component: NewReleaseComponent},
  { path: 'add-payout', component: AddNewReleaseComponent},
  { path: 'report', component: PayoutReportComponent},
  // { path:'detail',component:DetailModelComponenet},
//   { path: 'report/employee', component: EndorsementReportComponent},
//   { path: 'report/cp', component: EndorsementReportComponent},
//   { path: 'pending-doc/employee', component: EndorsementReportComponent},
//   { path: 'pending-doc/cp', component: EndorsementReportComponent},
//   { path: 'raised-to-insurer/employee', component: EndorsementReportComponent},
//   { path: 'raised-to-insurer/cp', component: EndorsementReportComponent},
//   { path: 'rejected/employee', component: EndorsementReportComponent},
//   { path: 'rejected/cp', component: EndorsementReportComponent},
//   { path: 'endorsed/employee', component: EndorsementReportComponent},
//   { path: 'endorsed/cp', component: EndorsementReportComponent},
//   { path: 'pending-payment/employee', component: EndorsementReportComponent},
//   { path: 'pending-payment/cp', component: EndorsementReportComponent},
//   { path: 'all-leads/employee', component: AllRmLeadsComponent},
//   { path: 'all-leads/cp', component: AllRmLeadsComponent},
//   { path: 'my-leads/employee', component: EndorsementReportComponent},
//   { path: 'my-leads/cp', component: EndorsementReportComponent},


//   { path: 'employee/detail/:id', component: EndorsementDetailComponent},
//   { path: 'pending-doc/employee/detail/:id', component: EndorsementDetailComponent},
//   { path: 'raised-to-insurer/employee/detail/:id', component: EndorsementDetailComponent},
//   { path: 'rejected/employee/detail/:id', component: EndorsementDetailComponent},
//   { path: 'pending-payment/employee/detail/:id', component: EndorsementDetailComponent},
//   { path: 'my-leads/employee/detail/:id', component: EndorsementDetailComponent},

//   { path: 'cp/detail/:id', component: EndorsementDetailComponent},
//   { path: 'pending-doc/cp/detail/:id', component: EndorsementDetailComponent},
//   { path: 'raised-to-insurer/cp/detail/:id', component: EndorsementDetailComponent},
//   { path: 'rejected/cp/detail/:id', component: EndorsementDetailComponent},
//   { path: 'pending-payment/cp/detail/:id', component: EndorsementDetailComponent},
//   { path: 'my-leads/cp/detail/:id', component: EndorsementDetailComponent},


//   { path: 'employee/action/:id', component: EndorsementActionComponent},
//   { path: 'pending-doc/employee/action/:id', component: EndorsementActionComponent},
//   { path: 'rejected/employee/action/:id', component: EndorsementActionComponent},
//   { path: 'raised-to-insurer/employee/action/:id', component: EndorsementActionComponent},
//   { path: 'endorsed/employee/action/:id', component: EndorsementActionComponent},
//   { path: 'pending-payment/employee/action/:id', component: EndorsementActionComponent},
//   { path: 'my-leads/employee/action/:id', component: EndorsementActionComponent},

//   { path: 'cp/action/:id', component: EndorsementActionComponent},
//   { path: 'pending-doc/cp/action/:id', component: EndorsementActionComponent},
//   { path: 'rejected/cp/action/:id', component: EndorsementActionComponent},
//   { path: 'raised-to-insurer/cp/action/:id', component: EndorsementActionComponent},
//   { path: 'endorsed/cp/action/:id', component: EndorsementActionComponent},
//   { path: 'pending-payment/cp/action/:id', component: EndorsementActionComponent},
//   { path: 'my-leads/cp/action/:id', component: EndorsementActionComponent},
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class AccountManagementRouting {}
