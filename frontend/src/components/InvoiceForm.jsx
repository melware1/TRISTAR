import { useState, useEffect } from 'react';
import { PDFDownloadLink, Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { invoiceService, customerService, saleService } from '../services/api';
import config from '../config';
import tristarLogo from '../assets/tristar-logo.svg';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    backgroundColor: '#FFFFFF',
  },
  header: {
    marginBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    width: 200,
    marginBottom: 10,
  },
  headerRight: {
    textAlign: 'right',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a237e',
    marginBottom: 4,
  },
  invoiceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  table: {
    width: '100%',
    marginBottom: 30,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#1a237e',
    color: '#FFFFFF',
    padding: 10,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    padding: 10,
    backgroundColor: '#ffffff',
  },
  tableCol: {
    flex: 1,
    padding: '0 5px',
  },
  tableColHeader: {
    flex: 1,
    padding: '0 5px',
    color: '#ffffff',
  },
  footer: {
    marginTop: 30,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 15,
  },
  text: {
    fontSize: 10,
    marginBottom: 5,
    color: '#333',
  },
  bold: {
    fontWeight: 'bold',
  },
  infoSection: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
  },
  infoTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1a237e',
    marginBottom: 8,
  },
});

const InvoicePDF = ({ invoice, customer, sale, company, isProforma }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Image src={tristarLogo} style={styles.logo} />
        <View style={styles.headerRight}>
          <Text style={styles.title}>{isProforma ? 'PROFORMA INVOICE' : 'INVOICE'}</Text>
          <Text style={styles.text}>#{invoice.invoice_number}</Text>
          <Text style={styles.text}>{format(new Date(), 'MMMM dd, yyyy')}</Text>
        </View>
      </View>
      
      <View style={styles.invoiceInfo}>
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>From:</Text>
          <Text style={styles.text}>{company.name}</Text>
          <Text style={styles.text}>{company.address}</Text>
          <Text style={styles.text}>{company.phone}</Text>
          <Text style={styles.text}>{company.email}</Text>
        </View>
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>To:</Text>
          <Text style={styles.text}>{customer.name}</Text>
          <Text style={styles.text}>{customer.email}</Text>
          <Text style={styles.text}>{customer.phone}</Text>
          <Text style={styles.text}>{customer.address}</Text>
        </View>
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Details:</Text>
          <Text style={styles.text}>Date: {format(new Date(sale.date), 'MMMM dd, yyyy')}</Text>
          <Text style={styles.text}>Status: {invoice.status.toUpperCase()}</Text>
          <Text style={styles.text}>Due Date: {format(addDays(new Date(sale.date), 30), 'MMMM dd, yyyy')}</Text>
        </View>
      </View>
      
      <View style={styles.table}>
        <View style={styles.tableHeader}>
          <View style={styles.tableColHeader}><Text style={styles.text}>Description</Text></View>
          <View style={styles.tableColHeader}><Text style={styles.text}>Amount</Text></View>
          <View style={styles.tableColHeader}><Text style={styles.text}>Tax</Text></View>
          <View style={styles.tableColHeader}><Text style={styles.text}>Total</Text></View>
        </View>
        
        <View style={styles.tableRow}>
          <View style={styles.tableCol}><Text style={styles.text}>{sale.description || 'Product/Service'}</Text></View>
          <View style={styles.tableCol}><Text style={styles.text}>${invoice.amount.toFixed(2)}</Text></View>
          <View style={styles.tableCol}><Text style={styles.text}>${invoice.tax.toFixed(2)}</Text></View>
          <View style={styles.tableCol}><Text style={styles.text}>${invoice.total_amount.toFixed(2)}</Text></View>
        </View>
      </View>
      
      <View style={styles.footer}>
        <View>
          <Text style={[styles.text, styles.bold]}>Payment Summary</Text>
          <Text style={styles.text}>Subtotal: ${invoice.amount.toFixed(2)}</Text>
          <Text style={styles.text}>Tax: ${invoice.tax.toFixed(2)}</Text>
          <Text style={[styles.text, styles.bold]}>Total Due: ${invoice.total_amount.toFixed(2)}</Text>
        </View>
        {isProforma && (
          <View style={{ marginTop: 20, padding: 15, backgroundColor: '#f8f9fa', borderRadius: 8 }}>
            <Text style={[styles.text, styles.bold]}>Proforma Invoice Notice:</Text>
            <Text style={styles.text}>This is a proforma invoice and is not a demand for payment.</Text>
            <Text style={styles.text}>Valid for 15 days from the date of issue.</Text>
          </View>
        )}
      </View>
    </Page>
  </Document>
);

export default function InvoiceForm({ saleId }) {
  const [invoice, setInvoice] = useState(null);
  const [sale, setSale] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isProforma, setIsProforma] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const invoiceRes = await invoiceService.getBySaleId(saleId);
        setInvoice(invoiceRes.data);
        
        const saleRes = await saleService.getById(saleId);
        setSale(saleRes.data);
        
        if (saleRes.data.customer_id) {
          const customerRes = await customerService.getById(saleRes.data.customer_id);
          setCustomer(customerRes.data);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.error || 'Failed to fetch invoice data');
      } finally {
        setLoading(false);
      }
    };
    
    if (saleId) fetchData();
  }, [saleId]);

  if (loading) return (
    <div className="flex justify-center items-center p-8">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
  
  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
      {error}
    </div>
  );
  
  if (!invoice || !sale) return (
    <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
      No invoice data found
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Preview Controls */}
      <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center">
              <input
                type="checkbox"
                checked={isProforma}
                onChange={(e) => setIsProforma(e.target.checked)}
                className="form-checkbox h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <span className="ml-2 text-gray-700">Proforma Invoice</span>
            </label>
          </div>
          <PDFDownloadLink
            document={
              <InvoicePDF 
                invoice={invoice} 
                sale={sale} 
                customer={customer || { name: 'Walk-in Customer' }}
                company={config.company}
                isProforma={isProforma}
              />
            }
            fileName={`${isProforma ? 'proforma_' : ''}invoice_${invoice.invoice_number}.pdf`}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            {({ loading }) => (
              <>
                {loading ? (
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <svg className="-ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                )}
                {loading ? 'Preparing PDF...' : 'Download PDF'}
              </>
            )}
          </PDFDownloadLink>
        </div>
      </div>

      {/* Invoice Preview */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-4 sm:p-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8">
            <div className="w-full sm:w-auto">
              <img src={tristarLogo} alt="TriStar Auto Care Centre" className="h-16 w-auto" />
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-blue-900">
                {isProforma ? 'PROFORMA INVOICE' : 'INVOICE'}
              </h2>
              <p className="text-gray-600">#{invoice.invoice_number}</p>
              <p className="text-gray-600">{format(new Date(), 'MMMM dd, yyyy')}</p>
            </div>
          </div>

          {/* Bill Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Bill From</h3>
              <div className="space-y-1">
                <p className="text-gray-700">{config.company.name}</p>
                <p className="text-gray-600">{config.company.address}</p>
                <p className="text-gray-600">{config.company.phone}</p>
                <p className="text-gray-600">{config.company.email}</p>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Bill To</h3>
              <div className="space-y-1">
                <p className="text-gray-700">{customer?.name || 'Walk-in Customer'}</p>
                <p className="text-gray-600">{customer?.email || 'N/A'}</p>
                <p className="text-gray-600">{customer?.phone || 'N/A'}</p>
                <p className="text-gray-600">{customer?.address || 'N/A'}</p>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Details</h3>
              <div className="space-y-1">
                <p className="text-gray-600">
                  Date: {format(new Date(sale.date), 'MMMM dd, yyyy')}
                </p>
                <p className="text-gray-600">
                  Status: {invoice.status.toUpperCase()}
                </p>
                <p className="text-gray-600">
                  Due Date: {format(addDays(new Date(sale.date), 30), 'MMMM dd, yyyy')}
                </p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto mb-8">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-blue-900 text-white">
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Tax</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {sale.description || 'Product/Service'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${invoice.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${invoice.tax.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${invoice.total_amount.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="flex flex-col items-end">
            <div className="w-full sm:w-72 space-y-3">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal:</span>
                <span>${invoice.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Tax:</span>
                <span>${invoice.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900">
                <span>Total Due:</span>
                <span>${invoice.total_amount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Proforma Notice */}
          {isProforma && (
            <div className="mt-8 bg-blue-50 text-blue-900 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Proforma Invoice Notice:</h4>
              <p className="text-sm">This is a proforma invoice and is not a demand for payment.</p>
              <p className="text-sm">Valid for 15 days from the date of issue.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}