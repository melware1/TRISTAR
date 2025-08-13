import React, { useState, useEffect } from 'react';
import BankModal from '../components/BankModal';
import BankBalanceModal from '../components/BankBalanceModal';
import { bankService, saleService, customerService, expenseService } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function Dashboard() {
  const [bankAmount, setBankAmount] = useState(0);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBalanceModalOpen, setIsBalanceModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const [bankResponse, expensesResponse, customersResponse] = await Promise.all([
        bankService.getBalance(),
        expenseService.getAll(),
        customerService.getAll()
      ]);

      setBankAmount(bankResponse.data.amount);
      
      // Calculate total expenses
      const expenses = expensesResponse.data || [];
      const totalExpensesAmount = expenses.reduce((sum, expense) => sum + (parseFloat(expense.amount) || 0), 0);
      setTotalExpenses(totalExpensesAmount);

      // Set total customers
      const customers = customersResponse.data || [];
      setTotalCustomers(customers.length);

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Sample data for charts (replace with real data from your API)
  const bankBalanceData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Bank Balance',
        data: [12000, 19000, 15000, 25000, 22000, 30000],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
        tension: 0.4,
      },
    ],
  };

  const expensesData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Expenses',
        data: [5000, 7000, 6000, 8000, 9000, 10000],
        backgroundColor: 'rgba(16, 185, 129, 0.5)',
        borderColor: 'rgb(16, 185, 129)',
        borderWidth: 1,
      },
    ],
  };

  const customerData = {
    labels: ['New', 'Returning', 'Inactive'],
    datasets: [
      {
        data: [300, 150, 50],
        backgroundColor: [
          'rgba(59, 130, 246, 0.5)',
          'rgba(16, 185, 129, 0.5)',
          'rgba(239, 68, 68, 0.5)',
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(239, 68, 68)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const revenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Revenue',
        data: [8000, 12000, 10000, 15000, 18000, 20000],
        borderColor: 'rgb(139, 92, 246)',
        backgroundColor: 'rgba(139, 92, 246, 0.5)',
        tension: 0.4,
      },
    ],
  };

  const handleUpdateAmount = async (amount) => {
    try {
      await bankService.updateBalance(amount, 'Manual balance update');
      await loadDashboardData();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to update bank balance:', error);
    }
  };

  const MetricCard = ({ title, value, icon, color, onClick }) => (
    <div
      onClick={onClick}
      className="bg-white p-4 rounded-lg shadow cursor-pointer transform transition-all duration-200 hover:scale-105"
    >
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className={`p-2 rounded-full bg-${color}-100`}>
          {icon}
        </div>
      </div>
      {isLoading ? (
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-3/4"></div>
        </div>
      ) : (
        <p className={`text-3xl font-bold text-${color}-600`}>{value}</p>
      )}
    </div>
  );

  const MetricModal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">{title}</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          {children}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex space-x-3">
          <button
            onClick={() => setIsBalanceModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
            View Balance Details
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
            Update Bank Balance
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <MetricCard
          title="Bank Balance"
          value={`KSh ${bankAmount.toLocaleString('en-KE', { minimumFractionDigits: 2 })}`}
          icon={
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
            </svg>
          }
          color="blue"
          onClick={() => setSelectedMetric('bank')}
        />
        <MetricCard
          title="Daily Expenses"
          value={`KSh ${totalExpenses.toLocaleString('en-KE', { minimumFractionDigits: 2 })}`}
          icon={
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
          color="green"
          onClick={() => setSelectedMetric('expenses')}
        />
        <MetricCard
          title="Total Customers"
          value={totalCustomers}
          icon={
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
          color="purple"
          onClick={() => setSelectedMetric('customers')}
        />
        <MetricCard
          title="Total Revenue"
          value={`KSh ${(bankAmount + totalExpenses).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`}
          icon={
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color="indigo"
          onClick={() => setSelectedMetric('revenue')}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Bank Balance Trend</h3>
          <Line data={bankBalanceData} options={{ responsive: true }} />
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Expenses Overview</h3>
          <Bar data={expensesData} options={{ responsive: true }} />
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Customer Distribution</h3>
          <Doughnut data={customerData} options={{ responsive: true }} />
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
          <Line data={revenueData} options={{ responsive: true }} />
        </div>
      </div>

      {/* Bank Modal */}
      <BankModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        currentAmount={bankAmount}
        onUpdateAmount={handleUpdateAmount}
      />

      {/* Bank Balance Modal */}
      <BankBalanceModal
        isOpen={isBalanceModalOpen}
        onClose={() => setIsBalanceModalOpen(false)}
        currentAmount={bankAmount}
      />

      {/* Metric Modals */}
      <MetricModal
        isOpen={selectedMetric === 'bank'}
        onClose={() => setSelectedMetric(null)}
        title="Bank Balance Details"
      >
        <div className="h-96">
          <Line data={bankBalanceData} options={{ responsive: true }} />
        </div>
      </MetricModal>

      <MetricModal
        isOpen={selectedMetric === 'expenses'}
        onClose={() => setSelectedMetric(null)}
        title="Expenses Details"
      >
        <div className="h-96">
          <Bar data={expensesData} options={{ responsive: true }} />
        </div>
      </MetricModal>

      <MetricModal
        isOpen={selectedMetric === 'customers'}
        onClose={() => setSelectedMetric(null)}
        title="Customer Details"
      >
        <div className="h-96">
          <Doughnut data={customerData} options={{ responsive: true }} />
        </div>
      </MetricModal>

      <MetricModal
        isOpen={selectedMetric === 'revenue'}
        onClose={() => setSelectedMetric(null)}
        title="Revenue Details"
      >
        <div className="h-96">
          <Line data={revenueData} options={{ responsive: true }} />
        </div>
      </MetricModal>
    </div>
  );
}