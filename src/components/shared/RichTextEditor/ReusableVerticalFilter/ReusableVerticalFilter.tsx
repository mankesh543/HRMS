import { useState, useMemo, useRef, useEffect } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { FormItem } from '@/components/ui/Form'
import { HiOutlinePlus, HiOutlineX } from 'react-icons/hi'
import { TbFilter } from 'react-icons/tb'
import { FORM_CONFIG_MAP, FormEntityKey } from '@/configs/formFieldsSchema.config'

export interface FilterField {
    id: string
    label: string
    type?: 'text' | 'select' | 'date'
    options?: { label: string; value: any }[]
    placeholder?: string
}

interface ReusableVerticalFilterProps {
    mainFields: FilterField[]
    otherFields: FilterField[]
    onFilterChange?: (filters: Record<string, any>) => void
    onReset?: () => void
    onClose?: () => void
    entityKey?: FormEntityKey
    defaultValues?: Record<string, any>
}

const ReusableVerticalFilter = ({
    mainFields,
    otherFields,
    onFilterChange,
    onReset,
    onClose,
    entityKey,
    defaultValues = {}
}: ReusableVerticalFilterProps) => {
    // Initialize active other fields based on existing values in defaultValues
    const [activeOtherFieldIds, setActiveOtherFieldIds] = useState<string[]>(() => {
        return otherFields
            .filter(field => defaultValues && defaultValues[field.id] !== undefined && defaultValues[field.id] !== '')
            .map(field => field.id)
    })

    const [filterValues, setFilterValues] = useState<Record<string, any>>(defaultValues || {})
    const scrollContainerRef = useRef<HTMLDivElement>(null)
    const bottomAnchorRef = useRef<HTMLDivElement>(null)

    const availableOtherFields = useMemo(() => {
        return otherFields.filter(
            (field) => !activeOtherFieldIds.includes(field.id)
        )
    }, [otherFields, activeOtherFieldIds])

    // Improved Auto-scroll: Ensures the new field and the "Add more" button are visible
    useEffect(() => {
        if (activeOtherFieldIds.length > 0) {
            const timer = setTimeout(() => {
                bottomAnchorRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'nearest'
                })
            }, 50)
            return () => clearTimeout(timer)
        }
    }, [activeOtherFieldIds])

    const getFieldConfigFromForm = (fieldId: string) => {
        if (!entityKey) return null
        const config = FORM_CONFIG_MAP[entityKey]
        return config?.fields.find(f => f.name === fieldId)
    }

    const handleValueChange = (id: string, value: any) => {
        const newValues = { ...filterValues, [id]: value }
        setFilterValues(newValues)
    }

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, id: string) => {
        const pastedData = e.clipboardData.getData('text')
        const separators = /[\n\t\r:;,]+/
        if (separators.test(pastedData)) {
            e.preventDefault()
            const formattedValue = pastedData
                .split(separators)
                .map(v => v.trim())
                .filter(v => v.length > 0)
                .join(', ')

            const newValues = { ...filterValues, [id]: formattedValue }
            setFilterValues(newValues)
        }
    }

    const addOtherField = (fieldId: string) => {
        if (!activeOtherFieldIds.includes(fieldId)) {
            setActiveOtherFieldIds([...activeOtherFieldIds, fieldId])
        }
    }

    const removeOtherField = (fieldId: string) => {
        setActiveOtherFieldIds(activeOtherFieldIds.filter((id) => id !== fieldId))
        const newValues = { ...filterValues }
        delete newValues[fieldId]
        setFilterValues(newValues)
    }

    const handleReset = () => {
        setFilterValues({})
        setActiveOtherFieldIds([])
        onReset?.()
    }

    const handleApply = () => {
        // Clean up empty values before sending
        const cleanFilters: Record<string, any> = {}
        Object.keys(filterValues).forEach(key => {
            const val = filterValues[key]
            if (val !== undefined && val !== null && val !== '') {
                cleanFilters[key] = val
            }
        })
        onFilterChange?.(cleanFilters)
        onClose?.()
    }

    const renderField = (field: FilterField, isRemovable = false, showLabelOutside = false) => {
        const value = filterValues[field.id]
        const formFieldConfig = getFieldConfigFromForm(field.id)
        const type = field.type || (formFieldConfig?.type === 'select' ? 'select' : 'text')
        const options = field.options || formFieldConfig?.options || []

        return (
            <div key={field.id} className="relative group animate-in fade-in slide-in-from-top-2 duration-300 mb-4 px-0.5">
                <div className="flex flex-col gap-1">
                    {showLabelOutside && (
                        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 ml-0.5">
                            {field.label}
                        </label>
                    )}
                    <FormItem className="mb-0">
                        {type === 'select' ? (
                            <div className="relative">
                                <Select
                                    size="sm"
                                    placeholder={
                                        <div className={!showLabelOutside ? "text-center w-full font-semibold text-gray-400/80" : "font-medium text-gray-400/80"}>
                                            {!showLabelOutside ? field.label : `Select ${field.label}...`}
                                        </div>
                                    }
                                    options={options}
                                    value={options?.find(opt => opt.value === value)}
                                    onChange={(opt: any) => {
                                        handleValueChange(field.id, opt?.value)
                                    }}
                                    className="min-h-[40px] rounded-lg border-gray-200 dark:border-gray-700 hover:border-primary transition-all shadow-sm !text-sm"
                                />
                                {isRemovable && (
                                    <button
                                        onClick={() => removeOtherField(field.id)}
                                        className="absolute -right-1.5 -top-1.5 z-10 bg-white ring-1 ring-gray-100 dark:bg-gray-800 text-red-500 p-1 rounded-full shadow-md hover:bg-red-500 hover:text-white transition-all opacity-0 group-hover:opacity-100 scale-90"
                                    >
                                        <HiOutlineX size={10} />
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="relative">
                                <Input
                                    size="sm"
                                    placeholder={!showLabelOutside ? field.label : `Enter ${field.label}...`}
                                    value={value || ''}
                                    onPaste={(e) => handlePaste(e as any, field.id)}
                                    onChange={(e) => handleValueChange(field.id, e.target.value)}
                                    className={`pr-10 min-h-[40px] rounded-lg border-gray-200 dark:border-gray-700 focus:border-primary focus:ring-0 transition-all shadow-sm font-medium text-sm ${!showLabelOutside ? "text-center placeholder:font-semibold placeholder:text-gray-400/80" : "placeholder:font-medium placeholder:text-gray-300"}`}
                                />
                                {isRemovable && (
                                    <button
                                        onClick={() => removeOtherField(field.id)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-red-500 transition-colors"
                                    >
                                        <HiOutlineX size={14} />
                                    </button>
                                )}
                            </div>
                        )}
                    </FormItem>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col w-full bg-white dark:bg-gray-900 overflow-hidden">
            {/* Header */}
            <div className="pb-3 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between pr-12">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-primary/5 rounded-lg text-primary ring-1 ring-primary/10">
                        <TbFilter size={18} className="stroke-[2]" />
                    </div>
                    <span className="font-bold text-base text-gray-800 dark:text-gray-100 tracking-tight">Advanced Filter</span>
                </div>
                <button
                    className="text-primary hover:text-primary-deep text-[10px] font-bold tracking-widest transition-colors px-2 py-1 rounded hover:bg-primary/5 uppercase"
                    onClick={handleReset}
                >
                    Reset
                </button>
            </div>

            {/* Content Container */}
            <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto pt-6 pb-4 max-h-[400px] scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-800 px-1.5 scroll-smooth"
            >
                {/* Main Fields Section */}
                <div className="flex flex-col gap-0.5">
                    {mainFields.map((field) => renderField(field, false, false))}
                </div>

                {/* Additional Parameters Section */}
                <div className="mt-4 pt-5 border-t border-dashed border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-2 mb-4 ml-1">
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-widest">Additional</span>
                        <div className="flex-1 h-[1px] bg-gray-50 dark:bg-gray-800"></div>
                    </div>

                    <div className="flex flex-col gap-1">
                        {activeOtherFieldIds.map((fieldId) => {
                            const field = otherFields.find((f) => f.id === fieldId)
                            return field ? renderField(field, true, true) : null
                        })}
                    </div>

                    {/* Add More Fields Dropdown */}
                    {availableOtherFields.length > 0 && (
                        <div className="mt-4 mb-2">
                            <Select
                                componentAs={Select}
                                size="sm"
                                placeholder={
                                    <div className="flex items-center justify-center gap-2 text-primary font-bold text-[11px] uppercase tracking-wide">
                                        <HiOutlinePlus size={14} />
                                        <span>Add More Fields</span>
                                    </div>
                                }
                                options={availableOtherFields.map((f) => ({
                                    label: f.label,
                                    value: f.id,
                                }))}
                                onChange={(opt: any) => addOtherField(opt.value)}
                                value={null}
                                className="border border-dashed border-primary/20 hover:border-primary/40 transition-all cursor-pointer bg-primary/[0.01] hover:bg-primary/[0.03] rounded-lg min-h-[38px] flex items-center justify-center shadow-none"
                                isSearchable={true}
                                menuPlacement="top"
                            />
                        </div>
                    )}
                    {/* Anchor to ensure auto-scroll covers everything */}
                    <div ref={bottomAnchorRef} className="h-2" />
                </div>
            </div>

            {/* Footer */}
            <div className="pt-4 mt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3.5">
                <button onClick={onClose} className="font-bold text-gray-400 hover:text-gray-500 transition-colors text-[10px] uppercase tracking-widest">
                    CANCEL
                </button>
                <Button
                    size="sm"
                    variant="solid"
                    onClick={handleApply}
                    className="min-w-[110px] font-bold uppercase tracking-wide rounded-lg shadow-sm transition-all py-1.5 text-xs"
                >
                    Apply
                </Button>
            </div>
        </div>
    )
}

export default ReusableVerticalFilter
