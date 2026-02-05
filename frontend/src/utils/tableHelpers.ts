/**
 * Helper function to format cell values
 * - Replaces null, undefined, or empty string with "-"
 * - Preserves 0 and false as valid values
 */
export const formatCellValue = (value: any): string => {
    // Check for null, undefined, or empty string
    if (value === null || value === undefined || value === '') {
        return '-'
    }

    // Preserve 0 and false
    if (value === 0 || value === false) {
        return String(value)
    }

    // Return the value as string
    return String(value)
}

/**
 * Helper to create a cell renderer that shows "-" for empty values
 */
export const createCellRenderer = (accessor?: string) => {
    return ({ row }: any) => {
        const value = accessor
            ? accessor.split('.').reduce((obj, key) => obj?.[key], row.original)
            : row.original

        return formatCellValue(value)
    }
}
