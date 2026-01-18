import React from 'react';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { FaTimes, FaImage, FaLink } from 'react-icons/fa';
import { Button } from '../ui/Button';
import { supabase } from '../../utils/supabase';
import { DatePicker } from '../ui/DatePicker';
import { cn } from '../../lib/utils';

// Define the schema using Zod
const taskSchema = z.object({
    title: z.string().min(1, 'Task description is required'),
    images: z.array(z.string()).optional(),
    links: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    status: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface WorkModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialData?: TaskFormValues | null;
    taskId?: string; // Add taskId prop
    onSubmit: (data: TaskFormValues) => void;
    mode: 'add' | 'edit';
}

export const WorkModal: React.FC<WorkModalProps> = ({
    isOpen,
    onClose,
    initialData,
    taskId,
    onSubmit,
    mode
}) => {
    const form = useForm({
        defaultValues: initialData || {
            title: '',
            images: [],
            links: '',
            startDate: '',
            endDate: '',
            status: '0', // Default to Todo
        },
        onSubmit: async ({ value }) => {
            // Manual validation check if adapter fails
            const result = taskSchema.safeParse(value);
            if (result.success) {
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) throw new Error('User not authenticated');

                    let error;
                    const statusInt = parseInt(value.status || '0');

                    if (mode === 'add') {
                        const res = await supabase.from('tasks').insert([
                            {
                                title: value.title,
                                status: statusInt,
                                due_date: value.endDate || null,
                                start_date: value.startDate || null,
                                links: value.links || null,
                                user_id: user.id
                            }
                        ]);
                        error = res.error;
                    } else if (mode === 'edit' && taskId) {
                        const res = await supabase.from('tasks').update({
                            title: value.title,
                            status: statusInt,
                            due_date: value.endDate || null,
                            start_date: value.startDate || null,
                            links: value.links || null,
                        }).eq('id', taskId).eq('user_id', user.id);
                        error = res.error;
                    }

                    if (error) {
                        console.error('Error saving task:', error);
                    } else {
                        onSubmit(value);
                        onClose();
                    }
                } catch (err) {
                    console.error('Unexpected error:', err);
                }
            } else {
                console.error(result.error);
            }
        },
    });

    React.useEffect(() => {
        if (isOpen && mode === 'edit' && taskId) {
            const fetchTask = async () => {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                const { data, error } = await supabase
                    .from('tasks')
                    .select('*')
                    .eq('id', taskId)
                    .eq('user_id', user.id)
                    .single();

                if (data && !error) {
                    form.setFieldValue('title', data.title);
                    form.setFieldValue('links', data.links || '');
                    form.setFieldValue('startDate', data.start_date || '');
                    form.setFieldValue('endDate', data.due_date || '');
                    form.setFieldValue('status', data.status !== undefined ? data.status.toString() : '0');
                    // form.setFieldValue('images', []); // If images exist
                }
            };
            fetchTask();
        } else if (isOpen && mode === 'add') {
            form.reset();
        }
    }, [isOpen, mode, taskId]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200 p-4">
            <div className="w-full max-w-xl bg-bg-card rounded-2xl shadow-2xl border border-border animate-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                    <h2 className="text-lg font-bold text-text-primary">
                        {mode === 'add' ? 'Add Task' : 'Edit Task'}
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
                        {/* Status Select - Compact Colored Buttons */}
                        <form.Field
                            name="status"
                            children={(field) => (
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Status</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {[
                                            { value: '0', label: 'To Do', color: 'bg-red-500', activeRing: 'ring-red-500/30' },
                                            { value: '1', label: 'In Progress', color: 'bg-yellow-500', activeRing: 'ring-yellow-500/30' },
                                            { value: '2', label: 'Done', color: 'bg-green-500', activeRing: 'ring-green-500/30' },
                                        ].map((option) => {
                                            const isSelected = field.state.value === option.value;
                                            return (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    onClick={() => field.handleChange(option.value)}
                                                    className={cn(
                                                        "h-9 rounded-lg text-xs font-bold transition-all duration-200 border-2 select-none",
                                                        isSelected
                                                            ? `${option.color} text-white border-transparent shadow-md scale-[1.02]`
                                                            : "bg-bg-input border-transparent text-text-secondary hover:bg-bg-input/80 hover:scale-[1.01]"
                                                    )}
                                                >
                                                    {option.label}
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
                        />

                        {/* Task Description */}
                        <form.Field
                            name="title"
                            children={(field) => (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Task Description</label>
                                    <input
                                        value={field.state.value}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        placeholder="Enter task description..."
                                        className="w-full px-3 py-2 text-sm bg-bg-input rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary placeholder:text-text-muted transition-all"
                                    />
                                </div>
                            )}
                        />

                        {/* Links */}
                        <form.Field
                            name="links"
                            children={(field) => (
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Links</label>
                                    <div className="flex items-center gap-2">
                                        <div className="relative flex-1">
                                            <FaLink className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
                                            <input
                                                value={field.state.value || ''}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                                placeholder="Add a link..."
                                                className="w-full pl-9 pr-3 py-2 text-sm bg-bg-input rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/50 text-text-primary placeholder:text-text-muted transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        />

                        {/* Dates Row */}
                        <div className="grid grid-cols-2 gap-3">
                            <form.Field
                                name="startDate"
                                children={(field) => (
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Start Date</label>
                                        <DatePicker
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            className="w-full py-2 text-sm rounded-lg"
                                        />
                                    </div>
                                )}
                            />
                            <form.Field
                                name="endDate"
                                children={(field) => (
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">End Date</label>
                                        <DatePicker
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                            className="w-full py-2 text-sm rounded-lg"
                                        />
                                    </div>
                                )}
                            />
                        </div>

                        {/* Add Images (Compact) */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-text-secondary uppercase tracking-wider">Attachments</label>
                            <div className="border border-dashed border-border rounded-lg p-4 flex items-center justify-center gap-2 text-center hover:bg-bg-input/50 transition-colors cursor-pointer group">
                                <FaImage className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
                                <span className="text-xs text-text-secondary">Upload images</span>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-2 pt-4 border-t border-border mt-6">
                            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="px-4 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-text-secondary">
                                Cancel
                            </Button>
                            <Button type="submit" variant="primary" size="sm" className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-white text-sm font-semibold shadow-md">
                                {mode === 'add' ? 'Add Task' : 'Save'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};


