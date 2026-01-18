import React from 'react';
import { FaCalendarAlt } from 'react-icons/fa';
import { cn } from '../../lib/utils';

interface DatePickerProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    containerClassName?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({
    className,
    label,
    containerClassName,
    ...props
}) => {
    return (
        <div className={cn("space-y-2", containerClassName)}>
            {label && (
                <label className="text-sm font-medium text-text-secondary">
                    {label}
                </label>
            )}
            <div className="relative">
                <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                    type="date"
                    className={cn(
                        "w-full pl-10 pr-4 py-3 bg-bg-input rounded-xl border border-border",
                        "focus:outline-none focus:ring-2 focus:ring-primary/50",
                        "text-text-primary placeholder:text-text-muted transition-all",
                        "dark:[color-scheme:dark]", // Ensures calendar drawer is dark in dark mode
                        className
                    )}
                    {...props}
                />
            </div>
        </div>
    );
};
