import { Button } from '@/components/ui'
import useEntityList from '../hooks/useEntityList'
import EntityListSearch from './EntityListSearch'
import EntityTableFilter from './EntityListTableFilter'
import cloneDeep from 'lodash/cloneDeep'
import { PiTextColumnsThin } from "react-icons/pi";

const EntityListTableTools = () => {
    const { tableData, setTableData } = useEntityList()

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
            <EntityListSearch onInputChange={handleInputChange} />
            <Button variant="default" icon={<PiTextColumnsThin className="text-xl" />}></Button>
            <EntityTableFilter />
        </div>
    )
}

export default EntityListTableTools
