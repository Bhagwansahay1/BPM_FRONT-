import { Component } from '@angular/core'
import { ApiService } from 'src/app/utl/api.service'

@Component({
  selector: 'app-training-session',
  templateUrl: './training-session.component.html',
  styleUrls: ['./training-session.component.css']
})
export class TrainingSessionComponent {
  row: any = []
  contentHtmlStr: any = ''

  interval: any
  display: any

  id: any = 0
  module_id: any = 0
  total_spend_minutes: any = 0
  nextBtn: any = 0
  TraningStatus: any = ''

  constructor (public api: ApiService) {}

  ngOnInit () {
    this.getData()
  }

  ReviewModule (module_id: any) {
    let postData = {
      module_id: module_id
    }
    this.api.IsLoading()
    this.api
      .HttpPost(
        // 'v1/training/TrainingModules/getReviewModule?module_id=' + module_id
        'v1/bpm/training/getReviewModule',
        postData
      )
      .then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.row = result['data']
            //this.module_id = result['module_id'];
            //this.id = this.row['id'];
            //this.TraningStatus = result['TraningStatus'];
            //this.total_spend_minutes = this.row['total_spend_time'];
            this.contentHtmlStr = this.row['data']['content']
          } else {
            this.api.toast('warning', result['message'])
          }
        },
        err => {
          // Error log
          //console.log(err.message);
          this.api.HideLoading()
          //alert(err.message);
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
  }

  getData () {
    this.api.IsLoading()
    // this.api.HttpGet('v1/training/TrainingModules/getCurrentModule?id='+this.id+'&module_id='+this.module_id).then((result:any) => {
    this.api.HttpPost('v1/bpm/training/getCurrentModule', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.row = result['data']
          this.module_id = result['data']['module_id']
          this.id = this.row['data']['id']
          this.TraningStatus = result['data']['TrainingStatus']
          this.total_spend_minutes = this.row['total_spend_time']
          this.contentHtmlStr = this.row['data']['content']
          this.StartModuleReading()
        } else {
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        // Error log
        //console.log(err.message);
        this.api.HideLoading()
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  storeModuleTime () {
    console.log('IDDDD', this.id)
    if (this.TraningStatus == 'Pending') {
      let postData = {
        id: this.id
      }
      this.api.HttpPost('v1/bpm/training/storeModuleTime', postData).then(
        (result: any) => {
          if (result['status'] == true) {
          } else {
            //this.api.toast('warning',result['message']);
          }
        },
        err => {
          // Error log
          //console.log(err.message);
        }
      )
    }
  }

  StartModuleReading () {
    var TotalTime = this.total_spend_minutes //179;
    //console.log("TotalTime Time :- " + TotalTime);
    var countdown = TotalTime * 1000 //TotalTime * 60 * 1000; // 30 minutes

    var size = 2

    this.interval = setInterval(() => {
      countdown += 1000

      var hours =
        '000000000' +
        Math.floor((countdown % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      hours = hours.substr(hours.length - size)

      var minutes =
        '000000000' + Math.floor((countdown % (1000 * 60 * 60)) / (1000 * 60))
      minutes = minutes.substr(minutes.length - size)

      var seconds = '000000000' + Math.floor((countdown % (1000 * 60)) / 1000)
      seconds = seconds.substr(seconds.length - size)

      // var min = Math.floor(countdown / (60 * 1000));
      // var sec = Math.floor((countdown - (min * 60 * 1000)) / 1000);

      //console.log(countdown);

      if (hours == '03' && minutes == '00' && seconds == '00') {
        //countdown <= 0
        //alert("Module completed!");
        clearInterval(this.interval)

        this.nextBtn = 1

        //doSomething();
      } else {
        //console.log(hours+ ":" +minutes + ":" + seconds);

        this.display = hours + ':' + minutes + ':' + seconds

        // if(hours!='00'){
        //   this.display = hours+ ":" +minutes + ":" + seconds;
        // }else if(hours=='00' && minutes!='00'){
        //   this.display = minutes + ":" + seconds;
        // }else{
        //   this.display = seconds;
        // }
        this.storeModuleTime()
      }
    }, 1000) //1000ms. = 1sec.
  }

  NextModule () {
    if (
      this.module_id == 1 ||
      this.module_id == 2 ||
      this.module_id == 3 ||
      this.module_id == 4 ||
      this.module_id == 5
    ) {
      this.getData()
      this.nextBtn = 0
    }
  }
}
