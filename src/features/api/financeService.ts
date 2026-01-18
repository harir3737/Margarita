
import { supabase } from '../../utils/supabase';

export interface Transaction {
    id: number;
    name: string;
    date: string; // YYYY-MM-DD from DB, formatted to DD/MM/YY for UI
    amount: string; // Stored as number, formatted to string for UI
    raw_date?: string; // YYYY-MM-DD
}

export const financeService = {
    // --- Income ---

    async fetchIncomes(month: number, year: number) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        // Construct start and end dates for the month
        // month is 1-indexed (1=Jan, 12=Dec)
        const startDate = `${year}-${String(month).padStart(2, '0')}-01`;

        // Calculate end date
        // Create date object for next month's 0th day (last day of current month)
        const endDay = new Date(year, month, 0).getDate();
        const endDate = `${year}-${String(month).padStart(2, '0')}-${endDay}`;

        const { data, error } = await supabase
            .from('incomes')
            .select('*')
            .eq('user_id', user.id)
            .gte('date', startDate)
            .lte('date', endDate)
            .order('date', { ascending: false });

        if (error) throw error;

        return (data || []).map((item: any) => ({
            id: item.id,
            name: item.name,
            amount: item.amount.toString(),
            date: formatDateForDisplay(item.date),
            raw_date: item.date
        }));
    },

    async addIncome(income: { name: string; amount: number; date: string }) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await supabase
            .from('incomes')
            .insert([{
                name: income.name,
                amount: income.amount,
                date: income.date,
                user_id: user.id
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateIncome(id: number, income: { name: string; amount: number; date: string }) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { error } = await supabase
            .from('incomes')
            .update({
                name: income.name,
                amount: income.amount,
                date: income.date
            })
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    },

    async deleteIncome(id: number) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { error } = await supabase
            .from('incomes')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    },

    async fetchExpenses(month: number, year: number) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
        const endDay = new Date(year, month, 0).getDate();
        const endDate = `${year}-${String(month).padStart(2, '0')}-${endDay}`;

        const { data, error } = await supabase
            .from('expenses')
            .select('*')
            .eq('user_id', user.id)
            .gte('date', startDate)
            .lte('date', endDate)
            .order('date', { ascending: false });

        if (error) throw error;

        return (data || []).map((item: any) => ({
            id: item.id,
            name: item.name,
            amount: item.amount.toString(),
            date: formatDateForDisplay(item.date),
            raw_date: item.date
        }));
    },

    async addExpense(expense: { name: string; amount: number; date: string }) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await supabase
            .from('expenses')
            .insert([{
                name: expense.name,
                amount: expense.amount,
                date: expense.date,
                user_id: user.id
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateExpense(id: number, expense: { name: string; amount: number; date: string }) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { error } = await supabase
            .from('expenses')
            .update({
                name: expense.name,
                amount: expense.amount,
                date: expense.date
            })
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    },

    async deleteExpense(id: number) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const { error } = await supabase
            .from('expenses')
            .delete()
            .eq('id', id)
            .eq('user_id', user.id);

        if (error) throw error;
    }
};

// Helper
function formatDateForDisplay(isoString: string): string {
    if (!isoString) return '';
    try {
        // Handle YYYY-MM-DD
        // Assuming YYYY-MM-DD input
        const [y, m, d] = isoString.split('-').map(Number);
        // Create formatted string DD/MM/YY
        const yy = y.toString().slice(-2);
        const mm = m.toString().padStart(2, '0');
        const dd = d.toString().padStart(2, '0');
        return `${dd}/${mm}/${yy}`;
    } catch {
        return isoString;
    }
}
