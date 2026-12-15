import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'

import { RMAuthorityComponent } from './Add-RM-rule/RMAuth-rule.component'
import { RMAuthorityList } from './Rule-list/RM-rule.component'
import { SelectRule } from './Select-BA-rule/select-rule.component'
import {StatusActionsComponent } from './status-action/status-actions.component'


const routes: Routes = [
  { path: 'add-rule', component: RMAuthorityComponent },
  { path: 'report', component: RMAuthorityList },
  { path: 'select-rule', component:SelectRule },
  { path: 'status-actions', component:StatusActionsComponent }
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class RMAuthorityRouting {}
