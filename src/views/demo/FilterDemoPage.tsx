import { useState } from 'react'
import ReusableVerticalFilter, { FilterField } from '@/components/shared/RichTextEditor/ReusableVerticalFilter/ReusableVerticalFilter'
import Card from '@/components/ui/Card'

const FilterDemoPage = () => {
    const [activeFilters, setActiveFilters] = useState<Record<string, any>>({})

    const mainFields: FilterField[] = [
        {
            id: 'country',
            label: 'Select Country',
            type: 'select',
            isMulti: true,
            options: [
                { label: 'India', value: 'india' },
                { label: 'USA', value: 'usa' },
                { label: 'UK', value: 'uk' },
                { label: 'Canada', value: 'canada' },
                { label: 'Australia', value: 'australia' },
                { label: 'Germany', value: 'germany' },
                { label: 'France', value: 'france' },
                { label: 'Japan', value: 'japan' },
            ],
        },
        {
            id: 'status',
            label: 'Select Status',
            type: 'select',
            isMulti: true,
            options: [
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
                { label: 'Pending', value: 'pending' },
                { label: 'Expired', value: 'expired' },
                { label: 'On Hold', value: 'on-hold' },
                { label: 'Deleted', value: 'deleted' },
                { label: 'Archived', value: 'archived' },
            ],
        },
    ]

    const otherFields: FilterField[] = [
        {
            id: 'groupName',
            label: 'Group Name',
            type: 'text',
            placeholder: 'e.g. Tata, Relia',
        },
        {
            id: 'companyName',
            label: 'Company Name',
            type: 'text',
            placeholder: 'e.g. Google, MSFT',
        },
        {
            id: 'location',
            label: 'Location',
            type: 'text',
            placeholder: 'e.g. Mumbai, Delhi',
        },
        {
            id: 'ipAddress',
            label: 'IP Address',
            type: 'text',
            placeholder: 'e.g. 192.168.1.1',
        },
        {
            id: 'projectCode',
            label: 'Project Code',
            type: 'text',
            placeholder: 'e.g. PRJ-001',
        },
        {
            id: 'clientType',
            label: 'Client Type',
            type: 'select',
            isMulti: true,
            options: [
                { label: 'Enterprise', value: 'enterprise' },
                { label: 'SMB', value: 'smb' },
                { label: 'Start-up', value: 'startup' },
            ],
        },
    ]

    const handleFilterChange = (filters: Record<string, any>) => {
        console.log('Applied Filters:', filters)
        setActiveFilters(filters)
    }

    return (
        <div className="p-8 bg-gray-50 min-h-screen dark:bg-gray-950">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <h2 className="mb-2">Filter Component Demo</h2>
                    <p className="text-gray-500">
                        This demo showcases the <strong>ReusableVerticalFilter</strong> with dynamic field addition and multi-value support.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
                    {/* Filter Component */}
                    <div className="lg:col-span-1 h-fit sticky top-8">
                        <ReusableVerticalFilter
                            mainFields={mainFields}
                            otherFields={otherFields}
                            onFilterChange={handleFilterChange}
                        />
                    </div>

                    {/* Content Preview */}
                    <div className="lg:col-span-3">
                        <Card className="mb-6">
                            <h5 className="mb-4">Active Filter State</h5>
                            <div className="bg-gray-900 rounded-xl p-4 overflow-x-auto border border-gray-800 shadow-inner">
                                <pre className="text-emerald-400 font-mono text-sm leading-relaxed">
                                    {JSON.stringify(activeFilters, null, 2)}
                                </pre>
                            </div>
                        </Card>

                        <Card>
                            <h5 className="mb-6">Sample Data Table (Simulation)</h5>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-gray-100 dark:border-gray-800">
                                            <th className="py-3 px-4 text-xs font-bold uppercase text-gray-400">ID</th>
                                            <th className="py-3 px-4 text-xs font-bold uppercase text-gray-400">Name</th>
                                            <th className="py-3 px-4 text-xs font-bold uppercase text-gray-400">Country</th>
                                            <th className="py-3 px-4 text-xs font-bold uppercase text-gray-400">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                                        {[1, 2, 3, 4, 5].map((i) => (
                                            <tr key={i} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                                                <td className="py-4 px-4 font-medium text-gray-600">#{1000 + i}</td>
                                                <td className="py-4 px-4 font-bold text-gray-800">Project Beta-{i}</td>
                                                <td className="py-4 px-4 text-gray-600">India</td>
                                                <td className="py-4 px-4">
                                                    <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700">
                                                        Active
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default FilterDemoPage
