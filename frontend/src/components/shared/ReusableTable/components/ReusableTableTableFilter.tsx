import { useState, useMemo } from 'react'
import Button from '@/components/ui/Button'
import Dialog from '@/components/ui/Dialog'
import Checkbox from '@/components/ui/Checkbox'
import Input from '@/components/ui/Input'
import { Form, FormItem } from '@/components/ui/Form'
import { useReusableTableStore } from '../store/ReusableTableStore'
import { TbFilter } from 'react-icons/tb'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

interface ReusableTableTableFilterProps {
    columns?: any[]
    swrKey?: string
}

const ReusableTableTableFilter = ({ columns, swrKey }: ReusableTableTableFilterProps) => {
    const [dialogIsOpen, setIsOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')

    // Using store directly to avoid triggering fetch with null
    const { tableData, filterData, setFilterData, setTableData } = useReusableTableStore((state) => state)

    const openDialog = () => {
        setSearchTerm('')
        setIsOpen(true)
    }

    const onDialogClose = () => {
        setIsOpen(false)
    }

    // Get filterable columns (exclude index, action, etc.)
    const filterableColumns = useMemo(() => {
        if (!columns) return []
        return columns.filter((col: any) => {
            const header = col.header
            const id = col.id || col.accessorKey
            return (
                typeof header === 'string' &&
                header !== '#' &&
                header !== 'Action' &&
                id
            )
        })
    }, [columns])

    // Filter columns based on search term
    const filteredColumns = useMemo(() => {
        return filterableColumns.filter((col: any) => {
            const header = (col.header || '').toLowerCase()
            return header.includes(searchTerm.toLowerCase())
        })
    }, [filterableColumns, searchTerm])

    // Generate dynamic validation schema based on columns
    const dynamicValidationSchema = useMemo(() => {
        const shape: any = {
            query: z.string().optional(),
            _activeFilters: z.array(z.string()).optional(),
        }
        filterableColumns.forEach((col: any) => {
            const id = col.id || col.accessorKey
            shape[id] = z.string().optional()
        })
        return z.object(shape)
    }, [filterableColumns])

    const { handleSubmit, reset, control, watch } = useForm<any>({
        defaultValues: {
            query: filterData.query || '',
            _activeFilters: Object.keys(filterData).filter(key => key !== 'query' && key !== '_activeFilters' && filterData[key]),
            ...filterData,
        },
        resolver: zodResolver(dynamicValidationSchema),
    })

    const activeFilters = watch('_activeFilters') || []

    const onSubmit = (values: any) => {
        // Clean values: only send active filters or non-empty ones
        const cleanedValues: any = {}

        // 1. Handle Global Search (Standardized to 'query')
        if (values.query) {
            cleanedValues.query = values.query
        }

        // 2. Handle Field-Specific Filters
        const filters = values._activeFilters || []
        filters.forEach((fieldId: string) => {
            if (values[fieldId]) {
                cleanedValues[fieldId] = values[fieldId]
            }
        })

        setFilterData(cleanedValues)
        // Reset to page 1 when applying filters
        setTableData({ ...tableData, pageIndex: 1 })
        setIsOpen(false)
    }

    const onReset = () => {
        reset({
            query: '',
            _activeFilters: [],
        })
        setFilterData({})
        setTableData({ ...tableData, pageIndex: 1 })
    }

    return (
        <>
            <Button
                icon={<TbFilter />}
                onClick={() => openDialog()}
                className="w-full sm:w-fit text-slate-600 dark:text-gray-300 font-semibold"
            >
                Filter
            </Button>
            <Dialog
                isOpen={dialogIsOpen}
                onClose={onDialogClose}
                onRequestClose={onDialogClose}
                className="max-w-[95vw] sm:max-w-[500px]"
            >
                <div className="flex flex-col h-full">
                    <h4 className="mb-4">Advanced Filter</h4>

                    <Form onSubmit={handleSubmit(onSubmit)}>
                        {/* Search Box */}
                        <div className="mb-6">
                            <p className="font-semibold mb-2 text-gray-500 uppercase text-xs tracking-wider">
                                Search Filters
                            </p>
                            <Input
                                placeholder="Search filter name..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>

                        {/* Filter List */}
                        <p className="font-semibold mb-4 text-gray-500 uppercase text-xs tracking-wider">
                            Filter List
                        </p>

                        <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                            <FormItem className="mb-0">
                                <Controller
                                    name="_activeFilters"
                                    control={control}
                                    render={({ field }) => (
                                        <div className="flex flex-col gap-3">
                                            {filteredColumns.map((col: any) => {
                                                const id = col.id || col.accessorKey
                                                const isSelected = (field.value || []).includes(id)

                                                return (
                                                    <div key={id} className="flex flex-col">
                                                        <Checkbox
                                                            checked={isSelected}
                                                            onChange={(checked) => {
                                                                const currentValue = field.value || []
                                                                if (checked) {
                                                                    field.onChange([...currentValue, id])
                                                                } else {
                                                                    field.onChange(currentValue.filter((v: string) => v !== id))
                                                                }
                                                            }}
                                                            className="justify-between flex-row-reverse heading-text"
                                                        >
                                                            <span className="font-semibold text-gray-700">
                                                                {col.header}
                                                            </span>
                                                        </Checkbox>

                                                        {isSelected && (
                                                            <div className="mt-2 ml-8 animate-in fade-in slide-in-from-top-1 duration-200">
                                                                <Controller
                                                                    name={id}
                                                                    control={control}
                                                                    render={({ field: inputField }) => (
                                                                        <Input
                                                                            size="sm"
                                                                            placeholder={`Enter ${col.header}...`}
                                                                            {...inputField}
                                                                        />
                                                                    )}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    )}
                                />
                            </FormItem>
                            {filteredColumns.length === 0 && (
                                <div className="text-center py-4 text-gray-400">
                                    No filters found matching "{searchTerm}"
                                </div>
                            )}
                        </div>

                        <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
                            <Button
                                type="button"
                                variant="plain"
                                onClick={onReset}
                            >
                                Reset
                            </Button>
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    onClick={onDialogClose}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" variant="solid">
                                    Apply
                                </Button>
                            </div>
                        </div>
                    </Form>
                </div>
            </Dialog>
        </>
    )
}

export default ReusableTableTableFilter
