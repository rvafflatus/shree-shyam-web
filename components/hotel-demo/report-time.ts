const indiaTimeZone = 'Asia/Kolkata'

const dateKeyFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: indiaTimeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function indiaDateKey(date: Date): string {
  const parts = dateKeyFormatter.formatToParts(date)
  const part = (type: 'year' | 'month' | 'day') => {
    const value = parts.find((item) => item.type === type)?.value
    if (!value) throw new Error(`Missing ${type} in Indian date`)
    return value
  }
  return `${part('year')}-${part('month')}-${part('day')}`
}

export function formatIndiaReportDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    timeZone: indiaTimeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatIndiaReportTime(date: Date): string {
  return `${date.toLocaleTimeString('en-IN', {
    timeZone: indiaTimeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })} IST`
}

export function formatIndiaPaymentTime(date: Date): string {
  return `${date.toLocaleString('en-IN', {
    timeZone: indiaTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })} IST`
}
