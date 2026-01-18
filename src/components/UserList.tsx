import { useGetUsersQuery } from '../features/api/apiSlice'

export default function UserList() {
    const { data: users, isLoading, isError } = useGetUsersQuery()

    if (isLoading) return <div className="text-center p-4">Loading users...</div>
    if (isError) return <div className="text-center p-4 text-red-500">Error fetching users</div>

    return (
        <div className="mt-8 p-6 bg-white rounded-lg shadow-xl max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">RTK Query Users</h2>
            <ul className="divide-y divide-gray-200">
                {users?.map((user) => (
                    <li key={user.id} className="py-4 hover:bg-gray-50 transition duration-150 ease-in-out px-2 rounded">
                        <div className="flex items-center space-x-4">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                    {user.name}
                                </p>
                                <p className="text-sm text-gray-500 truncate">
                                    {user.email}
                                </p>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}
