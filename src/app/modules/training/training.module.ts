import { NgModule,CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { DataTablesModule } from "angular-datatables";
import { TrainingRoutingModule } from './training-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { EditorModule } from '@tinymce/tinymce-angular';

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

import { TrainingModuleReportComponent } from './training-module-report/training-module-report.component';
import { TrainingModuleViewComponent } from './modals/training-module-view/training-module-view.component';
import { TrainingSessionComponent } from './training-session/training-session.component';
import { StartTrainingComponent } from './start-training/start-training.component';


@NgModule({
  declarations: [
    TrainingModuleReportComponent,
    TrainingModuleViewComponent,
    TrainingSessionComponent,
    StartTrainingComponent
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
    DataTablesModule,
    MatInputModule,
    MatNativeDateModule,
    FormsModule,
    ReactiveFormsModule,
    SharedModule,
    EditorModule,
    TrainingRoutingModule
  ]
})
export class TrainingModule { }
