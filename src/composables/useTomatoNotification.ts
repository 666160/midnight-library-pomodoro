/**
 * 番茄钟完成时的桌面通知
 */

export function useTomatoNotification() {
  function tryNotify(title: string, body: string, tag = 'tomato-done') {
    if (typeof window === 'undefined' || !('Notification' in window)) return
    if (document.visibilityState === 'visible') return  // 页面可见时不打扰

    if (Notification.permission === 'granted') {
      new Notification(title, { body, tag })
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(p => {
        if (p === 'granted') new Notification(title, { body, tag })
      })
    }
  }

  function notifyWorkComplete() {
    tryNotify('番茄钟完成', '休息一下，准备下一轮专注吧。')
  }

  function notifyBreakComplete() {
    tryNotify('休息结束', '该开始下一轮专注了。')
  }

  return { notifyWorkComplete, notifyBreakComplete }
}
