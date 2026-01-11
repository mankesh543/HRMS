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
}: {
    title: string
    columns: ColumnDef<any>[]
}) => {
    return (
        <>
            <Container>
                <AdaptiveCard>
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                            <h3>{title}</h3>
                            <ReusableTableActionTools />
                        </div>
                        <ReusableTableTableTools />
                        <ReusableTableTable columns={columns} />
                    </div>
                </AdaptiveCard>
            </Container>
            <ReusableTableSelected />
        </>
    )
}

export default ReusableTable
