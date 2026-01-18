
import React from 'react';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { FaTimes } from 'react-icons/fa';
import { Button } from '../ui/Button';

// Define the schema using Zod
const transactionSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    date: z.string().min(1, 'Date is required'),
    amount: z.string().min(1, 'Amount is required'),
});

type TransactionFormValues = z.infer<typeof transactionSchema>;

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialData?: TransactionFormValues | null;
    onSubmit: (data: TransactionFormValues) => void;
    type: 'Income' | 'Expense';
    mode: 'add' | 'edit';
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
    isOpen,
    onClose,
    initialData,
    onSubmit,
    type,
    mode
}) => {
    const form = useForm({
        defaultValues: initialData || {
            name: '',
            date: new Date().toISOString().split('T')[0], // Default to today
            amount: '',
        },
        onSubmit: async ({ value }) => {
            const result = transactionSchema.safeParse(value);
            if (result.success) {
                onSubmit(value);
                onClose();
            } else {
                console.error(result.error);
            }
        },
    });

    // Reset or set data when modal opens
    React.useEffect(() => {
        if (isOpen) {
            if (mode === 'edit' && initialData) {
                // Determine format of initialData.date. 
                // If it's DD/MM/YY (like "01/01/26"), convert to YYYY-MM-DD for input
                let dateValue = initialData.date;
                if (dateValue && dateValue.includes('/')) {
                    const parts = dateValue.split('/');
                    if (parts.length === 3) {
                        // Assuming DD/MM/YY
                        // 20 + YY
                        dateValue = `20${parts[2]}-${parts[1]}-${parts[0]}`;
                    }
                }

                // Remove commas from amount for input
                const amountValue = initialData.amount ? initialData.amount.replace(/,/g, '') : '';

                form.setFieldValue('name', initialData.name);
                form.setFieldValue('date', dateValue);
                form.setFieldValue('amount', amountValue);
            } else {
                form.reset();
                form.setFieldValue('date', new Date().toISOString().split('T')[0]);
            }
        }
    }, [isOpen, mode, initialData]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200 p-4">
            <div className="w-full max-w-md bg-bg-card rounded-2xl shadow-2xl border border-border animate-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                    <h2 className="text-lg font-bold text-text-primary">
                        {mode === 'add' ? `Add ${type}` : `Edit ${type}`}
                    </h2>
                    <Button variant="ghost" size="sm" onClick={onClose} className="text-text-secondary hover:text-text-primary">
                        <FaTimes className="w-4 h-4" />
                    </Button>
                </div>

                {/* Form Content */}
                <div className="p-6">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            form.handleSubmit();
                        }}
                        className="space-y-5"
                    >
                        {/* Name Field */}
                        <form.Field
                            name="name"
                            children={(field) => (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                                        {type === 'Income' ? 'Source' : 'Expense Name'}
                                    </label>
                                    <input
                                        value={field.state.value}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        placeholder={type === 'Income' ? "e.g. Salary" : "e.g. Rent"}
                                        className="w-full px-3 py-2 text-sm bg-bg-input rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary placeholder:text-text-muted transition-all"
                                        autoFocus
                                    />
                                    {field.state.meta.errors ? (
                                        <p className="text-xs text-red-500">{field.state.meta.errors.join(', ')}</p>
                                    ) : null}
                                </div>
                            )}
                        />

                        {/* Date Field */}
                        <form.Field
                            name="date"
                            children={(field) => (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Date</label>
                                    <input
                                        type="date"
                                        value={field.state.value}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        className="w-full px-3 py-2 text-sm bg-bg-input rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary placeholder:text-text-muted transition-all"
                                    />
                                </div>
                            )}
                        />

                        {/* Amount Field */}
                        <form.Field
                            name="amount"
                            children={(field) => (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Amount</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary font-medium">₹</span>
                                        <input
                                            type="number"
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            placeholder="0.00"
                                            className="w-full pl-7 pr-3 py-2 text-sm bg-bg-input rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary placeholder:text-text-muted transition-all"
                                        />
                                    </div>
                                </div>
                            )}
                        />

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-2 pt-4 border-t border-border mt-6">
                            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="px-4 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-text-secondary">
                                Cancel
                            </Button>
                            <Button type="submit" variant="primary" size="sm" className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-white text-sm font-semibold shadow-md">
                                {mode === 'add' ? 'Add' : 'Save Changes'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
