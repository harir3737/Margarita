import { FaRegBell } from 'react-icons/fa';
import { ModeToggle } from './ModeToggle';
import { Button } from './ui/Button';
import { UserMenu } from './UserMenu';

export const Topbar = () => {
    return (
        <header className="h-14 px-4 md:px-8 flex items-center justify-end bg-bg-card/50 backdrop-blur-sm sticky top-0 z-10 border-b border-border/10">

            {/* Actions */}
            <div className="flex items-center gap-2 md:gap-4 shrink-0">
                <ModeToggle />
                <Button variant="ghost" size="sm" className="rounded-full w-10 h-10 p-0 text-text-secondary relative">
                    <FaRegBell className="w-5 h-5" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-900"></span>
                </Button>

                <UserMenu />
            </div>
        </header>
    );
};
