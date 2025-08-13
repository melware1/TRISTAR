import React, { useState, useEffect } from 'react';
import { expenseService } from '../services/api';

export default function BankBalanceModal({ isOpen, onClose, currentAmount }) {
  const [dailyExpenses, setDailyExpenses] = useState([]);
  const [totalDailyExpenses, setTotalDailyExpenses] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchDailyExpenses();
    }
  }, [isOpen]);

  const fetchDailyExpenses = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split('T')[0];
      const response = await expenseService.getAll();
      const expenses = response.data || [];
      
      // Filter expenses for today
      const todayExpenses = expenses.filter(expense => 
        new Date(expense.date).toISOString().split('T')[0] === today
      );
      
      setDailyExpenses(todayExpenses);
      
      // Calculate total daily expenses
      const total = todayExpenses.reduce((sum, expense) => sum + (parseFloat(expense.amount) || 0), 0);
      setTotalDailyExpenses(total);
    } catch (error) {
      console.error('Failed to fetch daily expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-2xl mx-4 shadow-2xl transform transition-all">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Bank Balance Details
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 focus:outline-none"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-6">
          {/* Bank Balance Section */}
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Current Bank Balance
            </h4>
            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
              KSh {currentAmount.toLocaleString('en-KE', { minimumFractionDigits: 2 })}
            </p>
          </div>

          {/* Daily Expenses Section */}
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
              Today's Expenses
            </h4>
            
            {loading ? (
              <div className="flex justify-center items-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : dailyExpenses.length > 0 ? (
              <div className="space-y-4">
                {dailyExpenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="flex justify-between items-center p-3 bg-white dark:bg-gray-600 rounded-lg shadow-sm"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {expense.description}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(expense.date).toLocaleTimeString()}
                      </p>
                    </div>
                    <p className={`text-lg font-semibold ${
                      expense.amount >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {expense.amount >= 0 ? '+' : '-'}KSh {Math.abs(expense.amount).toFixed(2)}
                    </p>
                  </div>
                ))}
                
                {/* Total Daily Expenses */}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                  <div className="flex justify-between items-center">
                    <p className="font-medium text-gray-900 dark:text-white">Total Daily Expenses</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">
                      KSh {totalDailyExpenses.toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                No expenses recorded for today
              </p>
            )}
          </div>

          {/* Net Balance Section */}
          <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Net Balance (Including Today's Expenses)
            </h4>
            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              KSh {(currentAmount + totalDailyExpenses).toLocaleString('en-KE', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
} 