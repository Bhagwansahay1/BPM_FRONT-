import { NgModule } from '@angular/core'
import { RouterModule, Routes } from '@angular/router'

const routes: Routes = [
  {
    path: '', //login page
    loadChildren: () =>
      import('./modules/login/login.module').then(m => m.LoginModule)
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('./modules/dashboard/dashboard.module').then(
        m => m.DashboardModule
      )
  },
  {
    path: 'employee-management',
    loadChildren: () =>
      import('./modules/employee/employee.module').then(m => m.EmployeeModule)
  },
  {
    path: 'business-master',
    loadChildren: () =>
      import('./modules/business-master/business-master.module').then(
        m => m.BusinessMasterModule
      )
  },
  {
    path: 'business-login',
    loadChildren: () =>
      import('./modules/business-login/business-login.module').then(
        m => m.BusinessLoginModule
      )
  },
  {
    path: 'reports',
    loadChildren: () =>
      import('./modules/reports/reports.module').then(m => m.ReportsModule)
  },
  {
    path: 'posp-management',
    loadChildren: () =>
      import('./modules/posp-management/posp-management.module').then(
        m => m.PospManagementModule
      )
  },
  {
    path: 'my-posp',
    loadChildren: () =>
      import('./modules/my-posp/my-posp.module').then(m => m.MyPospModule)
  },
  {
    path: 'offline-quote',
    loadChildren: () =>
      import('./modules/offline-quote/offline-quote.module').then(
        m => m.OfflineQuoteModule
      )
  },
  {
    path: 'my-cases',
    loadChildren: () =>
      import('./modules/my-cases/my-cases.module').then(m => m.MyCasesModule)
  },
  {
    path: 'profile',
    loadChildren: () =>
      import('./modules/profile/profile.module').then(m => m.ProfileModule)
  },
  {
    path: 'tools',
    loadChildren: () =>
      import('./modules/tools/tools.module').then(m => m.ToolsModule)
  },
  {
    path: 'service-provider',
    loadChildren: () =>
      import('./modules/service-provider/service-provider.module').then(
        m => m.ServiceProviderModule
      )
  },
  {
    path: 'posp-business-login',
    loadChildren: () =>
      import('./modules/pos-business-login/pos-business-login.module').then(
        m => m.PosBusinessLoginModule
      )
  },
  {
    path: 'training',
    loadChildren: () =>
      import('./modules/training/training.module').then(m => m.TrainingModule)
  },
  {
    path: 'exam',
    loadChildren: () =>
      import('./modules/exam/exam.module').then(m => m.ExamModule)
  },
  {
    path: 'epc',
    loadChildren: () =>
      import('./modules/EPC/epc.module').then(m => m.EpcModule)
  },
  {
    path: 'epc-lead-management',
    loadChildren: () =>
      import('./modules/EPC-lead-management/epc-management.module').then(m => m.EpcManagementModule)
  },
  {
    path: 'notification',
    loadChildren: () =>
      import('./modules/Notification/Notification.module').then(m => m.NotificationModule)
  },
  {
    path: 'business-auth',
    loadChildren: () =>
      import('./modules/businessAuthority/business-authority.module').then(m => m.BusinessAuthorityModule)
  },
  {
    path: 'rm-auth',
    loadChildren: () =>
      import('./modules/RMAuthority/RM-authority.module').then(m => m.RMAuthorityModule)
  },
  {
    path: 'endorsement',
    loadChildren: () =>
      import('./modules/Endorsement/endorsement.module').then(m => m.EndorsementModule)
  },
  {
    path: 'payout',
    loadChildren: () =>
      import('./modules/Account-management/accountManagement.module').then(m => m.AccountManagementModule)
  },
  {
    path: 'my-rewards',
    loadChildren: () =>
      import('./modules/My-Rewards/rewards.module').then(m => m.MyRewardsModule)
  },
  {
    path: 'otp',
    loadChildren: () =>
      import('./modules/OTP/otp.module').then(m => m.OtpModule)
  },
  {
    path: 'claim',
    loadChildren: () =>
      import('./modules/Claim/claim.module').then(m => m.ClaimModule)
  },
  {
    path: 'renewal',
    loadChildren: () =>
      import('./modules/Renewal-desk/renewalDesk.module').then(m => m.RenewalDeskModule)
  },
  {
    path: 'pi-po',
    loadChildren: () =>
      import('./modules/PI-PO/payIn-payOut.module').then(m => m.PayINPayOutModule)
  },
 
]

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
