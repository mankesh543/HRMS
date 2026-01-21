import { calendarData } from '@/mock/data/calendarData'

export async function apiGetCalendar<T>() {
    return calendarData as T
}
