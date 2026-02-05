const extractBaseName = (value: string, fallback: string) => {
    if (!value) return fallback
    const raw = value.split('/').pop() || ''
    const base = raw.split('?')[0]
    return base || fallback
}

const addTaskHashPrefix = (fileName: string) => {
    if (!fileName || fileName.startsWith('#')) return fileName
    const parts = fileName.split('_')
    if (parts.length < 2) return fileName
    const head = parts[0]
    if (!/\d/.test(head)) return fileName
    return `#${head}_${parts.slice(1).join('_')}`
}

export const formatTaskFileName = (value: string, fallback = 'attachment') => {
    const baseName = extractBaseName(value, fallback)
    return addTaskHashPrefix(baseName)
}
