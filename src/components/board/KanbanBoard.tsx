import { useEffect, useState } from 'react';
import {
    DndContext,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragOverlay,
    useDroppable,
    type DragStartEvent,
    type DragOverEvent,
    type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { TaskCard } from './TaskCard';
import { Button } from '../ui/Button';
import { FaPlus } from 'react-icons/fa';
import { cn } from '../../lib/utils';
import { WorkModal } from './WorkModal';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { SearchInput } from '../ui/SearchInput';

const SortableList = ({ id, items, onEdit, onDelete }: { id: string; items: Task[]; onEdit: (task: Task) => void; onDelete: (task: Task) => void }) => {
    const { setNodeRef } = useDroppable({ id });

    return (
        <SortableContext id={id} items={items.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <div ref={setNodeRef} className="space-y-4 min-h-[200px]" id={id}>
                {items.map((task) => (
                    <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} />
                ))}
                {items.length === 0 && (
                    <div className="h-32 border-2 border-dashed border-border rounded-xl flex items-center justify-center text-text-muted">
                        Drop items
                    </div>
                )}
            </div>
        </SortableContext>
    );
};

import { taskService, type Task } from '../../features/api/taskService';

// ... (existing imports, but remove Task from TaskCard import if it exists there, or just alias it)
// We need to check if TaskCard exports Task type. It does. 
// However, the service now defines the Task type used for API data. Ideally they match.
// Let's use the one from service for data fetching.

export const KanbanBoard = () => {
    const [tasks, setTasks] = useState<Task[]>([]); // Use Task from service or compatible
    const [searchQuery, setSearchQuery] = useState('');
    // Tab state for mobile (todo | in-progress | completed)
    const [activeTab, setActiveTab] = useState<'todo' | 'in-progress' | 'completed'>('todo');
    const [activeId, setActiveId] = useState<string | null>(null);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');

    // Delete Confirmation State
    const [deleteConfig, setDeleteConfig] = useState<{ isOpen: boolean; taskId: string | null }>({
        isOpen: false,
        taskId: null
    });

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Loading State
    const [isLoading, setIsLoading] = useState(true);

    const fetchTasks = async (query: string = '') => {
        setIsLoading(true);
        try {
            const data = await taskService.fetchTasks(query);
            setTasks(data);
        } catch (error) {
            console.error('Error fetching tasks:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchTasks(searchQuery);
        }, 300); // Debounce search

        return () => clearTimeout(timeoutId);
    }, [searchQuery]);

    // ... (keep existing filtered tasks)
    const todoTasks = tasks.filter(t => t.status === 'todo');
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
    const completedTasks = tasks.filter(t => t.status === 'completed');

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        if (activeId === overId) return;

        const activeTask = tasks.find(t => t.id === activeId);
        if (!activeTask) return;

        // Determine target status based on overId (container or card)
        const isOverTodo = overId === 'todo-column';
        const isOverInProgress = overId === 'in-progress-column';
        const isOverCompleted = overId === 'completed-column';

        let newStatus = activeTask.status;

        if (isOverTodo) newStatus = 'todo';
        else if (isOverInProgress) newStatus = 'in-progress';
        else if (isOverCompleted) newStatus = 'completed';
        else {
            const overTask = tasks.find(t => t.id === overId);
            if (overTask) newStatus = overTask.status;
        }

        if (activeTask.status !== newStatus) {
            setTasks((prev) => {
                return prev.map(t =>
                    t.id === activeId ? { ...t, status: newStatus } : t
                );
            });
        }
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);
        if (!over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        // If dropped in same place, do nothing
        if (activeId === overId) return;

        const activeTask = tasks.find(t => t.id === activeId);
        if (!activeTask) return;

        // Determine target status based on overId
        const isOverTodo = overId === 'todo-column';
        const isOverInProgress = overId === 'in-progress-column';
        const isOverCompleted = overId === 'completed-column';

        let newStatusStr = activeTask.status;

        if (isOverTodo) newStatusStr = 'todo';
        else if (isOverInProgress) newStatusStr = 'in-progress';
        else if (isOverCompleted) newStatusStr = 'completed';
        else {
            // Dropped on another task?
            const overTask = tasks.find(t => t.id === overId);
            if (overTask) newStatusStr = overTask.status;
        }

        // Only update DB if status actually changed
        // Note: The UI is already optimistically updated by handleDragOver, 
        // but activeTask.status here refers to the state at the start of drag or current state?
        // Actually, handleDragOver calls setTasks, so 'tasks' is the CURRENT state (already moved).
        // Wait, 'activeTask' from 'tasks.find' will have the LATEST status if handleDragOver ran.
        // So we might just strictly check the 'newStatusStr' against the KNOWN column it was dropped into.

        // Let's rely on the calculated destination 'newStatusStr'.

        // Map string status to DB integer
        let statusInt = 0;
        if (newStatusStr === 'in-progress') statusInt = 1;
        if (newStatusStr === 'completed') statusInt = 2;

        try {
            const { error } = await taskService.updateTaskStatus(activeId, statusInt);

            if (error) {
                console.error('Error updating task status:', error);
                // Optionally revert state here if needed
                fetchTasks(searchQuery); // Re-sync on error
            }
        } catch (err) {
            console.error('Unexpected error moving task:', err);
        }
    };

    const handleAddTask = () => {
        setModalMode('add');
        setEditingTask(null);
        setIsModalOpen(true);
    };

    const handleEditTask = (task: Task) => {
        setModalMode('edit');
        setEditingTask(task);
        setIsModalOpen(true);
    };

    const handleDeleteClick = (task: Task) => {
        setDeleteConfig({ isOpen: true, taskId: task.id });
    };

    const handleConfirmDelete = async () => {
        if (deleteConfig.taskId) {
            try {
                const { error } = await taskService.deleteTask(deleteConfig.taskId);

                if (error) {
                    console.error('Error deleting task:', error);
                } else {
                    fetchTasks(searchQuery);
                }
            } catch (err) {
                console.error('Unexpected error deleting task:', err);
            }
        }
        setDeleteConfig({ isOpen: false, taskId: null });
    };

    const handleModalSubmit = (_data: any) => {
        // Since the API call is now handled in WorkModal (for add), we just need to refetch
        fetchTasks();
    };

    // Render helper
    if (isLoading && tasks.length === 0) {
        return (
            <div className="p-4 md:p-8 max-w-[1600px] mx-auto h-full flex flex-col justify-center items-center">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-text-secondary font-medium">Loading tasks...</p>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-[1600px] mx-auto h-full flex flex-col">
            <div className="mb-6 w-full max-w-md">
                <SearchInput
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-text-primary">Tasks</h2>
                <Button size="sm" onClick={handleAddTask} className="rounded-xl px-4 py-2 text-sm shadow-blue-200 dark:shadow-blue-900/20 shadow-lg font-bold bg-primary hover:bg-primary-dark text-white">
                    <FaPlus className="w-4 h-4 mr-2" />
                    Add Task
                </Button>
            </div>

            {isLoading && (
                <div className="absolute inset-0 z-50 bg-bg-body/50 backdrop-blur-sm flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}

            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
            >
                {/* Mobile Tab Switcher */}
                <div className="flex md:hidden p-1 bg-bg-column rounded-xl mb-6 border border-border overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('todo')}
                        className={cn(
                            "flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap",
                            activeTab === 'todo' ? "bg-sidebar-active-bg text-sidebar-active-text shadow-sm" : "text-text-secondary"
                        )}
                    >
                        Todo ({todoTasks.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('in-progress')}
                        className={cn(
                            "flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap",
                            activeTab === 'in-progress' ? "bg-sidebar-active-bg text-sidebar-active-text shadow-sm" : "text-text-secondary"
                        )}
                    >
                        In Progress ({inProgressTasks.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('completed')}
                        className={cn(
                            "flex-1 py-2 px-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap",
                            activeTab === 'completed' ? "bg-sidebar-active-bg text-sidebar-active-text shadow-sm" : "text-text-secondary"
                        )}
                    >
                        Done ({completedTasks.length})
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
                    {/* TODO Column */}
                    <div className={cn(
                        "rounded-3xl p-5 bg-bg-column min-h-[500px]",
                        activeTab === 'todo' ? "block" : "hidden md:block"
                    )}>
                        <div className="flex items-center justify-between mb-4 px-1">
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                                <h3 className="text-base font-bold text-text-primary">To Do</h3>
                                <span className="bg-gray-100 dark:bg-gray-800 text-text-secondary text-xs px-2 py-1 rounded-full">{todoTasks.length}</span>
                            </div>
                        </div>
                        <SortableList id="todo-column" items={todoTasks} onEdit={handleEditTask} onDelete={handleDeleteClick} />
                    </div>

                    {/* In Progress Column */}
                    <div className={cn(
                        "rounded-3xl p-5 bg-bg-column min-h-[500px]",
                        activeTab === 'in-progress' ? "block" : "hidden md:block"
                    )}>
                        <div className="flex items-center justify-between mb-4 px-1">
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                                <h3 className="text-base font-bold text-text-primary">In Progress</h3>
                                <span className="bg-gray-100 dark:bg-gray-800 text-text-secondary text-xs px-2 py-1 rounded-full">{inProgressTasks.length}</span>
                            </div>
                        </div>
                        <SortableList id="in-progress-column" items={inProgressTasks} onEdit={handleEditTask} onDelete={handleDeleteClick} />
                    </div>

                    {/* Completed Column */}
                    <div className={cn(
                        "rounded-3xl p-5 bg-bg-column min-h-[500px]",
                        activeTab === 'completed' ? "block" : "hidden md:block"
                    )}>
                        <div className="flex items-center justify-between mb-4 px-1">
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                                <h3 className="text-base font-bold text-text-primary">Done</h3>
                                <span className="bg-gray-100 dark:bg-gray-800 text-text-secondary text-xs px-2 py-1 rounded-full">{completedTasks.length}</span>
                            </div>
                        </div>
                        <SortableList id="completed-column" items={completedTasks} onEdit={handleEditTask} onDelete={handleDeleteClick} />
                    </div>
                </div>

                <DragOverlay>
                    {activeId ? (
                        <div className="opacity-90 rotate-2 scale-105 cursor-grabbing w-full">
                            <div className="bg-bg-card p-5 rounded-2xl shadow-xl border border-blue-200 dark:border-blue-900">
                                <TaskCard task={tasks.find(t => t.id === activeId)!} />
                            </div>
                        </div>
                    ) : null}
                </DragOverlay>

            </DndContext>

            <WorkModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                mode={modalMode}
                initialData={null} // We now fetch in modal
                taskId={editingTask?.id}
                onSubmit={handleModalSubmit}
            />

            <ConfirmationModal
                isOpen={deleteConfig.isOpen}
                onClose={() => setDeleteConfig({ ...deleteConfig, isOpen: false })}
                onConfirm={handleConfirmDelete}
                title="Delete Task"
                message="Are you sure you want to delete this task?."
                variant="danger"
                confirmText="Delete"
            />
        </div >
    );
};
