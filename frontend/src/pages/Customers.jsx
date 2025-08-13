import React, { useState, useEffect } from 'react';
import CustomerModal from '../components/CustomerModal';
import { customerService } from '../services/api';
import { toast } from 'react-toastify';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load customers from API on component mount
  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await customerService.getAll();
      if (Array.isArray(response.data)) {
        setCustomers(response.data);
      } else {
        console.warn('Expected customers data to be an array but got:', response.data);
        setCustomers([]);
      }
      setError(null);
    } catch (err) {
      console.error('Failed to load customers:', err);
      setError('Failed to load customers. Please try again later.');
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCustomer = async (customerData) => {
    try {
      if (editingCustomer) {
        const response = await customerService.update(editingCustomer.id, customerData);
        setCustomers(customers.map(customer => 
          customer.id === editingCustomer.id ? response.data : customer
        ));
        toast.success('Customer updated successfully');
      } else {
        const response = await customerService.create(customerData);
        setCustomers([...customers, response.data]);
        toast.success('Customer added successfully');
      }
      setEditingCustomer(null);
      setIsModalOpen(false);
    } catch (err) {
      console.error('Failed to save customer:', err);
      const errorMessage = err.response?.data?.error || 'Failed to save customer';
      toast.error(errorMessage);
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer?')) return;
    
    try {
      await customerService.delete(id);
      setCustomers(customers.filter(customer => customer.id !== id));
      toast.success('Customer deleted successfully');
    } catch (err) {
      console.error('Failed to delete customer:', err);
      const errorMessage = err.response?.data?.error || 'Failed to delete customer';
      toast.error(errorMessage);
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = searchTerm === '' || (
      (customer.customerName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (customer.carMake?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (customer.serviceRequired?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Customers</h1>
        <button
          onClick={() => {
            setEditingCustomer(null);
            setIsModalOpen(true);
          }}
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
          Add Customer
        </button>
      </div>

      <div className="mb-6 flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search customers..."
            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        <div className="sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredCustomers.map(customer => (
          <div
            key={customer.id}
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200"
          >
            <div className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {customer.customerName}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      !customer.status ? 'bg-gray-100 text-gray-800' :
                      customer.status === 'completed' ? 'bg-green-100 text-green-800' :
                      customer.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {customer.status ? customer.status.charAt(0).toUpperCase() + customer.status.slice(1) : 'Pending'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Phone: {customer.phoneNumber}
                  </p>
                  <p className="text-sm text-gray-600">
                    Car: {customer.carMake} {customer.carModel} ({customer.carYear})
                  </p>
                  <p className="text-sm text-gray-600">
                    Reg: {customer.registrationNumber}
                  </p>
                  <p className="text-sm text-gray-600">
                    Date: {new Date(customer.dateBooked).toLocaleDateString()}
                  </p>
                  <div className="mt-4 space-y-2">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">Service Required</h4>
                      <p className="text-sm text-gray-600">{customer.serviceRequired}</p>
                    </div>
                    {customer.partsNeeded && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">Parts Needed</h4>
                        <p className="text-sm text-gray-600">{customer.partsNeeded}</p>
                      </div>
                    )}
                    {customer.additionalNotes && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">Additional Notes</h4>
                        <p className="text-sm text-gray-600">{customer.additionalNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
                <div className="ml-4 flex space-x-2">
                  <button
                    onClick={() => {
                      setEditingCustomer(customer);
                      setIsModalOpen(true);
                    }}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDeleteCustomer(customer.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

      {filteredCustomers.length === 0 && (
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
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No customers found</h3>
          <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter !== 'all'
                ? 'Try adjusting your search or filter'
                : 'Get started by adding a new customer'}
          </p>
        </div>
      )}
      </div>

      <CustomerModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCustomer(null);
        }}
        customer={editingCustomer}
        onSave={handleSaveCustomer}
      />
    </div>
  );
} 