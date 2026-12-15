import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CreateRequestComponent } from './create-request/create-request.component';
import { ViewRequestsComponent } from './view-requests/view-requests.component';
import { ViewRequestByIdComponent } from './view-request-by-id/view-request-by-id.component';

const routes: Routes = [
  { path:'create-request' , component: CreateRequestComponent},
  { path:'view-requests' , component: ViewRequestsComponent},
  { path:'view-request/:id' , component: ViewRequestByIdComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OfflineQuoteRoutingModule { }
