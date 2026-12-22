import { MODE_LABELS, type TimerMode } from "@/store/useTimerStore"

export type BrowserNotificationPermission = NotificationPermission | "unsupported"

export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window
}

export function getNotificationPermission(): BrowserNotificationPermission {
  if (!isNotificationSupported()) return "unsupported"
  return Notification.permission
}

export async function requestNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (!isNotificationSupported()) return "unsupported"
  try {
    return await Notification.requestPermission()
  } catch {
    return Notification.permission
  }
}

export function sendCycleNotification(
  completedMode: TimerMode,
  nextMode: TimerMode,
  nextDurationMinutes: number
): void {
  if (!isNotificationSupported() || Notification.permission !== "granted") {
    return
  }

  const isFocusCompleted = completedMode === "focus"
  const title = isFocusCompleted
    ? "Focus session complete"
    : `${MODE_LABELS[completedMode]} complete`

  const body = isFocusCompleted
    ? `Nice work! Time for a ${nextDurationMinutes}-minute ${MODE_LABELS[nextMode].toLowerCase()}.`
    : `Break finished. Ready for a ${nextDurationMinutes}-minute focus session?`

  try {
    const notification = new Notification(title, {
      body,
      tag: "tempo-ui-cycle",
      silent: true, // Audio is already handled by Tempo UI's alarm.mp3
    })

    notification.onclick = () => {
      window.focus()
      notification.close()
    }
  } catch {
    // Some mobile environments disallow new Notification() without a ServiceWorker
  }
}
