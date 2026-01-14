import { Button } from '@/components/ui'
import useReusableTable from '../hooks/useReusableTable'
import ReusableTableSearch from './ReusableTableSearch'
import ReusableTableTableFilter from './ReusableTableTableFilter'
import cloneDeep from 'lodash/cloneDeep'
import { ReactNode } from 'react'

const ReusableTableTableTools = ({ actionTools }: { actionTools?: ReactNode }) => {
    const { tableData, setTableData } = useReusableTable()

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
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <ReusableTableSearch onInputChange={handleInputChange} />
            <div className="hidden md:flex gap-2">
                {actionTools}
                <ReusableTableTableFilter />
            </div>
        </div>
    )
}

export default ReusableTableTableTools
