import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TrainingModuleReportComponent } from './training-module-report/training-module-report.component';
import { TrainingSessionComponent } from './training-session/training-session.component';
import { StartTrainingComponent } from './start-training/start-training.component';

const routes: Routes = [
  {path:'',component:TrainingSessionComponent},
  {path:'start',component:StartTrainingComponent},
  {path:'module-report',component:TrainingModuleReportComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TrainingRoutingModule { }
