import { useNavigate } from 'react-router-dom'
import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { projectColumns } from './column'
import type { ProjectRow } from './column'

const ProjectList = () => {
    const navigate = useNavigate()

    const columns = projectColumns({
        onEdit: (row: ProjectRow) => {
            navigate(`/concepts/projects/edit/${row.id}`)
        },
        onView: (row: ProjectRow) => {
            navigate(`/concepts/projects/view/${row.id}`)
        },
    })

    return (
        <ReusableTable
            title="Projects"
            columns={columns}
            onAddNew={() => navigate('/concepts/projects/create')}
        />
    )
}

export default ProjectList
