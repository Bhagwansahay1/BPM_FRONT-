import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'

import { EpcListComponent } from './epc-list/epc-list.component'
import { AddEpcComponent } from './epc-add/add-epc.component'
import { EpcDetailComponent } from './epc-detail/epc-detail.component'
import { EpcActionComponent } from './epc-action/epc-action.component'

const routes: Routes = [
  { path: 'leads', component: EpcListComponent},
  { path: 'leads/add/:id', component: AddEpcComponent },
  { path: 'leads/edit/:id', component: AddEpcComponent },
  { path: 'my-policies', component: EpcListComponent },
  { path: 'lead-pool', component: EpcListComponent },
  { path: 'my-leads', component: EpcListComponent },
  { path: 'leads/detail/:id', component: EpcDetailComponent },
  { path: 'pending-document/detail/:id', component: EpcDetailComponent },
  { path: 'pending-payment/detail/:id', component: EpcDetailComponent },
  { path: 'leads/action/:id', component: EpcActionComponent },
  { path: 'pending-document/action/:id', component: EpcActionComponent },
  { path: 'pending-payment/action/:id', component: EpcActionComponent },
  { path: 'pending-document', component:EpcListComponent},
  { path: 'pending-payment', component:EpcListComponent}
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class EpcRoutingModule {}
