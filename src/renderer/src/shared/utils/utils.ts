export function formatTime(totalSeconds: number, showHours?: boolean): string {
  const secs = Math.floor(totalSeconds)
  const hours = Math.floor(secs / 3600)
  const mins = Math.floor((secs % 3600) / 60)
  const s = secs % 60

  const mm = mins.toString().padStart(2, '0')
  const ss = s.toString().padStart(2, '0')

  return showHours || hours > 0 ? `${hours.toString().padStart(2, '0')}:${mm}:${ss}` : `${mm}:${ss}`
}
