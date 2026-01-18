import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FaCheckCircle, FaTrash } from 'react-icons/fa';
import { MdDragIndicator } from 'react-icons/md';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

export interface Task {
    id: string;
    title: string;
    date: string;
    status: 'todo' | 'in-progress' | 'completed';
    due_date?: string;
}

interface TaskCardProps {
    task: Task;
    onEdit?: (task: Task) => void;
    onDelete?: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const isCompleted = task.status === 'completed';

    // Check if overdue
    const isOverdue = React.useMemo(() => {
        if (isCompleted || !task.due_date) return false;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Parsing it usually sets it to UTC midnight or local midnight depending on browser.
        // To be safe assuming YYYY-MM-DD input treated as local date component:
        const [year, month, day] = task.due_date.split('-').map(Number);
        const due = new Date(year, month - 1, day);

        return due < today;
    }, [task.due_date, isCompleted]);

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => onEdit?.(task)}
            className={cn(
                "bg-bg-card p-5 rounded-2xl shadow-sm border border-border group hover:shadow-md transition-all cursor-grab active:cursor-grabbing mb-3 relative overflow-hidden",
                isCompleted ? "opacity-75" : "",
                isOverdue ? "bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-800/30" : ""
            )}
        >
            <div className="flex items-center justify-between mb-3 text-xs font-semibold uppercase tracking-wider">
                <div className="flex items-center gap-2">
                    <MdDragIndicator className="w-5 h-5 text-text-muted cursor-grab hover:text-primary transition-colors" />
                    {isCompleted && (
                        <FaCheckCircle className="w-5 h-5 text-green-500" />
                    )}
                    <span className={cn(
                        isCompleted ? "text-green-600 dark:text-green-400" : "text-text-secondary",
                        !isCompleted && isOverdue ? "text-red-500 font-bold" : ""
                    )}>
                        {isCompleted ? "Completed " : "Due "}{task.date}
                    </span>
                </div>

                {/* Actions: Always visible */}
                <div className="flex items-center gap-1 transition-opacity">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-text-muted hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete?.(task);
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                    >
                        <FaTrash className="w-3.5 h-3.5" />
                    </Button>
                </div>
            </div>

            <h3 className={cn(
                "font-bold text-lg leading-tight transition-colors",
                isCompleted ? "text-text-muted" : "text-text-primary",
                isOverdue && !isCompleted ? "text-red-900 dark:text-red-200" : ""
            )}>
                {task.title}
            </h3>
        </div>
    );
};
