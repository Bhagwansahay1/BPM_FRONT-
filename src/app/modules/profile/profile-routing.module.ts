import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { PospProfileComponent } from './posp-profile/posp-profile.component';


const routes: Routes = [
  { path:'',component:PospProfileComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProfileRoutingModule { }
