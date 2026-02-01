import type { KeyedMutator } from 'swr'

export type User = {
    id: string
    name: string
    email: string
    img: string
    role: string
    lastOnline: number
    status: string
}

export type Role = {
    id: string
    name: string
    description: string
    users: Pick<User, 'id' | 'name' | 'email' | 'role' | 'img'>[]
    accessRight: Record<string, string[] | Record<string, string[]>>
}

export type Roles = Role[]

export type GetRolesPermissionsRolesResponse = Roles

export type MutateRolesPermissionsRolesResponse =
    KeyedMutator<GetRolesPermissionsRolesResponse>
