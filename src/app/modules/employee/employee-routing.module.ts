import { NgModule,NO_ERRORS_SCHEMA } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { VerticalListComponent } from './vertical-list/vertical-list.component';
import { EmployeeListComponent } from './employee-list/employee-list.component';
import { DesignationListComponent } from './designation-list/designation-list.component';
import { ProfileListComponent } from './profile-list/profile-list.component';
import { ZoneListComponent } from './zone-list/zone-list.component';
import { RegionalOfficeListComponent } from './regional-office-list/regional-office-list.component';
import { BranchListComponent } from './branch-list/branch-list.component';

const routes: Routes = [
  {path:'employee',component:EmployeeListComponent},
  {path:'vertical',component:VerticalListComponent},
  {path:'designation',component:DesignationListComponent},
  {path:'profile',component:ProfileListComponent},
  {path:'zone',component:ZoneListComponent},
  {path:'regional-office',component:RegionalOfficeListComponent},
  {path:'branch',component:BranchListComponent},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
  schemas:[NO_ERRORS_SCHEMA]
})
export class EmployeeRoutingModule { }
