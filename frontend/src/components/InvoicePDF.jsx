import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import logo from '../assets/tristar-logo.png';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  logo: {
    width: 120,
    height: 50,
    objectFit: 'contain',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  section: {
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    borderBottomStyle: 'solid',
    paddingVertical: 5,
  },
  column: {
    flex: 1,
    paddingHorizontal: 5,
  },
  columnHeader: {
    backgroundColor: '#f3f4f6',
    fontWeight: 'bold',
  },
  text: {
    fontSize: 10,
  },
  bold: {
    fontWeight: 'bold',
  },
  totals: {
    marginTop: 20,
    alignItems: 'flex-end',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 5,
  },
  totalLabel: {
    width: 100,
    textAlign: 'right',
    paddingRight: 10,
  },
  totalValue: {
    width: 100,
    textAlign: 'right',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
  },
});

export default function InvoicePDF({ data, isProforma }) {
  const calculateSubtotal = () => {
    return data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * (data.tax / 100);
  };

  const calculateDiscount = () => {
    return calculateSubtotal() * (data.discount / 100);
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() - calculateDiscount();
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Image src={logo} style={styles.logo} />
          <View>
            <Text style={styles.title}>{isProforma ? 'PROFORMA INVOICE' : 'INVOICE'}</Text>
            <Text>Invoice #: {data.invoiceNumber}</Text>
            <Text>Date: {new Date(data.date).toLocaleDateString()}</Text>
            <Text>Due Date: {new Date(data.dueDate).toLocaleDateString()}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.bold}>Bill To:</Text>
          <Text>{data.customerName}</Text>
          <Text>{data.customerAddress}</Text>
          <Text>Phone: {data.customerPhone}</Text>
        </View>

        <View style={styles.section}>
          <View style={[styles.row, styles.columnHeader]}>
            <View style={[styles.column, { flex: 3 }]}>
              <Text>Description</Text>
            </View>
            <View style={styles.column}>
              <Text>Quantity</Text>
            </View>
            <View style={styles.column}>
              <Text>Unit Price</Text>
            </View>
            <View style={styles.column}>
              <Text>Amount</Text>
            </View>
          </View>

          {data.items.map((item, index) => (
            <View key={index} style={styles.row}>
              <View style={[styles.column, { flex: 3 }]}>
                <Text>{item.description}</Text>
              </View>
              <View style={styles.column}>
                <Text>{item.quantity}</Text>
              </View>
              <View style={styles.column}>
                <Text>${item.unitPrice.toFixed(2)}</Text>
              </View>
              <View style={styles.column}>
                <Text>${(item.quantity * item.unitPrice).toFixed(2)}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalValue}>${calculateSubtotal().toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tax ({data.tax}%):</Text>
            <Text style={styles.totalValue}>${calculateTax().toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Discount ({data.discount}%):</Text>
            <Text style={styles.totalValue}>${calculateDiscount().toFixed(2)}</Text>
          </View>
          <View style={[styles.totalRow, styles.bold]}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>${calculateTotal().toFixed(2)}</Text>
          </View>
        </View>

        {data.notes && (
          <View style={[styles.section, { marginTop: 20 }]}>
            <Text style={styles.bold}>Notes:</Text>
            <Text>{data.notes}</Text>
          </View>
        )}

        {data.terms && (
          <View style={styles.footer}>
            <Text style={styles.bold}>Terms and Conditions:</Text>
            <Text>{data.terms}</Text>
          </View>
        )}
      </Page>
    </Document>
  );
} 