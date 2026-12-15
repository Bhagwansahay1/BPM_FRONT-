import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'

import { DetailModelComponenet } from '../common-models/detail-model/detailModel.component'
import { RewardsReportComponent } from './my-rewards-report/rewardsReport.component'



const routes: Routes = [
  { path: 'report', component: RewardsReportComponent},
]

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class MyRewardsRouting {}
