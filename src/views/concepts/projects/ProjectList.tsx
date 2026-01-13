import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { projectColumns } from './column'
import type { ProjectRow } from './column'
import { PROJECT_ROUTES } from '@/constants/route.constant'

const ProjectList = () => {
    const navigate = useNavigate()

    const columns = projectColumns({
        onEdit: (row: ProjectRow) => {
            navigate(PROJECT_ROUTES.edit(row.id))
        },
        onView: (row: ProjectRow) => {
            navigate(PROJECT_ROUTES.view(row.id))
        },
    })

    return (
        <ReusableTable
            title="Projects"
            columns={columns}
            onAddNew={() => navigate(PROJECT_ROUTES.create)}
        />
    )
}

export default ProjectList
