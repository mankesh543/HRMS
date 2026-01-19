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

    // Using store directly to avoid triggering fetch with null
    const { tableData, filterData, setFilterData, setTableData } = useReusableTableStore((state) => state)

    const openDialog = () => {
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

    return (
        <>
            <Button
                icon={<TbFilter />}
                onClick={() => openDialog()}
                className="w-full sm:w-fit"
            >
                Filter
            </Button>
            <Dialog
                isOpen={dialogIsOpen}
                onClose={onDialogClose}
                onRequestClose={onDialogClose}
                width={600}
            >
                <div className="flex flex-col gap-1 mb-6">
                    <h4>Advanced Filter</h4>
                    <p className="text-sm text-gray-500">
                        Filter table rows by specific field values or across
                        selected columns.
                    </p>
                </div>

                <Form onSubmit={handleSubmit(onSubmit)}>
                    <div className="max-h-[60vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200">
                        {/* Global Search Section */}
                        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                            <h6 className="mb-3 text-xs uppercase tracking-wider text-gray-500 font-bold">
                                Global Search
                            </h6>
                            <FormItem className="mb-0">
                                <Controller
                                    name="query"
                                    control={control}
                                    render={({ field }) => (
                                        <Input
                                            type="text"
                                            autoComplete="off"
                                            placeholder="Search anything..."
                                            prefix={
                                                <TbFilter className="text-lg opacity-50" />
                                            }
                                            {...field}
                                        />
                                    )}
                                />
                            </FormItem>
                        </div>

                        {/* Column Specific Filters */}
                        <div className="flex flex-col gap-6">
                            <div>
                                <h6 className="mb-4 text-xs uppercase tracking-wider text-gray-500 font-bold">
                                    Search by Fields
                                </h6>
                                <div className="grid grid-cols-1 gap-y-4">
                                    <FormItem className="mb-0">
                                        <Controller
                                            name="_activeFilters"
                                            control={control}
                                            render={({ field }) => (
                                                <Checkbox.Group
                                                    className="grid grid-cols-2 gap-4"
                                                    {...field}
                                                >
                                                    {filterableColumns.map((col: any) => {
                                                        const id =
                                                            col.id ||
                                                            col.accessorKey
                                                        const isSelected =
                                                            activeFilters.includes(
                                                                id,
                                                            )
                                                        return (
                                                            <div
                                                                key={id}
                                                                className={`p-3 rounded-lg border transition-all ${isSelected
                                                                    ? 'border-primary bg-primary/5'
                                                                    : 'border-gray-200 dark:border-gray-700'
                                                                    }`}
                                                            >
                                                                <Checkbox
                                                                    value={
                                                                        id
                                                                    }
                                                                    className="w-full flex-row-reverse justify-between heading-text"
                                                                >
                                                                    <span className="text-sm font-medium">
                                                                        {
                                                                            col.header
                                                                        }
                                                                    </span>
                                                                </Checkbox>

                                                                {isSelected && (
                                                                    <div className="mt-3 animate-in fade-in slide-in-from-top-1 duration-200">
                                                                        <Controller
                                                                            name={
                                                                                id
                                                                            }
                                                                            control={
                                                                                control
                                                                            }
                                                                            render={({
                                                                                field: inputField,
                                                                            }) => (
                                                                                <Input
                                                                                    size="sm"
                                                                                    placeholder={`Enter ${col.header}...`}
                                                                                    autoFocus
                                                                                    {...inputField}
                                                                                />
                                                                            )}
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )
                                                    },
                                                    )}
                                                </Checkbox.Group>
                                            )}
                                        />
                                    </FormItem>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end items-center gap-3 mt-8 pt-4 border-t border-gray-100 dark:border-gray-700">
                        <Button
                            type="button"
                            variant="plain"
                            onClick={() => {
                                reset({
                                    query: '',
                                    _activeFilters: [],
                                })
                                setFilterData({})
                                setTableData({ ...tableData, pageIndex: 1 })
                            }}
                        >
                            Reset All
                        </Button>
                        <Button
                            type="button"
                            onClick={onDialogClose}
                            className="min-w-[100px]"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="solid"
                            className="min-w-[100px]"
                        >
                            Apply Filters
                        </Button>
                    </div>
                </Form>
            </Dialog>
        </>
    )
}

export default ReusableTableTableFilter
