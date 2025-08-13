const config = {
  apiUrl: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  defaultDateFormat: 'YYYY-MM-DD',
  defaultCurrency: 'USD',
  company: {
    name: 'TriStar Auto Care Centre',
    address: '123 Auto Service Road, City, State, ZIP',
    phone: '+1 (555) 123-4567',
    email: 'info@tristarauto.com',
    website: 'www.tristarauto.com'
  }
};

export default config; 