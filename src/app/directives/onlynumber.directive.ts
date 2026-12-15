import { Directive,HostListener,ElementRef, Input } from '@angular/core';

@Directive({
  selector: '[Onlynumber]'
})
export class OnlynumberDirective {

  regexStr = '^[0-9]+$';
 
  constructor (private el: ElementRef) {

  }
  // check for keypress event in input field, allow only those that matches the regex
  @HostListener ('keypress', ['$event'])
  onKeyPress (event:any) {
    return new RegExp(this.regexStr).test(event.key) ;
    //return event.target.value.toLowerCase();
  }

}
