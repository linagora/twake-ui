const DAY = 24 * 60 * 60 * 1000

type GroupKey = 'today' | 'thisWeek' | 'earlier'

export const GROUP_KEYS: GroupKey[] = ['today', 'thisWeek', 'earlier']

const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

const daysBetween = (date: Date, now: Date): number =>
  Math.round((startOfDay(now) - startOfDay(date)) / DAY)

/** Today is the calendar day of `now`, this week the six days before it */
export const computeGroupKey = (date: Date, now: Date): GroupKey => {
  const days = daysBetween(date, now)
  if (days <= 0) return 'today'
  return days < 7 ? 'thisWeek' : 'earlier'
}

const formatUnit = ({
  lang,
  unit,
  value
}: {
  lang: string
  unit: 'minute' | 'hour'
  value: number
}): string =>
  new Intl.NumberFormat(lang, {
    style: 'unit',
    unit,
    unitDisplay: 'narrow'
  }).format(value)

/** Minutes and hours within the day, then Yesterday, then a short date; empty for an invalid date */
export const formatTime = ({
  date,
  now,
  lang,
  t
}: {
  date: Date
  now: Date
  lang: string
  t: (key: string) => string
}): string => {
  if (Number.isNaN(date.getTime())) return ''
  const days = daysBetween(date, now)
  if (days > 1) {
    return new Intl.DateTimeFormat(lang, {
      day: 'numeric',
      month: 'short'
    }).format(date)
  }
  if (days === 1) return t('NotificationPanel.yesterday')
  const minutes = Math.floor((now.getTime() - date.getTime()) / 60000)
  if (minutes < 1) return t('NotificationPanel.now')
  if (minutes < 60) {
    return formatUnit({ lang, unit: 'minute', value: minutes })
  }
  return formatUnit({ lang, unit: 'hour', value: Math.floor(minutes / 60) })
}
