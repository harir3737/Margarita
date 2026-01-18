
import { useState, useMemo, useEffect } from 'react';
import { FiChevronDown, FiPlus, FiEdit2, FiTrash2 } from "react-icons/fi";
import { cn } from '../../lib/utils';
import { TransactionModal } from './TransactionModal';
import { ConfirmationModal } from '../ui/ConfirmationModal';
import { financeService, type Transaction } from '../../features/api/financeService';

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const years = ["2024", "2025", "2026", "2027"];

export function FinanceDashboard() {
    const [selectedMonth, setSelectedMonth] = useState("Jan");
    const [selectedYear, setSelectedYear] = useState("2026");
    const [activeTab, setActiveTab] = useState<'Money' | 'Analytics'>('Money');

    // State for items
    const [incomeItems, setIncomeItems] = useState<Transaction[]>([]);
    const [expenseItems, setExpenseItems] = useState<Transaction[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
    const [modalType, setModalType] = useState<'Income' | 'Expense'>('Income');
    const [selectedItem, setSelectedItem] = useState<Transaction | null>(null);

    // Calculations
    const parseAmount = (amountStr: string) => parseFloat(amountStr.replace(/,/g, '')) || 0;
    const formatAmount = (amount: number) => amount.toLocaleString('en-IN');

    const totalIncome = useMemo(() => {
        const total = incomeItems.reduce((acc, item) => acc + parseAmount(item.amount), 0);
        return formatAmount(total);
    }, [incomeItems]);

    const totalExpenses = useMemo(() => {
        const total = expenseItems.reduce((acc, item) => acc + parseAmount(item.amount), 0);
        return formatAmount(total);
    }, [expenseItems]);

    const savings = useMemo(() => {
        const income = parseFloat(totalIncome.replace(/,/g, ''));
        const expense = parseFloat(totalExpenses.replace(/,/g, ''));
        return formatAmount(income - expense);
    }, [totalIncome, totalExpenses]);


    // Delete Confirmation State
    const [deleteConfirmation, setDeleteConfirmation] = useState<{
        isOpen: boolean;
        itemId: number | null;
        type: 'Income' | 'Expense' | null;
    }>({
        isOpen: false,
        itemId: null,
        type: null,
    });

    // Fetch Data
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const monthIndex = months.indexOf(selectedMonth) + 1;
            const year = parseInt(selectedYear);

            const [incomes, expenses] = await Promise.all([
                financeService.fetchIncomes(monthIndex, year),
                financeService.fetchExpenses(monthIndex, year)
            ]);
            setIncomeItems(incomes);
            setExpenseItems(expenses);
        } catch (error) {
            console.error("Failed to fetch finance data", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [selectedMonth, selectedYear]);

    // Handlers
    const handleAdd = (type: 'Income' | 'Expense') => {
        setModalType(type);
        setModalMode('add');
        setSelectedItem(null);
        setIsModalOpen(true);
    };

    const handleEdit = (item: Transaction, type: 'Income' | 'Expense') => {
        setModalType(type);
        setModalMode('edit');
        setSelectedItem(item);
        setIsModalOpen(true);
    };

    const handleDelete = (id: number, type: 'Income' | 'Expense') => {
        setDeleteConfirmation({
            isOpen: true,
            itemId: id,
            type: type
        });
    };

    const confirmDelete = async () => {
        const { itemId, type } = deleteConfirmation;
        if (itemId !== null && type) {
            try {
                if (type === 'Income') {
                    await financeService.deleteIncome(itemId);
                } else {
                    await financeService.deleteExpense(itemId);
                }
                fetchData(); // Refresh data
            } catch (error) {
                console.error("Failed to delete item", error);
            }
        }
    };

    const handleSave = async (data: { name: string; date: string; amount: string }) => {
        // Prepare data for API
        const apiData = {
            name: data.name,
            date: data.date, // Already YYYY-MM-DD from modal
            amount: parseFloat(data.amount.replace(/,/g, ''))
        };

        try {
            if (modalType === 'Income') {
                if (modalMode === 'add') {
                    await financeService.addIncome(apiData);
                } else {
                    await financeService.updateIncome(selectedItem!.id, apiData);
                }
            } else {
                if (modalMode === 'add') {
                    await financeService.addExpense(apiData);
                } else {
                    await financeService.updateExpense(selectedItem!.id, apiData);
                }
            }
            fetchData(); // Refresh data
            setIsModalOpen(false);
        } catch (error) {
            console.error("Failed to save transaction", error);
        }
    };

    if (isLoading && incomeItems.length === 0 && expenseItems.length === 0) {
        return (
            <div className="p-8 flex items-center justify-center h-full">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-8 h-full flex flex-col gap-6 w-full">
            {/* Top Bar */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                {/* Tabs */}
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setActiveTab('Money')}
                        className={cn(
                            "px-8 py-2.5 rounded-lg font-medium transition-colors shadow-sm",
                            activeTab === 'Money'
                                ? "bg-primary text-white"
                                : "bg-bg-card text-text-secondary hover:text-text-primary"
                        )}
                    >
                        Money
                    </button>
                    <button
                        onClick={() => setActiveTab('Analytics')}
                        className={cn(
                            "px-8 py-2.5 rounded-lg font-medium transition-colors border border-transparent",
                            activeTab === 'Analytics'
                                ? "bg-primary text-white shadow-sm"
                                : "text-text-secondary hover:text-text-primary hover:bg-bg-card/50"
                        )}
                    >
                        Analytics
                    </button>
                </div>

                {/* Date Pickers */}
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="appearance-none bg-bg-card border border-border/50 rounded-lg px-4 py-2 pr-10 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer shadow-sm hover:border-primary/30 transition-colors w-24"
                        >
                            {months.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                        <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary w-4 h-4 pointer-events-none" />
                    </div>
                    <div className="relative group">
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="appearance-none bg-bg-card border border-border/50 rounded-lg px-4 py-2 pr-10 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer shadow-sm hover:border-primary/30 transition-colors w-28"
                        >
                            {years.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                        <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary w-4 h-4 pointer-events-none" />
                    </div>
                </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'Money' ? (
                <div className="flex flex-col gap-6 h-full min-h-0">
                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0 flex-1">

                        {/* Add Money Card */}
                        <div className="bg-bg-card rounded-xl shadow-sm border border-border/50 flex flex-col h-full overflow-hidden">
                            {/* Header (Sticky) */}
                            <div className="p-5 border-b border-border/50 flex justify-between items-center sticky top-0 bg-bg-card z-10 shrink-0">
                                <h3 className="text-lg font-semibold text-text-primary">Add money</h3>
                                <button
                                    onClick={() => handleAdd('Income')}
                                    className="group flex items-center justify-center gap-0 hover:gap-2 p-2 hover:px-3 rounded-full bg-primary text-white shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/40 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] overflow-hidden"
                                >
                                    <FiPlus className="w-5 h-5 shrink-0" />
                                    <span className="w-0 overflow-hidden group-hover:w-auto opacity-0 group-hover:opacity-100 transition-all duration-300 text-sm font-semibold whitespace-nowrap">Add</span>
                                </button>
                            </div>

                            {/* Table */}
                            <div className="flex flex-col flex-1 min-h-0">
                                {/* Table Header (Sticky) */}
                                <div className="grid grid-cols-12 p-4 border-b border-border/50 bg-bg-body/50 text-text-secondary font-medium sticky top-0 z-10">
                                    <div className="col-span-4 pl-2">Source</div>
                                    <div className="col-span-3 text-center">Date</div>
                                    <div className="col-span-3 text-right pr-2">Amount</div>
                                    <div className="col-span-2 text-center">Action</div>
                                </div>

                                {/* Rows (Scrollable) */}
                                <div className="flex-1 overflow-y-auto">
                                    {incomeItems.map((item) => (
                                        <div key={item.id} className="grid grid-cols-12 p-3 border-b border-border/50 items-center hover:bg-bg-body/30 transition-colors group">
                                            <div className="col-span-4 pl-2 text-text-primary font-medium truncate" title={item.name}>{item.name}</div>
                                            <div className="col-span-3 text-center text-text-secondary text-sm">{item.date}</div>
                                            <div className="col-span-3 text-right pr-2 font-medium text-text-primary">₹{formatAmount(parseFloat(item.amount.replace(/,/g, '')))}</div>
                                            <div className="col-span-2 flex justify-center gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleEdit(item, 'Income')}
                                                    className="p-1.5 rounded-md hover:bg-blue-500/10 hover:text-blue-500 text-text-secondary transition-colors"
                                                    title="Edit"
                                                >
                                                    <FiEdit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id, 'Income')}
                                                    className="p-1.5 rounded-md hover:bg-red-500/10 hover:text-red-500 text-text-secondary transition-colors"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {incomeItems.length === 0 && !isLoading && (
                                        <div className="p-8 text-center text-text-muted text-sm">No income records yet.</div>
                                    )}
                                </div>

                                {/* Total Row (Sticky Bottom) */}
                                <div className="grid grid-cols-12 p-4 bg-bg-body/20 items-center border-t border-border/50 shrink-0">
                                    <div className="col-span-7 pl-2 font-semibold text-text-primary">Total</div>
                                    <div className="col-span-3 text-right pr-2 font-bold text-text-primary">₹{totalIncome}</div>
                                    <div className="col-span-2"></div>
                                </div>
                            </div>
                        </div>

                        {/* Add Expenses Card */}
                        <div className="bg-bg-card rounded-xl shadow-sm border border-border/50 flex flex-col h-full overflow-hidden">
                            {/* Header (Sticky) */}
                            <div className="p-5 border-b border-border/50 flex justify-between items-center sticky top-0 bg-bg-card z-10 shrink-0">
                                <h3 className="text-lg font-semibold text-text-primary">Add expenses</h3>
                                <button
                                    onClick={() => handleAdd('Expense')}
                                    className="group flex items-center justify-center gap-0 hover:gap-2 p-2 hover:px-3 rounded-full bg-primary text-white shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/40 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] overflow-hidden"
                                >
                                    <FiPlus className="w-5 h-5 shrink-0" />
                                    <span className="w-0 overflow-hidden group-hover:w-auto opacity-0 group-hover:opacity-100 transition-all duration-300 text-sm font-semibold whitespace-nowrap">Add</span>
                                </button>
                            </div>

                            {/* Table */}
                            <div className="flex flex-col flex-1 min-h-0">
                                {/* Table Header (Sticky) */}
                                <div className="grid grid-cols-12 p-4 border-b border-border/50 bg-bg-body/50 text-text-secondary font-medium sticky top-0 z-10">
                                    <div className="col-span-4 pl-2">Expense</div>
                                    <div className="col-span-3 text-center">Date</div>
                                    <div className="col-span-3 text-right pr-2">Amount</div>
                                    <div className="col-span-2 text-center">Action</div>
                                </div>

                                {/* Rows (Scrollable) */}
                                <div className="flex-1 overflow-y-auto">
                                    {expenseItems.map((item) => (
                                        <div key={item.id} className="grid grid-cols-12 p-3 border-b border-border/50 items-center hover:bg-bg-body/30 transition-colors group">
                                            <div className="col-span-4 pl-2 text-text-primary font-medium truncate" title={item.name}>{item.name}</div>
                                            <div className="col-span-3 text-center text-text-secondary text-sm">{item.date}</div>
                                            <div className="col-span-3 text-right pr-2 font-medium text-text-primary">₹{formatAmount(parseFloat(item.amount.replace(/,/g, '')))}</div>
                                            <div className="col-span-2 flex justify-center gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleEdit(item, 'Expense')}
                                                    className="p-1.5 rounded-md hover:bg-blue-500/10 hover:text-blue-500 text-text-secondary transition-colors"
                                                    title="Edit"
                                                >
                                                    <FiEdit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(item.id, 'Expense')}
                                                    className="p-1.5 rounded-md hover:bg-red-500/10 hover:text-red-500 text-text-secondary transition-colors"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {expenseItems.length === 0 && !isLoading && (
                                        <div className="p-8 text-center text-text-muted text-sm">No expenses records yet.</div>
                                    )}
                                </div>

                                {/* Total Row (Sticky Bottom) */}
                                <div className="grid grid-cols-12 p-4 bg-bg-body/20 items-center border-t border-border/50 shrink-0">
                                    <div className="col-span-7 pl-2 font-semibold text-text-primary">Total</div>
                                    <div className="col-span-3 text-right pr-2 font-bold text-text-primary">₹{totalExpenses}</div>
                                    <div className="col-span-2"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Savings Card */}
                    <div className="bg-bg-card rounded-xl shadow-sm border border-border/50 p-6 flex items-center justify-between shrink-0">
                        <span className="text-xl font-medium text-text-primary">Savings</span>
                        <span className={cn("text-2xl font-bold", parseFloat(savings.replace(/,/g, '')) >= 0 ? "text-green-500" : "text-red-500")}>
                            ₹{savings}
                        </span>
                    </div>

                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-10 text-center opacity-60">
                    <p className="text-xl font-medium text-text-primary mb-2">Analytics Coming Soon</p>
                    <p className="text-text-secondary">We are working on advanced charts and insights for you.</p>
                </div>
            )}

            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                type={modalType}
                mode={modalMode}
                initialData={selectedItem}
                onSubmit={handleSave}
            />

            <ConfirmationModal
                isOpen={deleteConfirmation.isOpen}
                onClose={() => setDeleteConfirmation({ isOpen: false, itemId: null, type: null })}
                onConfirm={confirmDelete}
                title={`Delete ${deleteConfirmation.type}`}
                message={`Are you sure you want to delete this ${deleteConfirmation.type?.toLowerCase()} item?.`}
                variant="danger"
                confirmText="Delete"
            />
        </div>
    );
}
