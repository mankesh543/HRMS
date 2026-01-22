import { create } from 'zustand'

type Dialog = {
    type: '' | 'edit' | 'new' | 'view'
    open: boolean
}

export type RolePermissionsState = {
    selectedRole: string
    roleDialog: Dialog
}

type RolePermissionsAction = {
    setSelectedRole: (payload: string) => void
    setRoleDialog: (payload: Dialog) => void
}

const initialState: RolePermissionsState = {
    selectedRole: '',
    roleDialog: {
        type: '',
        open: false,
    },
}

export const useRolePermissionsStore = create<
    RolePermissionsState & RolePermissionsAction
>((set) => ({
    ...initialState,
    setSelectedRole: (payload) => set(() => ({ selectedRole: payload })),
    setRoleDialog: (payload) => set(() => ({ roleDialog: payload })),
}))
