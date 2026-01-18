import React from 'react';
import { FaSearch } from 'react-icons/fa';

interface SearchInputProps {
    className?: string;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({ className, value, onChange, placeholder = "Search an work..." }) => {
    return (
        <div className={`relative w-full ${className}`}>
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
                type="text"
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full pl-10 pr-4 py-2.5 bg-bg-input rounded-full text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-border"
            />
        </div>
    );
};
