import { Component } from '@angular/core';
import { ApiService } from 'src/app/utl/api.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-start-training',
  templateUrl: './start-training.component.html',
  styleUrls: ['./start-training.component.css']
})
export class StartTrainingComponent {
  

  constructor(
    public api: ApiService,
    public router : Router
  ) {

     

  }

  ngOnInit() {
     

  }



  statNow(){
    if (confirm("Are you sure!") == true) {
      this.router.navigate(['/training']);
    }

  }


}
