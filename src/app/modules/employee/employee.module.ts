import { NgModule,CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { DataTablesModule } from "angular-datatables";
import { EmployeeRoutingModule } from './employee-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';


//material 
import {MatDialogModule} from '@angular/material/dialog';
import {MatTabsModule} from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatDatepickerModule} from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
//material
 
import { AddEmployeeComponent } from './add-employee/add-employee.component';
import { AddVerticalComponent } from './add-vertical/add-vertical.component';
import { VerticalListComponent } from './vertical-list/vertical-list.component';
import { EmployeeListComponent } from './employee-list/employee-list.component';
import { DesignationListComponent } from './designation-list/designation-list.component';
import { DesignationAddComponent } from './designation-add/designation-add.component';
import { ProfileListComponent } from './profile-list/profile-list.component';
import { ProfileAddComponent } from './profile-add/profile-add.component';
import { ZoneListComponent } from './zone-list/zone-list.component';
import { RegionalOfficeListComponent } from './regional-office-list/regional-office-list.component';
import { RegionalOfficeAddComponent } from './regional-office-add/regional-office-add.component';
import { BranchListComponent } from './branch-list/branch-list.component';
import { BranchAddComponent } from './branch-add/branch-add.component';
import { ViewTeamComponent } from './view-team/view-team.component';
import { RightsComponent } from './rights/rights.component';
@NgModule({
  declarations: [
       AddEmployeeComponent,
       AddVerticalComponent,
       VerticalListComponent,
       EmployeeListComponent,
       DesignationListComponent,
       DesignationAddComponent,
       ProfileListComponent,
       ProfileAddComponent,
       ZoneListComponent,
       RegionalOfficeListComponent,
       RegionalOfficeAddComponent,
       BranchListComponent,
       BranchAddComponent,
       ViewTeamComponent,
       RightsComponent 
  ],
  imports: [
    CommonModule,
    MatDialogModule,
    MatTabsModule,
    MatFormFieldModule,
    MatIconModule,
    MatSelectModule,
    MatToolbarModule,
    NgxMatSelectSearchModule,
    MatSlideToggleModule,
    MatAutocompleteModule,
    MatDatepickerModule,
    MatInputModule,
    MatNativeDateModule,
    DataTablesModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    EmployeeRoutingModule
  ],
  entryComponents:[AddVerticalComponent,AddEmployeeComponent],
  schemas:[CUSTOM_ELEMENTS_SCHEMA]
})
export class EmployeeModule { }
