import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { ipAddressesColumns } from './columns'
import { useNavigate } from 'react-router-dom'

const IpAddressesList = () => {
    const navigate = useNavigate()

    return (
        <ReusableTable
            title="IP Address"
            columns={ipAddressesColumns({
                onEdit: (row) =>
                    navigate(`/concepts/ip-addresses/edit/${row.id}`),
                onView: (row) =>
                    navigate(`/concepts/ip-addresses/view/${row.id}`),
            })}
            onAddNew={() =>
                navigate('/concepts/ip-addresses/create')
            }
        />
    )
}

export default IpAddressesList
