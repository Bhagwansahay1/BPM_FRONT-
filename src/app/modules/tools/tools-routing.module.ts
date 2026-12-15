import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PosMappingComponent } from './pos-mapping/pos-mapping.component';
import { OfflineBulkSrComponent } from './offline-bulk-sr/offline-bulk-sr.component';
import { PasswordManagerComponent } from './password-manager/password-manager.component';

const routes: Routes = [
  {
   path:'posp-mapping',component:PosMappingComponent
  },
  {
    path:'offline-sr',component:OfflineBulkSrComponent
   },
   {
    path:'password-manager',component:PasswordManagerComponent
   }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ToolsRoutingModule { }
