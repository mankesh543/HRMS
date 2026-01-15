import AdaptiveCard from '@/components/shared/AdaptiveCard'
import Container from '@/components/shared/Container'
import ReusableTableTable from './components/ReusableTableTable'
import ReusableTableActionTools from './components/ReusableTableActionTools'
import ReusableTableTableTools from './components/ReusableTableTableTools'
import ReusableTableSelected from './components/ReusableTableSelected'
import type { ColumnDef } from '@/components/shared/DataTable'
import type { ReactNode } from 'react'

const ReusableTable = <T,>({
    title,
    columns,
    onAddNew,
    actionTools,
    fetchData,
    swrKey,
}: {
    title: string
    columns: ColumnDef<T>[]
    onAddNew?: () => void
    actionTools?: ReactNode
    fetchData?: any
    swrKey?: string
}) => {
    return (
        <>
            <Container>
                <AdaptiveCard>
                    <div className="flex flex-col gap-4">
                        <div className="relative flex flex-row items-center justify-between gap-2">
                            <h3 className="truncate min-w-0">{title}</h3>
                            <ReusableTableActionTools
                                onAddNew={onAddNew}
                                actionTools={actionTools}
                            />
                        </div>
                        <ReusableTableTableTools actionTools={actionTools} />
                        <ReusableTableTable
                            columns={columns as any}
                            fetchData={fetchData}
                            swrKey={swrKey}
                        />
                    </div>
                </AdaptiveCard>
            </Container>
            <ReusableTableSelected />
        </>
    )
}

export default ReusableTable
