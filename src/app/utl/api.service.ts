import { Injectable } from '@angular/core'
import { HttpClient, HttpHeaders } from '@angular/common/http'
import { BehaviorSubject } from 'rxjs'
import { Router } from '@angular/router'
import { ToastrService } from 'ngx-toastr'
import { NgxSpinnerService } from 'ngx-spinner'

//import { environment } from 'src/environments/environment.development';

interface ApiResponse {
  status: string
  data: string
}
@Injectable({
  providedIn: 'root'
})
export class ApiService {
  env: string = 'prod' //dev,prod
  apiUrl: string = ''
  devUrl: string = 'http://localhost/bpm'
  result: any = ''
  error: any = ''
  secretKey: any = ''
  ABBREVIATIONS: any

  private messageSource = new BehaviorSubject({ IsLogged: 'FALSE' })
  currentMessage = this.messageSource.asObservable()

  constructor (
    private http: HttpClient,
    private router: Router,
    private toastr: ToastrService,
    private spinner: NgxSpinnerService
  ) {
    //this.apiUrl = (this.env=='prod')?'https://bpm.expertcapital.in/api':this.devUrl;
    //this.apiUrl = (this.env=='prod')?'https://bpm.expertcover.in/api':this.devUrl;
    //this.apiUrl = (this.env=='prod')?'https://bpm.insurance24.in/api':this.devUrl;
    // this.apiUrl = (this.env=='prod')?'https://bpmapi.insurefast.in/api':this.devUrl;
    // this.apiUrl = (this.env=='prod')?'https://api.flaskitsolutions.com/api':this.devUrl;

    var current_host = window.location.hostname

    if (current_host == 'bpm.expertcapital.in') {
      this.apiUrl =
        this.env == 'prod' ? 'https://bpmapi.expertcapital.in/api' : this.devUrl
      this.secretKey = 'expert@capit@luyfeg733werwd'
    } else if (current_host == 'bpm.expertcover.in') {
      this.apiUrl =
        this.env == 'prod' ? 'https://bpmapi.expertcover.in/api' : this.devUrl
      this.secretKey = 'expert@capit@luyfeg733werwd'
    } else if (current_host == 'bpm.insurance24.in') {
      this.apiUrl =
        this.env == 'prod' ? 'https://bpmapi.insurance24.in/api' : this.devUrl
      this.secretKey = 'in$ur@nce24@u23righdbyuhjef'
    } else if (current_host == 'bpm.insurefast.in') {
      this.apiUrl =
        this.env == 'prod' ? 'https://bpmapi.insurefast.in/api' : this.devUrl
      this.secretKey = 'insFast9283try76duefw'
    } else if (current_host == 'uatbpm.insurance24.in') {
      this.apiUrl =
        this.env == 'prod'
          ? 'https://uatbpmapi.insurance24.in/api'
          : this.devUrl
      this.secretKey = 'in$ur@nce24@u23righdbyuhjef'
    } else if (current_host == 'uatbpm.flaskitsolutions.com') {
      this.apiUrl =
        this.env == 'prod'
          ? 'https://api.flaskitsolutions.com/api'
          : this.devUrl
      this.secretKey = 'insFast9283try76duefw'
    } else {
      // this.apiUrl =
      //   this.env == 'prod'
      //     ? 'https://api.flaskitsolutions.com/api'
      //     : this.devUrl
      // this.secretKey = 'insFast9283try76duefw'

      // this.apiUrl =
      //   this.env == 'prod' ? 'https://bpmapi.insurefast.in/api' : this.devUrl;
      // this.secretKey = 'insFast9283try76duefw'

      //  this.apiUrl = (this.env=='prod')?'https://bpmapi.expertcover.in/api':this.devUrl;
      //  this.secretKey = 'expert@capit@luyfeg733werwd'

      // this.apiUrl =
      //   this.env == 'prod' ? 'https://bpmapi.insurance24.in/api' : this.devUrl
      // this.secretKey = 'in$ur@nce24@u23righdbyuhjef'

      //       this.apiUrl =
      //   this.env == 'prod' ? 'https://uatbpmapi.insurance24.in/api' : this.devUrl
      // this.secretKey = 'in$ur@nce24@u23righdbyuhjef'

      this.apiUrl =
        this.env == 'prod' ? 'http://localhost:2000/api' : this.devUrl
      this.secretKey = 'insFast9283try76duefw' 
    }
  }

  changeMessage (message: any) {
    this.messageSource.next(message)
  }

  public IsLoading () {
    this.spinner.show()
  }
  public HideLoading () {
    this.spinner.hide()
  }

  public toast (Type: string, Message: string) {
    switch (Type) {
      case 'success':
        this.toastr.success(Type, Message, {
          closeButton: true,
          progressBar: true,
          progressAnimation: 'decreasing',
          timeOut: 6000
        })
        break

      case 'error':
        this.toastr.error(Type, Message, {
          closeButton: true,
          progressBar: true,
          progressAnimation: 'decreasing',
          timeOut: 6000
        })
        break

      case 'info':
        this.toastr.info(Type, Message, {
          closeButton: true,
          progressBar: true,
          progressAnimation: 'decreasing',
          timeOut: 6000
        })
        break

      case 'warning':
        this.toastr.warning(Type, Message, {
          closeButton: true,
          progressBar: true,
          progressAnimation: 'decreasing',
          timeOut: 6000
        })
        break

      default:
        this.toastr.info(Type, Message, {
          closeButton: true,
          progressBar: true,
          progressAnimation: 'decreasing',
          timeOut: 6000
        })
        break
    }
  }

  public GetFilterData () {
    var FilterData: any = localStorage.getItem('Filters')
    const filters = JSON.parse(FilterData)
    if (filters != null) {
      return filters
    } else {
      return false
    }
  }

  public GetUserData (key: any) {
    var UserData: any = localStorage.getItem('User')

    const data = JSON.parse(UserData)

    if (data != null) {
      return data[key]
    } else {
      return 'FALSE'
    }
  }

  public GetUserId () {
    if (this.GetUserData('Logged_In') == 'FALSE') {
      return 0
    } else {
      return this.GetUserData('User_Id')
    }
  }

  public extraParms (other: any) {
    const currentUrl = this.router.url
    var extraUri =
      '?user_id=' +
      this.GetUserData('User_Id') +
      '&user_type=' +
      this.GetUserData('Type') +
      '&current_uri=' +
      currentUrl +
      other
    return extraUri
  }

  // public HttpPost (apiName: any, data: any, currentUrl: any = this.router.url) {
  //   // debugger
  //   const postData = {
  //     ...data,
  //     user_id: this.GetUserData('User_Id'),
  //     user_type: this.GetUserData('Type'),
  //     current_uri: currentUrl
  //   }

  //   const token = this.GetUserData('Token')
  //   const refreshToken = this.GetUserData('RefreshToken')
  //   const httpOptions = {
  //     headers: new HttpHeaders({
  //       Authorization: `Bearer ${token}`,
  //       refreshToken: refreshToken
  //       //"Content-Type": "application/json",
  //       //"Access-Control-Allow-Origin": "*",
  //     })
  //   }

  //   var Returns = new Promise((resolve, reject) => {
  //     this.http
  //       .post(this.apiUrl + '/' + apiName, postData, httpOptions)
  //       .subscribe(
  //         (res: any) => {
  //           console.log('API Heaeres:- ', res?.headers)
  //           resolve(res)
  //         },
  //         (err: any) => {
  //           reject(err)
  //         }
  //       )
  //   })

  //   return Returns
  // }

  public HttpPost (
    apiName: string,
    data: any,
    currentUrl: string = this.router.url
  ): Promise<any> {
    // Always fetch the latest user data before making the request
    const userDataString = localStorage.getItem('User')
    let userData: any = {}
    try {
      userData = userDataString ? JSON.parse(userDataString) : {}
    } catch (e) {
      userData = {}
    }
    const postData = {
      ...data,
      user_id: userData.User_Id || '',
      user_type: userData.Type || '',
      current_uri: currentUrl
    }

    const token = userData.Token || ''
    const refreshToken = userData.RefreshToken || ''
    const httpOptions = {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
        refreshToken: refreshToken
      }),
      observe: 'response' as const
    }

    return new Promise((resolve, reject) => {
      this.http
        .post(this.apiUrl + '/' + apiName, postData, httpOptions)
        .subscribe(
          res => {
            // Get new tokens from response headers if present
            const newRefreshToken = res.headers.get('x-refresh-token')
            const newAccessToken = res.headers.get('x-access-token')
            let updated = false
            if (newRefreshToken) {
              userData.RefreshToken = newRefreshToken
              updated = true
            }
            if (newAccessToken) {
              userData.Token = newAccessToken
              updated = true
            }
            if (updated) {
              localStorage.setItem('User', JSON.stringify(userData))
            }
            resolve(res.body)
          },
          (err: any) => {
            reject(err)
          }
        )
    })
  }

  public HttpPostFormData (apiName: string, data: any): Promise<any> {
    console.log('API FORM DATA', data)
    const currentUrl = this.router.url

    // Always fetch the latest user data before making the request
    const userDataString = localStorage.getItem('User')
    let userData: any = {}
    try {
      userData = userDataString ? JSON.parse(userDataString) : {}
    } catch (e) {
      userData = {}
    }

    // Create a FormData instance
    const formData = new FormData()
    for (const key in data) {
      if (data.hasOwnProperty(key)) {
        formData.append(key, data[key])
      }
    }
    // Append additional fields
    formData.append('user_id', userData.User_Id || '')
    formData.append('user_type', userData.Type || '')
    formData.append('current_uri', currentUrl)

    // Get the token and set the headers for Authorization and refreshToken
    const token = userData.Token || ''
    const refreshToken = userData.RefreshToken || ''
    const httpOptions = {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
        refreshToken: String(refreshToken),
        user_id: userData.User_Id || ''
      }),
      observe: 'response' as const
    }
    console.log(
      'HttpPostFormData headers:',
      httpOptions.headers.keys(),
      httpOptions.headers.get('refreshToken')
    )

    // Return a promise for the HTTP POST request
    return new Promise((resolve, reject) => {
      this.http
        .post(this.apiUrl + '/' + apiName, formData, httpOptions)
        .subscribe(
          res => {
            // Get new tokens from response headers if present
            const newRefreshToken = res.headers.get('x-refresh-token')
            const newAccessToken = res.headers.get('x-access-token')
            let updated = false
            if (newRefreshToken) {
              userData.RefreshToken = newRefreshToken
              updated = true
            }
            if (newAccessToken) {
              userData.Token = newAccessToken
              updated = true
            }
            if (updated) {
              localStorage.setItem('User', JSON.stringify(userData))
            }
            resolve(res.body ? res.body : res)
          },
          (err: any) => {
            reject(err)
          }
        )
    })
  }

  public HttpGet (apiName: string): Promise<any> {
    const currentUrl = this.router.url

    // Always fetch the latest user data before making the request
    const userDataString = localStorage.getItem('User')
    let userData: any = {}
    try {
      userData = userDataString ? JSON.parse(userDataString) : {}
    } catch (e) {
      userData = {}
    }

    const token = userData.Token || ''
    const refreshToken = userData.RefreshToken || ''
    const userId = userData.User_Id || ''
    const userType = userData.Type || ''
    let extraUri =
      '?user_id=' +
      userId +
      '&user_type=' +
      userType +
      '&current_uri=' +
      currentUrl
    if (apiName.indexOf('?') > -1) {
      extraUri =
        '&user_id=' +
        userId +
        '&user_type=' +
        userType +
        '&current_uri=' +
        currentUrl
    }

    const httpOptions = {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
        refreshToken: String(refreshToken)
      }),
      observe: 'response' as const
    }
    console.log(
      'HttpGet headers:',
      httpOptions.headers.keys(),
      httpOptions.headers.get('refreshToken')
    )

    return new Promise((resolve, reject) => {
      this.http
        .get(this.apiUrl + '/' + apiName + extraUri, httpOptions)
        .subscribe(
          res => {
            // Get new tokens from response headers if present
            const newRefreshToken = res.headers.get('x-refresh-token')
            const newAccessToken = res.headers.get('x-access-token')
            let updated = false
            if (newRefreshToken) {
              userData.RefreshToken = newRefreshToken
              updated = true
            }
            if (newAccessToken) {
              userData.Token = newAccessToken
              updated = true
            }
            if (updated) {
              localStorage.setItem('User', JSON.stringify(userData))
            }
            resolve(res.body ? res.body : res)
          },
          (err: any) => {
            reject(err)
          }
        )
    })
  }

  public HttpLogin (apiName: any, data: any) {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      })
    }
    return new Promise((resolve, reject) => {
      this.http.post(this.apiUrl + '/' + apiName, data, httpOptions).subscribe(
        (res: any) => {
          resolve(res)
        },
        (err: any) => {
          reject(err)
        }
      )
    })
  }

  public HttpThirdPartyPost (apiName: any, data: any) {
    return new Promise((resolve, reject) => {
      this.http.post(apiName, data).subscribe(
        (res: any) => {
          resolve(res)
        },
        (err: any) => {
          reject(err)
        }
      )
    })
  }

  public logout () {
    localStorage.removeItem('User')
    localStorage.setItem('Logged_In', 'FALSE')

    //Type => 1=employee,2=posp
    if (this.GetUserData('Type') == '2') {
      if (window.location.hostname == 'bpm.expertcover.in') {
        window.location.replace('https://pos.expertcover.in')
      } else {
        window.location.reload()
      }
    } else {
      window.location.reload()
    }
  }

  async encryptAPI (file: File): Promise<string> {
    const currentUrl = this.router.url
    console.log('Fileeeeeee', file)
    try {
      const formData = new FormData()
      formData.append('file', file)
      let postData = {
        file: file
      }
      // Display loading indicator
      this.IsLoading()

      // Send the file to the API and cast the response type
      const result = (await this.HttpPostFormData(
        'v1/bpm/getBpmDocumentUrl',
        postData
      )) as ApiResponse

      // Hide loading indicator
      this.HideLoading()

      // Check if response is successful and return as a string
      if (result.status === 'success') {
        return result.data // Replace 'responseString' with actual response key
      } else {
        this.toast('warning', 'Failed to upload file')
        return 'Error: Failed to upload file'
      }
    } catch (error: any) {
      // Type `error` as `any` to access `error.message`
      this.HideLoading()
      this.toast('error', 'Network Error: ' + error.message)
      return 'Error: Network issue or API call failed'
    }
  }

  toTitleCase (key: string): string {
    this.ABBREVIATIONS = ['dl', 'rc', 'fir', 'id', 'url']
    let label = key.replace(/_/g, ' ')
    label = label.replace(/([a-z])([A-Z])/g, '$1 $2')

    return label
      .split(' ')
      .map(word => {
        return this.ABBREVIATIONS.includes(word.toLowerCase())
          ? word.toUpperCase()
          : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      })
      .join(' ')
  }

  urlBase64ToUint8Array (base64String: string) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const rawData = atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  // async registerPush(userId: string, publicVapidKey: string) {
  //   const reg = await navigator.serviceWorker.ready;

  //   const subscription = await reg.pushManager.subscribe({
  //     userVisibleOnly: true,
  //     applicationServerKey: this.urlBase64ToUint8Array(publicVapidKey),
  //   });

  //   // Send subscription to backend
  //   await fetch(`${this.apiUrl}/save-subscription`, {
  //     method: 'POST',
  //     body: JSON.stringify({ userId, subscription }),
  //     headers: { 'Content-Type': 'application/json' },
  //   });

  //   console.log('✅ Push subscription saved for user:', userId);
  // }

  public insurerPatterns: any = {
    1: '^DBBRI\d{10,20}(\/\d{2})?$',
    4: '^OG-\d{2}-\d{3,4}-\d{3,4}-\d{6,12}$',
    8: "^D\\d{8,14}$",
    11: "^(?:\\d{2,4}\\/\\d{1,3}\\/\\d{1,3}\\/\\d{3,5}\\/MTP\\/\\d{6,12}|[A-Z]{2}\\d{4,12})$",
    12: "^(?:\\d{4} \\d{4} \\d{4} \\d{4} \\d{3}|\\d{19})$",
    13: "^(?:\\d{4}\\/\\d{9,12}\\/\\d{2}\\/\\d{3}|\\d{10,14}\\/\\d{5})$",
    14: "^N\\d{6,12}$",
    15: "^\\d{10,14}$",
    16: "^\\d{22,26}$",
    19: "^\\d{18,20}$",
    20: "^\\d{18,20}$",
    21: "^[A-Z]{1,2}\\d{6,7}$",
    22: "^\\d{17,19}$",
    24: "^[A-Z]{3,4}\\d{12,13}$",
    25: "^[A-Z0-9]{5,6}\\d{10,12}$",
    26: "^\\d{5,7}\\/\\d{2}\\/\\d{2,6}\\/\\d{6}$",
    28: "^\\d{10} \\- \\d{2}$",
    29: "^\\d{6}\\/\\d{2}\\/\\d{4}\\/PRTL\\/\\d{6}$",
    30: "^(?:\\d{8,12}[A-Z]\\d{8,12}|\\d{16,22})$",
    31: "^[A-Z]{2}\\d{6}\\/\\d{8}$",
    33: "^\\d{12}$"
  }

  public checkPolicyNumberFormat (
    policyNumber: string,
    insurerId: any
  ): boolean {
    const regexPattern = this.insurerPatterns[insurerId]
    if (!regexPattern) return false

    return new RegExp(regexPattern).test(policyNumber)
  }
}
