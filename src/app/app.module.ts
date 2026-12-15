import { NgModule,CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { ToastrModule } from 'ngx-toastr';
import { NgxSpinnerModule } from "ngx-spinner";
import { MatDialogModule } from '@angular/material/dialog';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './common-components/header/header.component';
import { FooterComponent } from './common-components/footer/footer.component';
import { SidebarComponent } from './common-components/sidebar/sidebar.component';
import { ExcelExportComponent } from './modules/common-models/excel-export/excel-export.component';
import { SrDetailsComponent } from './modules/common-models/sr-details/sr-details.component';
import { SessionExpiredComponent } from './common-components/session-expired/session-expired.component';
import { NgChartsModule } from 'ng2-charts';
import { ChartComponent } from './common-components/chart/chart.component';

@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    FooterComponent,
    SidebarComponent,
    ExcelExportComponent,
    SrDetailsComponent,
    SessionExpiredComponent,
    // ChartComponent
 ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    BrowserAnimationsModule,
    NgxSpinnerModule,
    MatDialogModule,
    // NgChartsModule,
    ToastrModule.forRoot()
  ],
  entryComponents:[ExcelExportComponent,SrDetailsComponent],
  providers: [],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  bootstrap: [AppComponent]
})
export class AppModule { }
