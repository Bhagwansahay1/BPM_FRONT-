import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'

import { EpcLeadManagementComponent } from './my-lead/epc-lead-management.component'
import { LeadPoolManagementComponent } from './lead-pool/lead-pool-management.component'
import { LeadDetailComponent } from './lead-detail/lead-detail.component'
import { LeadActionComponent } from './lead-action/lead-action.component'
import { AllRmLeadsManagementComponent } from './AllRmLeads/all-rm-leads-management.component'

const routes: Routes = [
  { path: 'all-leads', component: AllRmLeadsManagementComponent },
  { path: 'lead-pool', component: LeadPoolManagementComponent },
  { path: 'my-leads', component: EpcLeadManagementComponent },
  { path: 'pending-payment', component: EpcLeadManagementComponent },
  { path: 'rejected-leads', component: EpcLeadManagementComponent },
  { path: 'issued-policies', component: EpcLeadManagementComponent },
  { path: 'my-leads/detail/:id', component: LeadDetailComponent },
  { path: 'rejected-leads/detail/:id', component: LeadDetailComponent },
  { path: 'pending-payment/detail/:id', component: LeadDetailComponent },
  { path: 'all-leads/detail/:id', component: LeadDetailComponent },
  { path: 'my-leads/action/:id', component: LeadActionComponent },
  { path: 'pending-payment/action/:id', component: LeadActionComponent },
  { path: 'rejected-leads/action/:id', component: LeadActionComponent },
  { path: 'issued-policies/action/:id', component: LeadActionComponent }
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class EpcManagementRoutingModule {}
