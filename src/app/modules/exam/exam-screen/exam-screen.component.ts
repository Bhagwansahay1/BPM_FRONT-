import { Component } from '@angular/core'
import { ApiService } from 'src/app/utl/api.service'
import { Router } from '@angular/router'

@Component({
  selector: 'app-exam-screen',
  templateUrl: './exam-screen.component.html',
  styleUrls: ['./exam-screen.component.css']
})
export class ExamScreenComponent {
  questions: any = []
  totalquestions: any = 0
  activeQuestion: any = 0

  un_answered: any = 0
  answered: any = 0
  review: any = 0
  interval: any
  display: any
  total_time: any = 0
  result_id: any = 0

  constructor (public api: ApiService, public router: Router) {}

  ngOnInit () {
    this.getData()
  }

  StartExamTime () {
    var TotalTime = 60 - this.total_time //minutes
    //console.log("TotalTime Time :- " + TotalTime);
    var countdown = TotalTime * 60 * 1000 // 30 minutes

    var size = 2

    this.interval = setInterval(() => {
      countdown -= 1000

      var minutes =
        '000000000' + Math.floor((countdown % (1000 * 60 * 60)) / (1000 * 60))
      minutes = minutes.substr(minutes.length - size)

      var seconds = '000000000' + Math.floor((countdown % (1000 * 60)) / 1000)
      seconds = seconds.substr(seconds.length - size)

      // var min = Math.floor(countdown / (60 * 1000));
      // var sec = Math.floor((countdown - (min * 60 * 1000)) / 1000);

      //console.log(countdown);

      if (countdown <= 0) {
        //countdown <= 0
        alert('Exam time out!')
        clearInterval(this.interval)
        this.submitExam()
        //doSomething();
      } else {
        //console.log(hours+ ":" +minutes + ":" + seconds);

        this.display = minutes + ':' + seconds

        this.storeExamTime()
      }
    }, 1000) //1000ms. = 1sec.
  }

  getData () {
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/exam/Exam', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.questions = result['data']['data']
          this.totalquestions = result['total_questions']

          this.total_time = result['data']['data']['total_time']

          this.result_id = result['data']['result_id']

          this.questions[this.activeQuestion]['question_status'] = 2

          this.StartExamTime()
          this.summery()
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

  goToQuestion (index: any) {
    //question_status = 1=answered,2=un-answered,3=review,

    this.activeQuestion = index

    //this.questions[this.activeQuestion]['question_status'] = 1;
  }

  summery () {
    this.un_answered = 0
    this.answered = 0
    this.review = 0
    if (this.questions.length > 0) {
      for (var i = 0; i < this.questions.length; i++) {
        if (this.questions[i]['question_status'] == 1) {
          this.answered = this.answered + 1
        } else if (this.questions[i]['question_status'] == 2) {
          this.review = this.review + 1
        } else {
          this.un_answered = this.un_answered + 1
        }
      }
    }
  }
  SaveAndNext () {
    var q_id = this.questions[this.activeQuestion]['id']
    var user_answer = this.questions[this.activeQuestion]['user_answer']

    let postData = {
      q_id: q_id,
      user_answer: user_answer,
      result_id: this.result_id
    }
    // this.api.HttpGet('v1/exam/Exam/save?q_id='+q_id+'&user_answer='+user_answer+'&result_id='+this.result_id).then((result:any) => {
    this.api.HttpPost('v1/bpm/exam/save', postData).then(
      (result: any) => {
        //this.api.HideLoading();

        if (result['status'] == 'success') {
          if (user_answer != '') {
            this.questions[this.activeQuestion]['question_status'] = 1
          } else {
            this.questions[this.activeQuestion]['question_status'] = 2
          }

          //console.log(this.activeQuestion);

          if (this.totalquestions == this.activeQuestion + 1) {
          } else {
            this.activeQuestion = this.activeQuestion + 1
            this.summery()
          }
        } else {
          //this.api.toast('warning',result['message']);
        }
      },
      err => {
        // Error log
        //console.log(err.message);
      }
    )

    //}else{

    // if(user_answer!=''){
    //   this.questions[this.activeQuestion]['question_status'] = 1;
    // }else{
    //   this.questions[this.activeQuestion]['question_status'] = 2;
    // }

    // this.activeQuestion = this.activeQuestion+1;

    // this.summery();

    //}
  }

  Previous () {
    this.activeQuestion = this.activeQuestion - 1
  }

  FinishExam () {
    if (confirm('Are you sure!') == true) {
      this.submitExam()
    }
  }

  submitExam () {
    clearInterval(this.interval)

    let postData = {
      result_id: this.result_id
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/exam/finish', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['message'])

          this.router.navigate(['/exam/result'])
        } else {
          //alert(result['message']);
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

  storeExamTime () {
    let postData = {
      result_id: this.result_id
    }

    //if(this.TraningStatus=='Pending'){

    //this.api.IsLoading();
    // this.api.HttpGet('v1/exam/Exam/storeExamTime?result_id='+this.result_id).then((result:any) => {
    this.api.HttpPost('v1/bpm/exam/storeExamTime', postData).then(
      (result: any) => {
        //this.api.HideLoading();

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

    //}
  }
}
