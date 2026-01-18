import { useForm } from '@tanstack/react-form'

export default function CreateUserForm() {
    const form = useForm({
        defaultValues: {
            firstName: '',
            lastName: '',
        },
        onSubmit: async ({ value }) => {
            console.log(value)
            alert(JSON.stringify(value, null, 2))
        },
    })

    return (
        <div className="p-6 bg-white rounded-lg shadow-xl max-w-md mx-auto mt-10">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">TanStack Form Demo</h2>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    form.handleSubmit()
                }}
                className="space-y-4"
            >
                <div>
                    <form.Field
                        name="firstName"
                        children={(field) => (
                            <label className="block">
                                <span className="text-gray-700 font-medium">First Name</span>
                                <input
                                    name={field.name}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-2"
                                    placeholder="John"
                                />
                            </label>
                        )}
                    />
                </div>
                <div>
                    <form.Field
                        name="lastName"
                        children={(field) => (
                            <label className="block">
                                <span className="text-gray-700 font-medium">Last Name</span>
                                <input
                                    name={field.name}
                                    value={field.state.value}
                                    onBlur={field.handleBlur}
                                    onChange={(e) => field.handleChange(e.target.value)}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm bg-gray-50 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 p-2"
                                    placeholder="Doe"
                                />
                            </label>
                        )}
                    />
                </div>
                <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline transition duration-150 ease-in-out"
                >
                    Submit
                </button>
            </form>
        </div>
    )
}
