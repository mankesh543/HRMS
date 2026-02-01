import { useState, useMemo, useRef, useEffect } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { FormItem } from '@/components/ui/Form'
import DateTimepicker from '@/components/ui/DatePicker/DateTimepicker'
import { HiOutlinePlus, HiOutlineX } from 'react-icons/hi'
import { TbFilter } from 'react-icons/tb'
import Checkbox from '@/components/ui/Checkbox'
import {
    FORM_CONFIG_MAP,
    FormEntityKey,
} from '@/configs/formFieldsSchema.config'
import { FaPlus } from 'react-icons/fa'
import { components } from 'react-select'
import { countryList } from '@/constants/countries.constant'

export interface FilterField {
    id: string
    label: string
    type?: 'text' | 'select' | 'date' | 'datetime'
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

const CustomOption = (props: any) => {
    const isMulti = props.selectProps.isMulti

    return (
        <components.Option {...props}>
            <div className="flex items-center gap-2">
                {isMulti && (
                    <Checkbox
                        checked={props.isSelected}
                        onChange={() => { }}
                        className="pointer-events-none"
                    />
                )}
                <span className="text-sm">{props.label}</span>
            </div>
        </components.Option>
    )
}

const CustomValueContainer = ({ children, ...props }: any) => {
    const { getValue, hasValue, isMulti } = props
    const selectedCount = getValue().length

    if (!isMulti || !hasValue) {
        return (
            <components.ValueContainer {...props}>
                {children}
            </components.ValueContainer>
        )
    }

    return (
        <components.ValueContainer {...props}>
            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {selectedCount} Selected
            </span>
            {/* Typically children[1] is the input/placeholder container in react-select inside ValueContainer */}
            {Array.isArray(children) ? children[1] : children}
        </components.ValueContainer>
    )
}

const CustomMultiValue = () => null

const ReusableVerticalFilter = ({
    mainFields,
    otherFields,
    onFilterChange,
    onReset,
    onClose,
    entityKey,
    defaultValues = {},
}: ReusableVerticalFilterProps) => {
    const scrollRef = useRef<HTMLDivElement>(null)

    // Combine all fields into one list
    const allFields = useMemo(
        () => [...mainFields, ...otherFields],
        [mainFields, otherFields],
    )

    const [filterValues, setFilterValues] = useState<Record<string, any>>(
        defaultValues || {},
    )

    // Dynamic Rows State for "Others" section
    const [dynamicRows, setDynamicRows] = useState<
        { key: string; fieldId: string | null }[]
    >(() => {
        const initialActiveOthers = otherFields.filter((f) =>
            Object.keys(defaultValues).includes(f.id),
        )
        if (initialActiveOthers.length > 0) {
            return initialActiveOthers.map((f) => ({
                key: Math.random().toString(36).substr(2, 9),
                fieldId: f.id,
            }))
        }
        // Default to no field selected
        return [{ key: Math.random().toString(36).substr(2, 9), fieldId: null }]
    })

    // Maintain active/checked fields logic for backward compatibility or internal tracking
    const [activeFields, setActiveFields] = useState<string[]>(() => {
        return Object.keys(defaultValues).filter(
            (k) =>
                defaultValues[k] !== undefined &&
                defaultValues[k] !== '' &&
                defaultValues[k] !== null,
        )
    })

    const getFieldConfigFromForm = (fieldId: string) => {
        if (!entityKey) return null
        const config = FORM_CONFIG_MAP[entityKey]
        return config?.fields.find((f) => f.name === fieldId)
    }

    const handleValueChange = (id: string, value: any) => {
        const newValues = { ...filterValues, [id]: value }
        setFilterValues(newValues)
    }

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>, id: string) => {
        const pastedData = e.clipboardData.getData('text')
        const separators = /[\n\t\r:;,\.]+/
        if (separators.test(pastedData)) {
            e.preventDefault()
            const formattedValue = pastedData
                .split(separators)
                .map((v) => v.trim())
                .filter((v) => v.length > 0)
                .join(',')

            handleValueChange(id, formattedValue)
        }
    }

    const handleReset = () => {
        setFilterValues({})
        setActiveFields([])
        setDynamicRows([
            { key: Math.random().toString(36).substr(2, 9), fieldId: null },
        ])
        onReset?.()
    }

    const handleApply = () => {
        // Clean up empty values before sending
        const cleanFilters: Record<string, any> = {}

        // Include main fields if they have values
        mainFields.forEach(field => {
            const val = filterValues[field.id]
            if (val !== undefined && val !== null && (Array.isArray(val) ? val.length > 0 : val !== '')) {
                cleanFilters[field.id] = val
            }
        })

        // Include active dynamic fields
        dynamicRows.forEach(row => {
            if (row.fieldId) {
                const val = filterValues[row.fieldId]
                if (val !== undefined && val !== null && (Array.isArray(val) ? val.length > 0 : val !== '')) {
                    cleanFilters[row.fieldId] = val
                }
            }
        })

        onFilterChange?.(cleanFilters)
        onClose?.()
    }

    const handleAddRow = () => {
        setDynamicRows((prev) => [
            ...prev,
            { key: Math.random().toString(36).substr(2, 9), fieldId: null },
        ])
    }

    // Update active filters when rows change
    useEffect(() => {
        const activeIds = dynamicRows
            .map(r => r.fieldId)
            .filter((id): id is string => id !== null)

        const mainIds = mainFields.map(f => f.id)
        setActiveFields([...mainIds, ...activeIds])

        // Auto scroll to bottom when a new row is added
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: 'smooth'
            })
        }
    }, [dynamicRows, mainFields])

    const handleRemoveRow = (key: string) => {
        setDynamicRows((prev) => {
            if (prev.length <= 1) {
                return [{ key: Math.random().toString(36).substr(2, 9), fieldId: null }]
            }
            return prev.filter((r) => r.key !== key)
        })
    }

    const renderFieldInput = (field: FilterField) => {
        const value = filterValues[field.id]
        const formFieldConfig = getFieldConfigFromForm(field.id)

        // Force text input for all fields EXCEPT Status and Country
        const isStatusOrCountry =
            field.id.toLowerCase().includes('status') ||
            field.id.toLowerCase().includes('country')

        const isDate =
            field.type === 'date' ||
            field.type === 'datetime' ||
            field.id.toLowerCase().includes('deadline') ||
            field.id.toLowerCase().includes('time')

        const type = isStatusOrCountry
            ? (field.type || 'select')
            : (isDate ? (field.type || 'datetime') : 'text')

        let options = field.options || formFieldConfig?.options || []
        if (options.length === 0 && (field.id.toLowerCase().includes('country') || formFieldConfig?.isCountry)) {
            options = countryList.map(c => ({ label: c.label, value: c.label }))
        }

        const isMulti = field.isMulti || false

        if (type === 'select') {
            const sortedOptions = isMulti
                ? [...options].sort((a, b) => {
                    const aSelected =
                        Array.isArray(value) && value.includes(a.value)
                    const bSelected =
                        Array.isArray(value) && value.includes(b.value)
                    return Number(bSelected) - Number(aSelected)
                })
                : options

            return (
                <Select
                    isMulti={isMulti}
                    size="sm"
                    placeholder={`Select ${field.label}...`}
                    options={sortedOptions}
                    value={
                        isMulti
                            ? options?.filter(
                                (opt) =>
                                    Array.isArray(value) &&
                                    value.includes(opt.value),
                            )
                            : options?.find((opt) => opt.value === value)
                    }
                    onChange={(opt: any) => {
                        if (isMulti) {
                            handleValueChange(
                                field.id,
                                opt ? opt.map((o: any) => o.value) : [],
                            )
                        } else {
                            handleValueChange(field.id, opt?.value)
                        }
                    }}
                    className="w-full"
                    menuPosition="fixed"
                    menuPlacement="auto"
                    maxMenuHeight={200}
                    menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                    styles={{
                        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                        placeholder: (base) => ({
                            ...base,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }),
                        singleValue: (base) => ({
                            ...base,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }),
                        option: (base, state) => ({
                            ...base,
                            backgroundColor: state.isFocused ? '#f3f4f6' : 'transparent',
                            color: 'inherit',
                            cursor: 'pointer',
                            '&:active': {
                                backgroundColor: '#e5e7eb',
                            },
                        }),
                    }}
                    components={{
                        Option: CustomOption,
                        ValueContainer: CustomValueContainer,
                        MultiValue: CustomMultiValue,
                    }}
                    closeMenuOnSelect={!isMulti}
                    hideSelectedOptions={false}
                    blurInputOnSelect={!isMulti}
                />
            )
        }

        if (type === 'datetime' || type === 'date') {
            return (
                <DateTimepicker
                    size="sm"
                    placeholder={`Select ${field.label}...`}
                    value={value ? new Date(value) : null}
                    onChange={(date) => {
                        handleValueChange(field.id, date ? date.toISOString() : null)
                    }}
                    className="w-full"
                />
            )
        }

        return (
            <Input
                size="sm"
                placeholder={`Enter ${field.label}...`}
                value={value || ''}
                onPaste={(e) => handlePaste(e as any, field.id)}
                onChange={(e) => handleValueChange(field.id, e.target.value)}
                className="w-full"
                autoFocus={false}
            />
        )
    }

    // Helper to render the Field Selector for Dynamic Rows
    const renderFieldSelector = (rowKey: string, currentFieldId: string | null) => {
        // Collect all currently selected field IDs in dynamic rows
        const selectedFieldIds = dynamicRows
            .map(r => r.fieldId)
            .filter((id): id is string => id !== null)

        const options = otherFields
            .filter(f => !selectedFieldIds.includes(f.id) || f.id === currentFieldId)
            .map(f => ({ label: f.label, value: f.id }))

        const valueOption = options.find(o => o.value === currentFieldId)

        return (
            <Select
                size="sm"
                placeholder="Search by Other Value"
                options={options}
                value={valueOption}
                onChange={(opt: any) => {
                    setDynamicRows(prev => prev.map(row => {
                        if (row.key === rowKey) {
                            return { ...row, fieldId: opt?.value || null }
                        }
                        return row
                    }))
                }}
                className="w-full"
                menuPosition="fixed"
                menuPlacement="auto"
                maxMenuHeight={200}
                menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                styles={{
                    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                    placeholder: (base) => ({ ...base, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }),
                    singleValue: (base) => ({ ...base, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }),
                    option: (base, state) => ({
                        ...base,
                        backgroundColor: state.isFocused ? '#f3f4f6' : 'transparent',
                        color: 'inherit',
                        cursor: 'pointer',
                        '&:active': {
                            backgroundColor: '#e5e7eb',
                        },
                    }),
                }}
            />
        )
    }

    return (
        <div className="flex flex-col bg-white dark:bg-gray-900 overflow-hidden rounded-2xl  max-h-[75vh]">
            {/* Header */}
            <div className="pb-4 border-b border-gray-100 dark:border-gray-800">
                <div className="flex justify-between items-center">
                    <h4 className="font-bold text-lg text-gray-900 dark:text-gray-100">
                        Filter
                    </h4>
                    <Button
                        size="xs"
                        variant="plain"
                        icon={<HiOutlineX />}
                        onClick={onClose}
                        className="text-gray-500"
                    />
                </div>
            </div>

            {/* Content */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto min-h-0 pt-4 pb-4 px-1 scroll-smooth custom-scrollbar"
            >
                {/* Main Fields Grid */}
                {mainFields.length > 0 && (
                    <div className="mb-6">
                        <div className={`grid gap-2 ${mainFields.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                            {mainFields.map(field => (
                                <div key={field.id}>
                                    {renderFieldInput(field)}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Filter List (Others) */}
                <p className="font-extrabold mb-4 text-gray-500">
                    Others
                </p>

                <div className="flex flex-col gap-3">
                    {dynamicRows.map((row) => (
                        <div key={row.key} className="flex gap-2 items-center">
                            <div className="flex-1">
                                {renderFieldSelector(row.key, row.fieldId)}
                            </div>

                            <div className="flex-1">
                                {row.fieldId ? (
                                    renderFieldInput(otherFields.find(f => f.id === row.fieldId)!)
                                ) : (
                                    <Input
                                        size="sm"
                                        placeholder="Enter Value..."
                                        disabled
                                        className="w-full bg-gray-50 dark:bg-gray-800"
                                    />
                                )}
                            </div>
                        </div>
                    ))}

                    <div
                        className="mt-2 font-semibold flex gap-2 items-center text-primary cursor-pointer hover:text-primary-600 transition-colors w-fit text-sm"
                        onClick={handleAddRow}
                    >
                        <FaPlus size={12} /> Add More
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end items-center mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 gap-2">
                <Button type="button" variant="plain" onClick={handleReset}>
                    Reset
                </Button>
                <Button type="button" variant="solid" onClick={handleApply}>
                    Apply Filter
                </Button>
            </div>
        </div>
    )
}

export default ReusableVerticalFilter
