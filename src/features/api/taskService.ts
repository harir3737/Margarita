import { supabase } from '../../utils/supabase';

export interface Task {
    id: string;
    title: string;
    date: string;
    status: 'todo' | 'in-progress' | 'completed';
    due_date?: string; // from raw DB
}

export const taskService = {
    async fetchTasks(searchQuery: string = '') {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        let query = supabase.from('tasks').select('*').eq('user_id', user.id);

        if (searchQuery) {
            query = query.ilike('title', `%${searchQuery}%`);
        }

        const { data, error } = await query;

        if (error) throw error;

        return (data || []).map((item: any) => {
            let status: 'todo' | 'in-progress' | 'completed' = 'todo';
            if (item.status === 1) status = 'in-progress';
            if (item.status === 2) status = 'completed';

            // Format date if it exists
            let displayDate = '';
            if (item.due_date) {
                const d = new Date(item.due_date);
                // Format to DD/MM/YY
                displayDate = new Intl.DateTimeFormat('en-GB', {
                    day: '2-digit',
                    month: '2-digit',
                    year: '2-digit'
                }).format(d);
            }

            return {
                id: item.id.toString(), // Ensure ID is string
                title: item.title,
                date: displayDate,
                status: status,
                due_date: item.due_date // keep raw for reference if needed
            };
        });
    },

    async updateTaskStatus(id: string, status: number) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        return await supabase
            .from('tasks')
            .update({ status })
            .eq('id', id)
            .eq('user_id', user.id);
    },

    async deleteTask(id: string) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        return await supabase
            .from('tasks')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id);
    }
};
