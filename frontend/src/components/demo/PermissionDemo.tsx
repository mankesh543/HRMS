import { useSessionUser } from '@/store/authStore'
import { PermissionGate, PermissionButton, ModuleWrapper } from '@/components/shared/PermissionComponents'
import { usePermissions, MODULES } from '@/utils/permissionUtils'
import { toast, Notification } from '@/components/ui'

/**
 * 📋 Demo Component - How to use Permission System
 */
export const PermissionDemo = () => {
    const { user } = useSessionUser()
    const permissions = usePermissions(user)

    const handleAddOrganization = () => {
        toast.push(
            <Notification title="Success" type="success">
                Organization added successfully!
            </Notification>
        )
        // Add organization logic
    }

    const handleEditOrganization = () => {
        toast.push(
            <Notification title="Success" type="success">
                Organization edited successfully!
            </Notification>
        )
        // Edit organization logic
    }

    const handleDeleteOrganization = () => {
        toast.push(
            <Notification title="Success" type="success">
                Organization deleted successfully!
            </Notification>
        )
        // Delete organization logic
    }

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold">Permission System Demo</h1>
            
            {/* Module Wrapper - Shows entire section only if user has ANY permission */}
            <ModuleWrapper module={MODULES.ORGANIZATION}>
                <div className="border rounded-lg p-4">
                    <h2 className="text-xl font-semibold mb-4">Organization Management</h2>
                    
                    <div className="flex gap-4 mb-4">
                        {/* Permission Button - Checks permission before action */}
                        <PermissionButton
                            module={MODULES.ORGANIZATION}
                            action="write"
                            onClick={handleAddOrganization}
                            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                        >
                            Add Organization
                        </PermissionButton>

                        <PermissionButton
                            module={MODULES.ORGANIZATION}
                            action="write"
                            onClick={handleEditOrganization}
                            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                        >
                            Edit Organization
                        </PermissionButton>

                        <PermissionButton
                            module={MODULES.ORGANIZATION}
                            action="delete"
                            onClick={handleDeleteOrganization}
                            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                        >
                            Delete Organization
                        </PermissionButton>
                    </div>

                    {/* Permission Gate - Conditional rendering */}
                    <PermissionGate 
                        module={MODULES.ORGANIZATION} 
                        action="read"
                        fallback={<p className="text-gray-500">You don't have permission to view organization details.</p>}
                    >
                        <div className="bg-gray-50 p-3 rounded">
                            <p>Organization details are visible because you have read permission!</p>
                        </div>
                    </PermissionGate>
                </div>
            </ModuleWrapper>

            {/* Project Module */}
            <ModuleWrapper module={MODULES.PROJECTS}>
                <div className="border rounded-lg p-4">
                    <h2 className="text-xl font-semibold mb-4">Project Management</h2>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <PermissionGate module={MODULES.PROJECTS} action="read">
                            <div className="bg-blue-50 p-3 rounded">
                                <h3 className="font-medium">View Projects</h3>
                                <p className="text-sm text-gray-600">You can view project data</p>
                            </div>
                        </PermissionGate>

                        <PermissionGate module={MODULES.PROJECTS} action="write">
                            <div className="bg-green-50 p-3 rounded">
                                <h3 className="font-medium">Create/Edit Projects</h3>
                                <p className="text-sm text-gray-600">You can create and edit projects</p>
                            </div>
                        </PermissionGate>

                        <PermissionGate 
                            module={MODULES.PROJECTS} 
                            action="delete"
                            fallback={
                                <div className="bg-red-50 p-3 rounded opacity-50">
                                    <h3 className="font-medium">Delete Projects</h3>
                                    <p className="text-sm text-gray-600">❌ Permission denied</p>
                                </div>
                            }
                        >
                            <div className="bg-red-50 p-3 rounded">
                                <h3 className="font-medium">Delete Projects</h3>
                                <p className="text-sm text-gray-600">You can delete projects</p>
                            </div>
                        </PermissionGate>
                    </div>
                </div>
            </ModuleWrapper>

            {/* Permission Status */}
            <div className="border rounded-lg p-4 bg-gray-50">
                <h2 className="text-xl font-semibold mb-4">Your Permissions</h2>
                <div className="space-y-2">
                    <p><strong>Role:</strong> {user?.role || 'Unknown'}</p>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                        {Object.entries(MODULES).map(([key, module]) => {
                            const hasRead = permissions.canRead(module)
                            const hasWrite = permissions.canWrite(module)
                            const hasDelete = permissions.canDelete(module)
                            const hasAccess = permissions.hasModuleAccess(module)

                            return hasAccess ? (
                                <div key={key} className="border rounded p-2">
                                    <p className="font-medium">{key}</p>
                                    <div className="flex gap-2 mt-1">
                                        {hasRead && <span className="bg-blue-100 text-blue-800 px-1 rounded text-xs">Read</span>}
                                        {hasWrite && <span className="bg-green-100 text-green-800 px-1 rounded text-xs">Write</span>}
                                        {hasDelete && <span className="bg-red-100 text-red-800 px-1 rounded text-xs">Delete</span>}
                                    </div>
                                </div>
                            ) : null
                        })}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PermissionDemo