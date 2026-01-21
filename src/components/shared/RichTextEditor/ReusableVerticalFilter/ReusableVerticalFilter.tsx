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
    isMulti?: boolean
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
            if (val !== undefined && val !== null && (Array.isArray(val) ? val.length > 0 : val !== '')) {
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
        const isMulti = field.isMulti || false

        return (
            <div key={field.id} className="relative group animate-in fade-in slide-in-from-top-2 duration-300 mb-5 px-0.5">
                <div className="flex flex-col gap-1.5">
                    {showLabelOutside && (
                        <label className="text-[10px] font-bold uppercase tracking-[0.1em] text-gray-400 dark:text-gray-600 ml-1 mb-0.5">
                            {field.label}
                        </label>
                    )}
                    <FormItem className="mb-0">
                        {type === 'select' ? (
                            <div className="relative">
                                <Select
                                    isMulti={isMulti}
                                    size="sm"
                                    placeholder={
                                        <div className={!showLabelOutside ? "text-center w-full font-semibold text-gray-400/80" : "font-medium text-gray-400/80"}>
                                            {!showLabelOutside ? field.label : `Select ${field.label}...`}
                                        </div>
                                    }
                                    options={options}
                                    value={isMulti
                                        ? options?.filter(opt => Array.isArray(value) && value.includes(opt.value))
                                        : options?.find(opt => opt.value === value)
                                    }
                                    onChange={(opt: any) => {
                                        if (isMulti) {
                                            handleValueChange(field.id, opt ? opt.map((o: any) => o.value) : [])
                                        } else {
                                            handleValueChange(field.id, opt?.value)
                                        }
                                    }}
                                    className={`min-h-[44px] rounded-xl border-gray-200 dark:border-gray-700 hover:border-primary transition-all shadow-sm !text-sm ${!showLabelOutside ? 'bg-gray-50/50' : 'bg-white dark:bg-gray-800'}`}
                                />
                                {isRemovable && (
                                    <button
                                        onClick={() => removeOtherField(field.id)}
                                        className="absolute -right-1.5 -top-1.5 z-10 bg-white dark:bg-gray-800 text-gray-300 hover:text-red-500 p-1 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <HiOutlineX size={12} />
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
                                    className={`pr-10 min-h-[44px] rounded-xl border-gray-200 dark:border-gray-700 focus:border-primary focus:ring-0 transition-all shadow-sm text-sm ${!showLabelOutside ? "text-center placeholder:font-semibold placeholder:text-gray-400/80 bg-gray-50/50 font-medium" : "placeholder:font-medium placeholder:text-gray-300 bg-white dark:bg-gray-800 font-medium"}`}
                                />
                                {isRemovable && (
                                    <button
                                        onClick={() => removeOtherField(field.id)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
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
        <div className="flex flex-col w-full bg-white dark:bg-gray-900 overflow-hidden rounded-2xl">
            {/* Header */}
            <div className="pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between pr-16">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-xl text-primary ring-1 ring-primary/5 shadow-sm">
                        <TbFilter size={20} className="stroke-[2.5]" />
                    </div>
                    <div>
                        <span className="font-extrabold text-lg text-gray-900 dark:text-gray-100 tracking-tight block leading-tight">Advanced Filter</span>
                    </div>
                </div>
                <button
                    className="text-primary hover:text-primary-deep font-bold text-[11px] uppercase tracking-wider transition-all hover:opacity-80 active:scale-[0.98] px-3 py-1.5 rounded-lg hover:bg-primary/5"
                    onClick={handleReset}
                >
                    Reset
                </button>
            </div>

            {/* Content Container */}
            <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto pt-8 pb-4 max-h-[450px] scrollbar-thin scrollbar-thumb-gray-100 dark:scrollbar-thumb-gray-800 px-1 scroll-smooth"
            >
                {/* Main Fields Section */}
                <div className="flex flex-col gap-1">
                    {mainFields.map((field) => renderField(field, false, false))}
                </div>

                {/* Others Parameters Section */}
                <div className="mt-6 pt-6 border-t border-dashed border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-3 mb-5 ml-1">
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-600 uppercase tracking-[0.2em]">Others</span>
                        <div className="flex-1 h-[1px] bg-gradient-to-r from-gray-100 via-transparent to-transparent dark:from-gray-800"></div>
                    </div>

                    <div className="flex flex-col gap-2">
                        {activeOtherFieldIds.map((fieldId) => {
                            const field = otherFields.find((f) => f.id === fieldId)
                            return field ? renderField(field, true, true) : null
                        })}
                    </div>

                    {/* Add More Fields Dropdown */}
                    {availableOtherFields.length > 0 && (
                        <div className="mt-8 mb-4 border-2 border-dashed border-primary/10 rounded-2xl p-4 flex justify-center bg-gray-50/30 dark:bg-gray-800/20">
                            <Select
                                componentAs={Select}
                                size="sm"
                                placeholder={
                                    <div className="flex items-center justify-center gap-2 px-1">
                                        <HiOutlinePlus size={16} className="text-primary stroke-[3]" />
                                        <span className="text-primary font-bold text-sm">Add More Fields</span>
                                    </div>
                                }
                                options={availableOtherFields.map((f) => ({
                                    label: f.label,
                                    value: f.id,
                                }))}
                                onChange={(opt: any) => addOtherField(opt.value)}
                                value={null}
                                className="!min-h-[40px] !w-fit !min-w-[180px] rounded-full border-none shadow-sm bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-all cursor-pointer active:scale-[0.98]"
                                isSearchable={true}
                                menuPlacement="top"
                            />
                        </div>
                    )}
                    {/* Anchor to ensure auto-scroll covers everything */}
                    <div ref={bottomAnchorRef} className="h-4" />
                </div>
            </div>

            {/* Footer */}
            <div className="pt-5 mt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-end gap-3">
                <Button
                    size="sm"
                    variant="default"
                    onClick={onClose}
                    className="font-bold rounded-full px-8 h-[44px] transition-all hover:bg-gray-50 active:scale-[0.98]"
                >
                    Cancel
                </Button>
                <Button
                    size="sm"
                    variant="solid"
                    onClick={handleApply}
                    className="min-w-[120px] font-bold rounded-full h-[44px] shadow-lg shadow-primary/20 hover:shadow-primary/30 active:scale-[0.98] transition-all"
                >
                    Apply Filter
                </Button>
            </div>
        </div>
    )
}

export default ReusableVerticalFilter
