import { Button } from '@/components/ui'
import { useReusableTableStore } from '../store/ReusableTableStore'
import ReusableTableSearch from './ReusableTableSearch'
import ReusableTableTableFilter from './ReusableTableTableFilter'
import cloneDeep from 'lodash/cloneDeep'
import { ReactNode, useState } from 'react'
import { TbFilter } from 'react-icons/tb'
import Dialog from '@/components/ui/Dialog'

const ReusableTableTableTools = ({
    actionTools,
    columns,
    swrKey,
    sideFilter
}: {
    actionTools?: ReactNode,
    columns?: any[],
    swrKey?: string,
    sideFilter?: (onClose: () => void, currentFilters: Record<string, any>) => ReactNode
}) => {
    const { tableData, setTableData, filterData } = useReusableTableStore((state) => state)
    const [filterIsOpen, setFilterIsOpen] = useState(false)

    const handleInputChange = (val: string) => {
        const newTableData = cloneDeep(tableData)
        newTableData.query = val
        newTableData.pageIndex = 1
        if (typeof val === 'string' && val.length > 1) {
            setTableData(newTableData)
        }

        if (typeof val === 'string' && val.length === 0) {
            setTableData(newTableData)
        }
    }

    return (
        <div className="flex items-center justify-between gap-2 w-full">
            <ReusableTableSearch onInputChange={handleInputChange} />
            <div className="flex items-center gap-2">
                <div className="hidden md:flex gap-2">
                    {actionTools}
                </div>

                {sideFilter ? (
                    <>
                        <Button
                            icon={<TbFilter />}
                            onClick={() => setFilterIsOpen(true)}
                        >
                            Filter
                        </Button>
                        <Dialog
                            isOpen={filterIsOpen}
                            onClose={() => setFilterIsOpen(false)}
                            onRequestClose={() => setFilterIsOpen(false)}
                            width={500}
                        >
                            <div className="p-0">
                                {typeof sideFilter === 'function' ? sideFilter(() => setFilterIsOpen(false), filterData) : sideFilter}
                            </div>
                        </Dialog>
                    </>
                ) : (
                    <div className="hidden md:flex gap-2">
                        <ReusableTableTableFilter columns={columns} swrKey={swrKey} />
                    </div>
                )}
            </div>
        </div>
    )
}

export default ReusableTableTableTools
