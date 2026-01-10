import AdaptiveCard from '@/components/shared/AdaptiveCard'
import Container from '@/components/shared/Container'
import EntityListTable from './components/EntityListTable'
import EntityListActionTools from './components/EntityListActionTools'
import EntityListTableTools from './components/EntityListTableTools'
import EntityListSelected from './components/EntityListSelected'
import type { ColumnDef } from '@/components/shared/DataTable'

const EntityList = ({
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
                            <EntityListActionTools />
                        </div>
                        <EntityListTableTools />
                        <EntityListTable columns={columns} />
                    </div>
                </AdaptiveCard>
            </Container>
            <EntityListSelected />
        </>
    )
}

export default EntityList
