import React from 'react';
import { Button } from './Button';
import { FaExclamationTriangle } from 'react-icons/fa';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'primary';
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'primary'
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-sm bg-bg-card rounded-2xl shadow-xl border border-border p-6 m-4 animate-in zoom-in-95 duration-200">
                <div className="flex items-center gap-3 mb-4">
                    <div className={`p-3 rounded-full ${variant === 'danger' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                        <FaExclamationTriangle className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-text-primary">{title}</h3>
                </div>

                <p className="text-text-secondary mb-6 leading-relaxed">
                    {message}
                </p>

                <div className="flex items-center justify-end gap-3">
                    <Button variant="ghost" onClick={onClose} className="text-text-secondary rounded-xl">
                        {cancelText}
                    </Button>
                    <Button
                        onClick={() => {
                            onConfirm();
                            onClose();
                        }}
                        className={`text-white rounded-xl shadow-lg ${variant === 'danger' ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' : 'bg-primary hover:bg-primary-dark shadow-blue-500/20'}`}
                    >
                        {confirmText}
                    </Button>
                </div>
            </div>
        </div>
    );
};
