import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'

import { BusinessAuthorityComponent } from './Add-BA-rule/businessAuth-rule.component'
import { BusinessAuthorityList } from './Rule-list/BA-rule.component'


const routes: Routes = [
  { path: 'add-rule', component: BusinessAuthorityComponent },
  { path: 'report', component: BusinessAuthorityList},
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class BusinessAuthorityRouting {}
