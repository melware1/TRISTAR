import React, { useState, useEffect } from 'react';
import { invoiceService } from '../services/api';
import { toast } from 'react-toastify';
import InvoiceGenerator from '../components/InvoiceGenerator';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('list'); // 'list', 'new', 'proforma'

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const response = await invoiceService.getAll();
      setInvoices(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load invoices. Please try again later.');
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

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
    <div className="p-4">
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('list')}
              className={`${
                activeTab === 'list'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Invoices
            </button>
            <button
              onClick={() => setActiveTab('new')}
              className={`${
                activeTab === 'new'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              New Invoice
            </button>
        <button
              onClick={() => setActiveTab('proforma')}
              className={`${
                activeTab === 'proforma'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              Proforma Invoice
        </button>
          </nav>
        </div>
      </div>

      {activeTab === 'list' ? (
      <div className="grid gap-4">
        {invoices.map(invoice => (
          <div
            key={invoice.id}
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200"
          >
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div>
                    <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                        Invoice #{invoice.invoiceNumber}
                    </h3>
                      {invoice.type === 'proforma' && (
                        <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                          Proforma
                    </span>
                      )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                      Customer: {invoice.customerName}
                    </p>
                    <p className="text-sm text-gray-600">
                    Date: {new Date(invoice.date).toLocaleDateString()}
                  </p>
                    <p className="text-sm text-gray-600">
                      Due Date: {new Date(invoice.dueDate).toLocaleDateString()}
                    </p>
                    <p className="mt-2 text-lg font-bold text-gray-900">
                      Total: ${invoice.total.toFixed(2)}
                    </p>
                  </div>
                  <button
                    onClick={() => window.open(`/api/invoices/${invoice.id}/pdf`, '_blank')}
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    View PDF
                  </button>
              </div>
            </div>
          </div>
        ))}

        {invoices.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No invoices</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by creating a new invoice.
            </p>
          </div>
        )}
      </div>
      ) : (
        <InvoiceGenerator isProforma={activeTab === 'proforma'} />
      )}
    </div>
  );
} 