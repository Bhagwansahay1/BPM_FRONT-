import { Injectable } from '@angular/core'
import { ApiService } from './api.service'
@Injectable({
  providedIn: 'root'
})
export class PushService {
  constructor (
    public api: ApiService,
  ) {
    
  }

  private urlBase64ToUint8Array (base64String: string): Uint8Array {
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

  async registerPush (userId: string, publicVapidKey: string): Promise<void> {
    if (!('serviceWorker' in navigator)) {
      console.warn('❌ Service Workers not supported in this browser')
      return
    }

    try {
      // Register service worker
      const reg = await navigator.serviceWorker.register('/assets/sw.js')
      console.log('✅ Service Worker registered:', reg)

      // Request notification permission
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        console.warn('❌ Notification permission denied')
        return
      }

      // Subscribe to push
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(
          publicVapidKey
        ) as unknown as BufferSource
      })

      console.log('✅ Push subscription created:', subscription)

      let payload = {
        userId, subscription
      }

      // Send subscription to backend
      await this.api.HttpPost('v1/bpm/save-subscription', payload)

      console.log('✅ Push subscription sent to server')
    } catch (err) {
      console.error('❌ Push registration failed:', err)
    }
  }
}
