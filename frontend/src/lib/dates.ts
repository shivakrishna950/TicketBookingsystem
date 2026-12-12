const pad = (n: number) => String(n).padStart(2, '0')

/** Converts an ISO timestamp to the "YYYY-MM-DDTHH:mm" local value a datetime-local input expects. */
export function toLocalInputValue(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
