import { NgModule,CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { DataTablesModule } from "angular-datatables";
import { MyPospRoutingModule } from './my-posp-routing.module';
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


import { PospReportComponent } from './posp-report/posp-report.component';
import { AddPospComponent } from './add-posp/add-posp.component';
import { PospLeadsComponent } from './posp-leads/posp-leads.component';



@NgModule({
  declarations: [
    PospReportComponent,
    AddPospComponent,
    PospLeadsComponent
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
    MatDatepickerModule,MatInputModule,MatNativeDateModule,
    DataTablesModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    MyPospRoutingModule
  ]
})
export class MyPospModule { }
