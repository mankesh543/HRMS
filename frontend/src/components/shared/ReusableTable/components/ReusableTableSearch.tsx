import Input from '@/components/ui/Input'
import { TbSearch } from 'react-icons/tb'
import { Ref, useState, useEffect, useMemo, useRef } from 'react'
import useDebounce from '@/utils/hooks/useDebounce'

type ReusableTableSearchProps = {
    onInputChange: (value: string) => void
    ref?: Ref<HTMLInputElement>
    value?: string
    size?: 'sm' | 'md' | 'lg'
}

const ReusableTableSearch = (props: ReusableTableSearchProps) => {
    const { onInputChange, ref, value: externalValue, size = 'md' } = props
    const [innerValue, setInnerValue] = useState(externalValue || '')

    // Maintain a ref to the latest onInputChange to avoid stale closures in the stable debounce
    const onInputChangeRef = useRef(onInputChange)
    useEffect(() => {
        onInputChangeRef.current = onInputChange
    }, [onInputChange])

    // Debounce the upward call - memoized with NO deps to persist across ALL renders
    const debouncedInputChange = useMemo(
        () => useDebounce((val: string) => {
            onInputChangeRef.current?.(val)
        }, 500),
        []
    )

    // Clean up debounce on unmount
    useEffect(() => {
        return () => {
            if ((debouncedInputChange as any).cancel) {
                (debouncedInputChange as any).cancel()
            }
        }
    }, [debouncedInputChange])

    // Sync inner value with external prop (e.g. for resets)
    useEffect(() => {
        if (externalValue !== undefined && externalValue !== innerValue) {
            setInnerValue(externalValue)
        }
    }, [externalValue])

    const handleSearch = (val: string) => {
        setInnerValue(val)
        debouncedInputChange(val)
    }

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        const pasteData = e.clipboardData.getData('text')
        // Delimiters for PASTE: newline, tab, semicolon, colon, dot
        // We keep dot here because Excel often copies columns with dots as delimiters if raw
        if (/[\n\r\t;:\.]/.test(pasteData)) {
            e.preventDefault()
            const cleaned = pasteData
                .split(/[\n\r\t;:\.]+/)
                .map(s => s.trim())
                .filter(s => s !== '')
                .join(',')

            setInnerValue(cleaned)
            onInputChange(cleaned) // immediate for paste
        }
    }

    return (
        <Input
            ref={ref}
            size={size}
            value={innerValue}
            placeholder="Quick search..."
            suffix={<TbSearch className="text-lg" />}
            onChange={(e) => handleSearch(e.target.value)}
            onPaste={handlePaste}
        />
    )
}

export default ReusableTableSearch
