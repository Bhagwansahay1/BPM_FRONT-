import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'
import { ReactiveFormsModule } from '@angular/forms'
import { PayInComponent } from './pay-in/payIn'
import { AddPayInRuleComponent } from './addRulePayIn/addRulePayIn'
import { PayInActionComponent } from './actionPayIn-rule/actionPayInRule'


const routes: Routes = [
  { path: 'pay-in', component: PayInComponent},
  { path: 'pay-in/add', component: AddPayInRuleComponent},
    // { path: 'pay-in/action/:id', component: PayInActionComponent },
]

@NgModule({
  imports: [RouterModule.forChild(routes), ReactiveFormsModule],
  exports: [RouterModule],
  schemas: [NO_ERRORS_SCHEMA]
})
export class PayInPayOutRouting { }
