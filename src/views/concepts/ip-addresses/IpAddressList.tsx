import ReusableTable from '@/components/shared/ReusableTable/ReusableTable'
import { ipAddressesColumns } from './columns'
import { useNavigate } from 'react-router-dom'
import { IP_ADDRESS_ROUTES } from '@/constants/route.constant'

const IpAddressesList = () => {
    const navigate = useNavigate()

    return (
        <ReusableTable
            title="IP Address"
            columns={ipAddressesColumns({
                onEdit: (row) =>
                    navigate(IP_ADDRESS_ROUTES.edit(row.id)),
                onView: (row) =>
                    navigate(IP_ADDRESS_ROUTES.view(row.id)),
            })}
            onAddNew={() =>
                navigate(IP_ADDRESS_ROUTES.create)
            }
        />
    )
}

export default IpAddressesList
