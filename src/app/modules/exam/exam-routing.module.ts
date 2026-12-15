import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExamScreenComponent } from './exam-screen/exam-screen.component';
import { StartExamComponent } from './start-exam/start-exam.component';
import { ExamResultComponent } from './exam-result/exam-result.component';
import { QuestionsReportComponent } from './questions-report/questions-report.component';

const routes: Routes = [
  { path:'',component:ExamScreenComponent},
  { path:'start',component:StartExamComponent},
  { path:'result',component:ExamResultComponent},
  { path:'questions-report',component:QuestionsReportComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ExamRoutingModule { }
