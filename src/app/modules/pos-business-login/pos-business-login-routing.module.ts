import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginReportComponent } from './login-report/login-report.component';
import { NewLoginComponent } from './new-login/new-login.component';

const routes: Routes = [
  { path:'report/Motor',component:LoginReportComponent},
  { path:'report/Health',component:LoginReportComponent},
  { path:'new-login/:type/:id',component:NewLoginComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PosBusinessLoginRoutingModule { }
