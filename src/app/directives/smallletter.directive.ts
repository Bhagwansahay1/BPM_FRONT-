import { Directive,HostListener,ElementRef } from '@angular/core';

@Directive({
  selector: '[smallLetter]'
})
export class SmallletterDirective {
 
  constructor (private el: ElementRef) {

  }
  
  // check for keypress event in input field, allow only those that matches the regex
  @HostListener ('keyup', ['$event'])
  onKeyUp (event:any) {
    this.el.nativeElement.value = this.el.nativeElement.value.toLowerCase();
  }

}
