import dayjs from 'dayjs'

export const formatDate = (date: string | Date | undefined | null): string => {
    if (!date) return '-'
    return dayjs(date).format('DD-MM-YYYY HH:mm')
}

export const formatDateList = (
    dates: string | string[] | Date | Date[] | undefined | null
): string => {
    if (!dates) return '-'

    if (Array.isArray(dates)) {
        if (dates.length === 0) return '-'
        return dates.map(d => formatDate(d)).join('\u00A0__\u00A0');
    }

    return formatDate(dates)
}
