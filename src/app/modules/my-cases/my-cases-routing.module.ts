import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';


import { MyPolicesComponent } from './my-polices/my-polices.component';
import { OnlineQuoteComponent } from './online-quote/online-quote.component';
import { DirectInternalLeadsComponent } from './direct-internal-leads/direct-internal-leads.component';

const routes: Routes = [
  { path:'policies/Motor' , component: MyPolicesComponent},
  { path:'online-quotation/Motor' , component: OnlineQuoteComponent},
  { path:'direct-leads/Motor' , component: DirectInternalLeadsComponent},
  { path:'internal-leads/Motor' , component: DirectInternalLeadsComponent},

  { path:'policies/Health' , component: MyPolicesComponent},
  { path:'online-quotation/Health' , component: OnlineQuoteComponent},
  { path:'direct-leads/Health' , component: DirectInternalLeadsComponent},
  { path:'internal-leads/Health' , component: DirectInternalLeadsComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MyCasesRoutingModule { }
