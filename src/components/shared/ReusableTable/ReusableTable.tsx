import AdaptiveCard from '@/components/shared/AdaptiveCard'
import Container from '@/components/shared/Container'
import ReusableTableTable from './components/ReusableTableTable'
import ReusableTableActionTools from './components/ReusableTableActionTools'
import ReusableTableTableTools from './components/ReusableTableTableTools'
import ReusableTableSelected from './components/ReusableTableSelected'
import type { ColumnDef } from '@/components/shared/DataTable'
import type { ReactNode } from 'react'
import type { Entity } from './types'
import { useReusableTableStore } from './store/ReusableTableStore'

const ReusableTable = <T,>({
    title,
    columns,
    filterColumns,
    onAddNew,
    actionTools,
    fetchData,
    swrKey,
    onUpload,
    onDownload,
    onDelete,
    sideFilter,
    onReset,
}: {
    title: string
    columns: ColumnDef<T>[]
    filterColumns?: ColumnDef<T>[]
    onAddNew?: () => void
    actionTools?: ReactNode
    fetchData?: any
    swrKey?: string
    onUpload?: (file: File) => void
    onDownload?: () => void
    onDelete?: (items: Entity[]) => Promise<void>
    sideFilter?: (onClose: () => void, currentFilters: any) => ReactNode
    onReset?: () => void
}) => {
    const { viewTitle } = useReusableTableStore()

    return (
        <>
            <Container>
                <AdaptiveCard>
                    <div className="flex flex-col gap-4">
                        <div className="relative flex flex-row items-center justify-between gap-2">
                            <h3 className="truncate min-w-0">{viewTitle || title}</h3>
                            <ReusableTableActionTools
                                title={title}
                                onAddNew={onAddNew}
                                actionTools={actionTools}
                                onUpload={onUpload}
                                onDownload={onDownload}
                                columns={(filterColumns || columns) as any}
                                fetchData={fetchData}
                                swrKey={swrKey}
                            />
                        </div>
                        <ReusableTableTableTools
                            actionTools={actionTools}
                            columns={(filterColumns || columns) as any}
                            swrKey={swrKey}
                            sideFilter={sideFilter}
                            onReset={onReset}
                        />
                        <ReusableTableTable
                            columns={columns as any}
                            fetchData={fetchData}
                            swrKey={swrKey}
                        />
                    </div>
                </AdaptiveCard>
            </Container>
            <ReusableTableSelected onDelete={onDelete} swrKey={swrKey} fetchData={fetchData} />
        </>
    )
}

export default ReusableTable
