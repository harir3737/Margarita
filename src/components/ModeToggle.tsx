import React from 'react';
import { FaMoon, FaSun } from 'react-icons/fa';
import { useTheme } from './theme-provider';
import { Button } from './ui/Button';

export function ModeToggle() {
    const { theme, setTheme } = useTheme();

    return (
        <Button
            variant="ghost"
            size="sm"
            className="w-10 h-10 rounded-full p-0"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
            <FaSun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-yellow-500" />
            <FaMoon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-blue-400" />
            <span className="sr-only">Toggle theme</span>
        </Button>
    );
}
