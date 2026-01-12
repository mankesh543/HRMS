import AdaptiveCard from '@/components/shared/AdaptiveCard'
import Container from '@/components/shared/Container'
import ReusableTableTable from './components/ReusableTableTable'
import ReusableTableActionTools from './components/ReusableTableActionTools'
import ReusableTableTableTools from './components/ReusableTableTableTools'
import ReusableTableSelected from './components/ReusableTableSelected'
import type { ColumnDef } from '@/components/shared/DataTable'

const ReusableTable = ({
    title,
    columns,
    onAddNew,
}: {
    title: string
    columns: ColumnDef<any>[]
    onAddNew?: () => void
}) => {
    return (
        <>
            <Container>
                <AdaptiveCard>
                    <div className="flex flex-col gap-4">
                        <div className="relative flex flex-row items-center justify-between gap-2">
                            <h3 className="truncate min-w-0">{title}</h3>
                            <ReusableTableActionTools onAddNew={onAddNew} />
                        </div>
                        <ReusableTableTableTools />
                        <ReusableTableTable
                            columns={columns}
                        />
                    </div>
                </AdaptiveCard>
            </Container>
            <ReusableTableSelected />
        </>
    )
}

export default ReusableTable
