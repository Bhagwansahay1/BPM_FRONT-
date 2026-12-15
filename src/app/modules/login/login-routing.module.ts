import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { ForgotComponent } from './forgot/forgot.component';

const routes: Routes = [
  {path:'',component:LoginComponent},
  {path:'posp-login',component:LoginComponent},
  //{path:'posp/:id/:expiryToken',component:LoginComponent},
  {path:'forgot-password',component:ForgotComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LoginRoutingModule { }
