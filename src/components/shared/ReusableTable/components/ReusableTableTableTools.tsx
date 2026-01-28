import { Button } from '@/components/ui'
import { useReusableTableStore } from '../store/ReusableTableStore'
import ReusableTableSearch from './ReusableTableSearch'
import ReusableTableTableFilter from './ReusableTableTableFilter'
import cloneDeep from 'lodash/cloneDeep'
import { ReactNode, useState } from 'react'
import { GrPowerReset } from 'react-icons/gr'
import { TbFilter } from 'react-icons/tb'
import Dialog from '@/components/ui/Dialog'
import Tooltip from '@/components/ui/Tooltip'

const ReusableTableTableTools = ({
    actionTools,
    columns,
    swrKey,
    sideFilter,
    onReset
}: {
    actionTools?: ReactNode,
    columns?: any[],
    swrKey?: string,
    sideFilter?: (onClose: () => void, currentFilters: Record<string, any>) => ReactNode
    onReset?: () => void
}) => {
    const { tableData, setTableData, filterData, resetTable } = useReusableTableStore((state) => state)
    const [filterIsOpen, setFilterIsOpen] = useState(false)

    const handleInputChange = (val: string) => {
        const newTableData = cloneDeep(tableData)
        newTableData.query = val
        newTableData.pageIndex = 1
        setTableData(newTableData)
    }

    const handleReset = () => {
        resetTable()
        if (onReset) {
            onReset()
        }
    }

    return (
        <div className="flex items-center justify-between gap-2 w-full">
            <ReusableTableSearch value={tableData.query} onInputChange={handleInputChange} />
            <div className="flex items-center gap-2">
                <div className="hidden md:flex gap-2">
                    
                    <Tooltip title="Reset Table">
                        <Button
                            className="flex items-center justify-center p-2"
                            customColorClass={() => 'text-gray-500 hover:text-primary dark:text-gray-400 dark:hover:text-primary border border-gray-200 dark:border-gray-700'}
                            onClick={handleReset}
                        >   
                            <div className='flex gap-2'>
                                <GrPowerReset className="text-xl" />
                                Refresh
                            </div>
                        </Button>
                    </Tooltip>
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
                        <Tooltip title="Reset Table">
                            <Button
                                className="flex items-center justify-center p-2"
                                customColorClass={() => 'text-gray-500 hover:text-primary dark:text-gray-400 dark:hover:text-primary border border-gray-200 dark:border-gray-700'}
                                onClick={handleReset}
                            >
                                <GrPowerReset className="text-xl" />
                            </Button>
                        </Tooltip>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ReusableTableTableTools
