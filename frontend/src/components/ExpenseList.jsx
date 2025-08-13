import React, { useState, useEffect } from 'react';
import ExpenseModal from './ExpenseModal';
import { expenseService, bankService } from '../services/api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export default function ExpenseList() {
  const [expenses, setExpenses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const [dateFilter, setDateFilter] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchExpenses();
  }, [dateFilter]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if user is authenticated
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in to view expenses');
        navigate('/login');
        return;
      }

      const response = await expenseService.getAll();
      if (Array.isArray(response.data)) {
        setExpenses(response.data);
      } else {
        console.warn('Expected expenses data to be an array but got:', response.data);
        setExpenses([]);
      }
    } catch (error) {
      console.error('Failed to fetch expenses:', error);
      if (error.response?.status === 401) {
        setError('Your session has expired. Please log in again.');
        navigate('/login');
      } else {
        setError('Failed to load expenses. Please try again later.');
        toast.error('Failed to load expenses');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveExpense = async (expenseData) => {
    try {
      // Check if user is authenticated
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please log in to save expenses');
        navigate('/login');
        return;
      }

      if (editingExpense) {
        // Update existing expense
        const response = await expenseService.update(editingExpense.id, expenseData);
        setExpenses(expenses.map(exp => 
          exp.id === editingExpense.id ? response.data : exp
        ));

        // Update bank balance for the difference
        const difference = expenseData.amount - editingExpense.amount;
        if (difference !== 0) {
          // If the new amount is positive, it means money is being added
          // If the new amount is negative, it means money is being deducted
          await bankService.updateBalance(
            difference, // Positive difference adds to balance, negative difference subtracts
            `Expense Update: ${expenseData.description}`
          );
        }
        toast.success('Expense updated successfully');
      } else {
        // Create new expense
        const response = await expenseService.create(expenseData);
        setExpenses([...expenses, response.data]);

        // Update bank balance for new expense
        // If amount is positive, it means money is being added
        // If amount is negative, it means money is being deducted
        await bankService.updateBalance(
          expenseData.amount, // Positive amount adds to balance, negative amount subtracts
          `New Expense: ${expenseData.description}`
        );
        toast.success('Expense added successfully');
      }
      setEditingExpense(null);
    } catch (error) {
      console.error('Failed to save expense:', error);
      if (error.response?.status === 401) {
        toast.error('Your session has expired. Please log in again.');
        navigate('/login');
      } else {
        const errorMessage = error.response?.data?.error || 'Failed to save expense';
        toast.error(errorMessage);
      }
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) {
      return;
    }

    try {
      // Check if user is authenticated
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please log in to delete expenses');
        navigate('/login');
        return;
      }

      // Get the expense before deleting
      const expenseToDelete = expenses.find(exp => exp.id === id);
      if (!expenseToDelete) {
        throw new Error('Expense not found');
      }

      await expenseService.delete(id);
      setExpenses(expenses.filter(exp => exp.id !== id));

      // Update bank balance by reversing the original transaction
      // If the original amount was positive (money added), we need to subtract it
      // If the original amount was negative (money deducted), we need to add it back
      await bankService.updateBalance(
        -expenseToDelete.amount, // Reverse the original transaction
        `Expense Deleted: ${expenseToDelete.description}`
      );

      toast.success('Expense deleted successfully');
    } catch (error) {
      console.error('Failed to delete expense:', error);
      if (error.response?.status === 401) {
        toast.error('Your session has expired. Please log in again.');
        navigate('/login');
      } else {
        const errorMessage = error.response?.data?.error || 'Failed to delete expense';
        toast.error(errorMessage);
      }
    }
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Daily Expenses</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Expense
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={dateFilter.startDate}
              onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={dateFilter.endDate}
              onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-lg font-semibold">
              Total: KSh {totalExpenses.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {expenses.map((expense) => (
            <div
              key={expense.id}
              className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium">{expense.description}</h3>
                  <p className="text-sm text-gray-600">{new Date(expense.date).toLocaleDateString()}</p>
                  <p className={`text-sm font-medium ${expense.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {expense.amount >= 0 ? '+' : '-'}KSh {Math.abs(expense.amount).toFixed(2)}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setEditingExpense(expense);
                      setIsModalOpen(true);
                    }}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDeleteExpense(expense.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}

          {expenses.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No expenses found for the selected date range
            </div>
          )}
        </div>
      </div>

      <ExpenseModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
        editData={editingExpense}
      />
    </div>
  );
} 