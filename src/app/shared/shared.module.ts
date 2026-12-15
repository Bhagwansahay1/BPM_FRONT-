import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchPipe } from 'src/app/pipe/search.pipe';
import { SafeHtmlPipe } from '../pipe/safeHtml.pipe';
import { OnlynumberDirective } from 'src/app/directives/onlynumber.directive';
import { SmallletterDirective } from '../directives/smallletter.directive';
import { CamalcaseDirective } from '../directives/camalcase.directive';
import { DetailModelComponenet } from '../modules/common-models/detail-model/detailModel.component';

@NgModule({
  declarations: [SearchPipe,SafeHtmlPipe,OnlynumberDirective,SmallletterDirective,CamalcaseDirective,DetailModelComponenet],
  imports: [
    CommonModule
  ],
  exports:[SearchPipe,SafeHtmlPipe,OnlynumberDirective,SmallletterDirective,CamalcaseDirective,DetailModelComponenet],
})
export class SharedModule { }
