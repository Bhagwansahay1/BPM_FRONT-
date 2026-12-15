import { Component, Inject, OnInit, ElementRef, ViewChild } from '@angular/core'
import { FormBuilder, FormGroup, Validators } from '@angular/forms'
import { ApiService } from 'src/app/utl/api.service'
import { ChatService } from 'src/app/utl/chat.service'
import { Router, ActivatedRoute } from '@angular/router'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'
import * as CryptoJS from 'crypto-js'
@Component({
  selector: 'app-view-request-by-id',
  templateUrl: './view-request-by-id.component.html',
  styleUrls: ['./view-request-by-id.component.css']
})
export class ViewRequestByIdComponent {
  @ViewChild('chatBox') private chatBox!: ElementRef

  id: any = 0
  row: any = []
  preferredInsArr: any = []
  insurerArr: any = []

  acceptQuote_Id: any = 0
  acceptQuote_Remark: any = ''
  searchTxt: string = ''
  newMessage: string = ''

  messages: any = []

  selectedFiles!: File
  quoteFile_1!: any
  quoteFile_2!: any
  quoteFile_3!: any
  quoteFile_4!: any
  quoteFile_5!: any
  recomend_file!: any
  payment_proof!: any
  policy_pdf!: any
  messagetype: string = 'text'
  encryptedMessage: string = ''
  chatPayload: any = {}
  docNames: any = []
  otherDocsArray: any = {}
  offlineQuoteDocument: any = []
  recommend: any = false
  recommendArr: any
  container: HTMLElement | any

  constructor (
    public api: ApiService,
    public chat: ChatService,
    private formBuilder: FormBuilder,
    public router: Router,
    public activatedRoute: ActivatedRoute,
    public sanitizer: DomSanitizer
  ) {
    this.id = this.activatedRoute.snapshot.paramMap.get('id')
    if (typeof this.id === 'undefined' || this.id == null) {
      this.id = 0
    }

    this.getData()
    this.getInsurer()

    this.getChatMessages()

    this.docNames = [
      'RC_Copy_Front',
      'RC_Copy_Back',
      'aadhar_card_front',
      'aadhar_card_back',
      'pancard',
      'other'
    ]
  }

  ngOnInit () {
    this.chat.getNewMessage().subscribe((message: any) => {
      if (message.reference_id == this.id) {
        this.getChatMessages()
      }
    })
  }

  private getNextOtherName (): string {
    const base = 'other'
    const reBase = /^other$/
    const reNum = /^other_(\d+)$/

    // Collect all names from local + API
    const names = new Set<string>()

    // From local list (strings)
    if (Array.isArray(this.docNames)) {
      this.docNames.forEach((n: any) => typeof n === 'string' && names.add(n))
    }

    // From API list (objects having doc_name)
    if (Array.isArray(this.offlineQuoteDocument)) {
      this.offlineQuoteDocument.forEach((d: any) => {
        if (d && typeof d.doc_name === 'string') names.add(d.doc_name)
      })
    }

    // Find max suffix among other / other_N
    let foundAny = false
    let maxIndex = -1 // -1 => none found; base=0; other_1=1, etc.

    names.forEach(name => {
      if (reBase.test(name)) {
        foundAny = true
        if (maxIndex < 0) maxIndex = 0
      } else {
        const m = reNum.exec(name)
        if (m) {
          foundAny = true
          const n = parseInt(m[1], 10)
          if (!Number.isNaN(n) && n > maxIndex) maxIndex = n
        }
      }
    })

    // If nothing exists anywhere → start with "other"
    if (!foundAny) return base

    // Otherwise continue after the highest suffix
    return `other_${maxIndex + 1}`
  }

  // Call this to add the next entry to *your local* docNames
  addOtherEntry () {
    const next = this.getNextOtherName()
    if (!this.docNames.includes(next)) {
      this.docNames.push(next)
    }
  }

  removeLastOtherEntry () {
    for (let i = this.docNames.length - 1; i >= 0; i--) {
      if (/^other(_\d+)?$/.test(this.docNames[i])) {
        this.docNames.splice(i, 1) // remove last "other" or "other_*"
        break
      }
    }
  }

  private scrollToBottom () {
    this.chatBox.nativeElement.scrollTop =
      this.chatBox.nativeElement.scrollHeight
  }

  safeUrl (url: string) {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url)
  }

  //chat
  sendMessage () {
    if (this.newMessage != '') {
      if (this.messagetype == 'text') {
        this.chatPayload = {
          id: this.id,
          type: this.messagetype,
          message: this.newMessage
        }
      } else {
        this.chatPayload = {
          id: this.id,
          type: this.messagetype,
          attachment: this.encryptedMessage,
          message: this.newMessage
        }
      }
      //this.api.IsLoading();
      this.api.HttpPost('v1/bpm/sendMessage', this.chatPayload).then(
        (result: any) => {
          //this.api.HideLoading();

          if (result['status'] == 'success') {
            this.chat.sendMessage({ text: this.newMessage, id: this.id })

            console.log('Typeeeeeee', this.row.user_id, this.row.action_user_id)

            if (this.api.GetUserData('Type') == 1) {
              this.chat.sendPushNotification({
                text: this.newMessage,
                id: this.id,
                userId: String(this.row?.user_id)
              })
            } else if (this.api.GetUserData('Type') == 3) {
              this.chat.sendPushNotification({
                text: this.newMessage,
                id: this.id,
                userId: String(this.row?.user_id)
              })
            } else {
              this.chat.sendPushNotification({
                text: this.newMessage,
                id: this.id,
                userId: String(this.row?.action_user_id)
              })
            }

            this.newMessage = ''
          } else {
            //alert(result['message']);
            //this.api.toast('warning',result['message']);
          }
        },
        err => {
          // Error log
          //this.api.HideLoading();
          //alert(err.message);
          //this.api.toast('error',err.error.errors[0].displayMessage);
        }
      )
    }
  }

  sanitizeInput (event: Event, name: string): void {
    const inputElement = event.target as HTMLInputElement
    if (name == 'quote_id') {
      inputElement.value = inputElement.value
        .replace(/[^a-zA-Z0-9@.]/g, '')
        .substring(0, 100)
      const atCount = (inputElement.value.match(/@/g) || []).length
      const dotCount = (inputElement.value.match(/\./g) || []).length

      if (atCount > 1 || dotCount > 2) {
        inputElement.value = inputElement.value.slice(0, -1) // Remove the last invalid character
      }
    }
  }

  UploadAttachment (event: any) {
    this.selectedFiles = event.target.files[0]

    if (event.target.files && event.target.files[0]) {
      var str = this.selectedFiles.name
      var ar = str.split('.')
      var ext
      for (var i = 0; i < ar.length; i++) ext = ar[i].toLowerCase()

      if (
        ext == 'xlsx' ||
        ext == 'pdf' ||
        ext == 'png' ||
        ext == 'jpg' ||
        ext == 'jpeg' ||
        ext == 'gif'
      ) {
        var file_size = event.target.files[0]['size']
        const Total_Size = Math.round(file_size / 1024)

        if (Total_Size >= 1024 * 5) {
          // allow only 2 mb
          this.api.toast('warning', 'File size is greater than 5 mb')
        } else {
          const formData = new FormData()
          formData.append('id', this.id)
          formData.append('type', 'attachment')
          formData.append('attachment', this.selectedFiles)

          this.api.IsLoading()
          this.api.HttpPost('v1/tools/Chat/save', formData).then(
            (result: any) => {
              this.api.HideLoading()

              if (result['status'] == true) {
                this.chat.sendMessage({ text: this.newMessage, id: this.id })
                this.newMessage = ''
              } else {
                //alert(result['message']);
                this.api.toast('warning', result['message'])
              }
            },
            err => {
              this.api.HideLoading()
              //this.api.toast('warning',err.message);
            }
          )
        }
      } else {
        this.api.toast(
          'warning',
          'Please choose vaild file type! Example :- png,jpg,pdf,xlsx'
        )
      }
    }
  }

  ViewDocument (url: any) {
    window.open(url, '', 'left=100,top=50,location=no,width=800%,height=600')
  }

  getChatMessages () {
    let postData = {
      id: this.id
    }
    //this.api.IsLoading();
    this.api.HttpPost('v1/bpm/getMessages', postData).then(
      (result: any) => {
        //this.api.HideLoading();

        if (result['status'] == 'success') {
          this.messages = result['data'].map((item: any) => {
            return {
              ...item,
              divClass:
                item.userName.trim() == this.api.GetUserData('Name')?.trim()
                  ? 'left'
                  : 'right'
            }
          })

          this.scrollToBottom()
        } else {
        }
      },
      err => {
        //this.api.HideLoading();
        //this.api.toast('error',err.error.errors[0].displayMessage);
      }
    )
  }

  //chat

  getInsurer () {
    this.api.HttpPost('v1/bpm/getOfflineInsurer', {}).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.insurerArr = result['data']['insurers']
          this.getData()
        } else {
          alert(result['message'])
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  getData () {
    let postData = {
      id: this.id
    }
    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/getOfflineQuoteDetails', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] === 'success') {
          this.row = result['data']
          if (
            result['data']['ins_ids'] != '' ||
            result['data']['ins_ids'] != null ||
            result['data']['ins_ids'] != undefined
          ) {
            var a = result['data']['ins_ids']?.split(',').map(Number)
            this.preferredInsArr = this.insurerArr.filter(
              (ins: { insurerId: number }) => a?.includes(ins.insurerId)
            )
          }

          this.row['preferredInsurer'] = this.row['preferredInsurer'].map(
            (ins: any) => {
              const match = this.insurerArr.find(
                (i: any) => i.insurerId === ins.insurer_id
              )
              return {
                ...ins,
                ins_name: match ? match.insurerName : null // add insurer name
              }
            }
          )

          this.offlineQuoteDocument = result['data']['offlineQuoteDocument']
          const existingDocs = new Set(
            this.offlineQuoteDocument.map((doc: any) => doc.doc_name)
          )
          this.docNames = this.docNames.filter(
            (doc: any) => !existingDocs.has(doc)
          )

          console.log(
            'this.row[',
            'preferredInsurer]',
            this.row['preferredInsurer']
          )
          console.log('this.preferredInsArr', this.preferredInsArr)
          console.log(
            'this.row[',
            'preferredInsurer]',
            this.row['preferredInsurer']
          )
        } else {
          alert(result['message'])
          this.api.toast('warning', result['message'])
        }
      },
      (err: any) => {
        this.api.HideLoading()
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  recommendQuote () {
    this.recommend = !this.recommend
  }

  setData (e: any, index: any, type: string) {
    // Decide which array to use
    let targetArr: any[] =
      index === 'rec' ? this.recommendArr : this.preferredInsArr

    // Ensure array exists
    if (!targetArr) {
      targetArr = []
      if (index === 'rec') {
        this.recommendArr = targetArr
      } else {
        this.preferredInsArr = targetArr
      }
    }

    // Ensure index exists with default structure
    if (!targetArr[index]) {
      targetArr[index] = {
        insurer_id: '',
        remark: '',
        gross_premium: ''
      }
    }

    // Update the field
    targetArr[index][type] = e.target.value
  }

  // setData (e: any, index: any, type: string) {
  //   // Ensure preferredInsArr exists
  //   if (!this.preferredInsArr) {
  //     this.preferredInsArr = []
  //   }

  //   // Ensure index exists with default structure
  //   if (!this.preferredInsArr[index]) {
  //     this.preferredInsArr[index] = {
  //       insurer_id: '',
  //       remark: '',
  //       gross_premium: ''
  //     }
  //   }

  //   // Update the field
  //   this.preferredInsArr[index][type] = e.target.value
  // }

  // setDataIn_Insurer (e: any, index: number, type: string) {
  //   // Ensure preferredInsArr exists
  //   if (!this.preferredInsArr) {
  //     this.preferredInsArr = []
  //   }

  //   // Ensure index exists with default structure
  //   if (!this.preferredInsArr[index]) {
  //     this.preferredInsArr[index] = {
  //       insurer_id: '',
  //       remark: '',
  //       gross_premium: ''
  //     }
  //   }

  //   // Update the field
  //   this.preferredInsArr[index][type] = e

  //   // If the updated field is insurer_id → match from insurerArr and append all values
  //   if (type === 'insurer_id') {
  //     const matchedInsurer = this.insurerArr.find(
  //       (ins: any) => ins.insurer_id == e
  //     )
  //     if (matchedInsurer) {
  //       // Merge insurer data into preferredInsArr[index] while keeping remark/gross_premium intact
  //       this.preferredInsArr[index] = {
  //         ...this.preferredInsArr[index],
  //         ...matchedInsurer
  //       }
  //     }
  //   }
  // }

  setDataIn_Insurer (e: any, index: any, type: string) {
    // ---------- For recommendArr (object) ----------
    if (index === 'rec') {
      if (!this.recommendArr) {
        this.recommendArr = {
          insurer_id: '',
          remark: '',
          gross_premium: '',
          quote_file: ''
        }
      }

      if (type === 'insurer_id') {
        const matchedInsurer = this.insurerArr.find(
          (ins: any) => ins.insurer_id == e
        )

        if (matchedInsurer) {
          // overwrite recommendArr directly (no nested rec)
          this.recommendArr = {
            ...matchedInsurer,
            ...this.recommendArr,
            insurer_id: e
          }
        }
      } else {
        this.recommendArr[type] = e.target ? e.target.value : e
      }

      return
    }

    // ---------- For preferredInsArr (array) ----------
    if (!this.preferredInsArr) {
      this.preferredInsArr = []
    }

    if (!this.preferredInsArr[index]) {
      this.preferredInsArr[index] = {
        insurer_id: '',
        remark: '',
        gross_premium: '',
        quote_file: ''
      }
    }

    this.preferredInsArr[index][type] = e

    if (type === 'insurer_id') {
      const matchedInsurer = this.insurerArr.find(
        (ins: any) => ins.insurer_id == e
      )
      if (matchedInsurer) {
        this.preferredInsArr[index] = {
          ...matchedInsurer,
          ...this.preferredInsArr[index]
        }
      }
    }
  }

  PreferredLimit (e: any) {
    for (var i = 0; i < this.row['insurers'].length; i++) {
      if (e.length > 2) {
        if (e.indexOf(this.row['insurers'][i]['id']) !== -1) {
          this.row['insurers'][i]['is_disable'] = '1'
        } else {
          this.row['insurers'][i]['is_disable'] = '2'
        }
      } else {
        this.row['insurers'][i]['is_disable'] = '1'
      }
    }
  }

  async UploadDocss (event: any, index: any) {
    this.selectedFiles = event.target.files[0]
    if (event.target.files && this.selectedFiles) {
      const str = this.selectedFiles.name
      const ar = str.split('.')
      const ext = ar[ar.length - 1].toLowerCase()

      if (['png', 'jpeg', 'jpg', 'pdf'].includes(ext)) {
        const file_size = this.selectedFiles.size
        const Total_Size = Math.round(file_size / 1024)

        if (Total_Size >= 1024 * 5) {
          this.api.toast('error', 'File size is greater than 5 MB')
          // this.clearFileControl(Type)
        } else {
          // Encrypt the file and set the encrypted string to the respective field
          try {
            const encryptedString = await this.api.encryptAPI(
              this.selectedFiles
            )
            if (encryptedString) {
              // Set the encrypted file value to the respective form control based on the Type
              if (index == 0) {
                this.quoteFile_1 = encryptedString
              } else if (index == 1) {
                this.quoteFile_2 = encryptedString
              } else if (index == 2) {
                this.quoteFile_3 = encryptedString
              } else if (index == 3) {
                this.quoteFile_4 = encryptedString
              } else if (index == 4) {
                this.quoteFile_5 = encryptedString
              } else if (index == 'payment_proof') {
                this.payment_proof = encryptedString
              } else if (index == 'policy_pdf') {
                this.policy_pdf = encryptedString
              } else if (index == 'chat') {
                this.messagetype = 'attachment'
                this.newMessage = this.selectedFiles.name
                this.encryptedMessage = encryptedString
                this.sendMessage()
                this.messagetype = 'text'
              } else if (index == 'rec') {
                this.recomend_file = encryptedString
              } else {
                if (!this.otherDocsArray) {
                  this.otherDocsArray = {}
                }
                this.otherDocsArray[index] = encryptedString
              }
            }
          } catch (error) {
            console.error('Encryption failed:', error)
            this.api.toast('error', 'File encryption failed')
            // this.clearFileControl(Type)
          }
        }
      } else {
        this.api.toast(
          'error',
          'Please choose a valid file! Example: PNG, JPEG, JPG, PDF'
        )
        // this.clearFileControl(Type)
      }
    }
  }

  addAditionalDocuments () {
    let postData = {
      id: this.id,
      documents: this.otherDocsArray
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/addAditionalDocuments', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['message'])
          window.location.reload()
        } else {
          //alert(result['message']);
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  // clearFileControl (Type: string) {
  //   const control = this.form_IV.get(Type)
  //   if (control) control.setValue('')
  // }

  SubmitQuote () {
    if (this.recommend) {
      let arr = {
        ...this.recommendArr,
        quote_file: this.recomend_file
      }
      let matchedIns = this.insurerArr.find((item: any) => {
        return item.insurerId == arr.insurerId
      })
      this.recommendArr = {
        ...matchedIns,
        gross_premium: arr.rec.gross_premium,
        insurerId: arr.insurerId,
        remark: arr.rec.remark,
        quote_file: arr.quote_file,
        isRecomended: 1
      }
    }
    var total = 0
    for (var i = 0; i < this.preferredInsArr.length; i++) {
      if (this.preferredInsArr[i]['remark'] != '') {
        total++
      }
    }

    if (total > 0 || this.preferredInsArr.length == 0) {
      this.preferredInsArr.forEach((item: any, index: number) => {
        if (index === 0 && this.quoteFile_1) item.quote_file = this.quoteFile_1
        if (index === 1 && this.quoteFile_2) item.quote_file = this.quoteFile_2
        if (index === 2 && this.quoteFile_3) item.quote_file = this.quoteFile_3
        if (index === 3 && this.quoteFile_4) item.quote_file = this.quoteFile_4
        if (index === 4 && this.quoteFile_5) item.quote_file = this.quoteFile_5
      })

      if (this.recommend && this.recommendArr) {
        this.preferredInsArr.push(this.recommendArr)
      }

      let postData = {
        id: this.id,
        data: JSON.stringify(this.preferredInsArr)
      }

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/submitOfflineQuote', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.api.toast('success', result['message'])

            this.router.navigate(['/offline-quote/view-requests'])
          } else {
            //alert(result['message']);
            this.api.toast('warning', result['message'])
          }
        },
        err => {
          this.api.HideLoading()
          //alert(err.message);
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
    } else {
      this.api.toast('warning', 'Please choose at least one quote.')
    }
  }

  AcceptByPOSP () {
    if (this.acceptQuote_Id > 0) {
      if (this.acceptQuote_Remark != '') {
        const formData = new FormData()

        formData.append('id', this.id)
        formData.append('acceptQuote_Id', this.acceptQuote_Id)
        formData.append('acceptQuote_Remark', this.acceptQuote_Remark)

        let postData = {
          id: this.id,
          acceptQuote_Id: this.acceptQuote_Id,
          acceptQuote_Remark: this.acceptQuote_Remark
        }

        this.api.IsLoading()
        this.api.HttpPost('v1/bpm/acceptByPosp', postData).then(
          (result: any) => {
            this.api.HideLoading()

            if (result['status'] == 'success') {
              this.api.toast('success', result['message'])

              this.router.navigate(['/offline-quote/view-requests'])
            } else {
              //alert(result['message']);
              this.api.toast('warning', result['message'])
            }
          },
          err => {
            this.api.HideLoading()
            //alert(err.message);
            this.api.toast('error', err.error.errors[0].displayMessage)
          }
        )
      } else {
        this.api.toast('warning', 'Please enter the accpeted quote remark.')
      }
    } else {
      this.api.toast('warning', 'Please choose at least one quote.')
    }
  }

  SubmitPaymentLink () {
    this.row['preferredInsurer'] = this.row['preferredInsurer'].filter(
      (ins: any) => ins.is_accepted === 1
    )
    if (this.row['preferredInsurer'][0]['payment_link'] == '') {
      this.api.toast('warning', 'Please enter the payment link.')
    } else if (this.acceptQuote_Remark == '') {
      this.api.toast('warning', 'Please enter the payment link remark.')
    } else {
      const formData = new FormData()

      formData.append('id', this.id)
      formData.append('acceptQuote_Id', this.row['preferredInsurer'][0]['id'])
      formData.append(
        'payment_link',
        this.row['preferredInsurer'][0]['payment_link']
      )
      formData.append('acceptQuote_Remark', this.acceptQuote_Remark)

      let postData = {
        id: this.id,
        acceptQuote_Id: this.row['preferredInsurer'][0]['id'],
        payment_link: this.row['preferredInsurer'][0]['payment_link'],
        acceptQuote_Remark: this.acceptQuote_Remark
      }

      this.api.IsLoading()
      this.api.HttpPost('v1/bpm/submitPaymentLink', postData).then(
        (result: any) => {
          this.api.HideLoading()

          if (result['status'] == 'success') {
            this.api.toast('success', result['message'])

            this.router.navigate(['/offline-quote/view-requests'])
          } else {
            this.api.toast('warning', result['message'])
          }
        },
        err => {
          this.api.HideLoading()
          this.api.toast('error', err.error.errors[0].displayMessage)
        }
      )
    }
  }

  SubmitPaymentProof () {
    this.row['preferredInsurer'] = this.row['preferredInsurer'].filter(
      (ins: any) => ins.is_accepted === 1
    )

    let postData = {
      id: this.id,
      acceptQuote_Id: this.row['preferredInsurer'][0]['id'],
      payment_proof: this.payment_proof
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/submitPaymentProof', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['message'])

          this.router.navigate(['/offline-quote/view-requests'])
        } else {
          //alert(result['message']);
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  SubmitPolicyPDF () {
    this.row['preferredInsurer'] = this.row['preferredInsurer'].filter(
      (ins: any) => ins.is_accepted === 1
    )

    let postData = {
      id: this.id,
      acceptQuote_Id: this.row['preferredInsurer'][0]['id'],
      policy_pdf: this.policy_pdf
    }

    this.api.IsLoading()
    this.api.HttpPost('v1/bpm/submitPolicyPdf', postData).then(
      (result: any) => {
        this.api.HideLoading()

        if (result['status'] == 'success') {
          this.api.toast('success', result['message'])

          //this.router.navigate(['/offline-quote/view-requests']);

          window.location.reload()
        } else {
          //alert(result['message']);
          this.api.toast('warning', result['message'])
        }
      },
      err => {
        this.api.HideLoading()
        //alert(err.message);
        this.api.toast('error', err.error.errors[0].displayMessage)
      }
    )
  }

  async decryptString (
    secretKey: string,
    encryptedString: string
  ): Promise<string> {
    // Parse the encrypted string as Base64
    const input = CryptoJS.enc.Base64.parse(encryptedString)

    // Extract the IV (first 16 bytes) and the ciphertext (remaining bytes)
    const iv = CryptoJS.lib.WordArray.create(input.words.slice(0, 4), 16) // First 16 bytes (128 bits)
    const ciphertext = CryptoJS.lib.WordArray.create(
      input.words.slice(4),
      input.sigBytes - 16
    ) // Remaining bytes

    // Generate the key by hashing the secret key
    const hashedKey = CryptoJS.SHA256(secretKey)

    // Create a CipherParams object with the ciphertext
    const cipherParams = CryptoJS.lib.CipherParams.create({
      ciphertext: ciphertext
    })

    // Decrypt the ciphertext using the hashed key and IV
    const decrypted = CryptoJS.AES.decrypt(cipherParams, hashedKey, {
      iv: iv,
      mode: CryptoJS.mode.CTR,
      padding: CryptoJS.pad.NoPadding // NoPadding because CTR mode doesn't require padding
    })

    // Convert the decrypted data to a UTF-8 string
    return CryptoJS.enc.Utf8.stringify(decrypted)
  }

  async openDecryptedLink (encryptedUrl: string) {
    let secretKey = this.api.secretKey
    const decryptedUrl = await this.decryptString(secretKey, encryptedUrl)
    if (!decryptedUrl.startsWith('Error')) {
      // Open the decrypted URL in a new tab
      window.open(decryptedUrl, '_blank')
    } else {
      console.error('Failed to decrypt URL:', decryptedUrl)
    }
  }

  async copyClickBoard (encryptedUrl: string) {
    navigator.clipboard.writeText(encryptedUrl)
    this.api.toast('success', 'Payment Link Copied')
  }
}
