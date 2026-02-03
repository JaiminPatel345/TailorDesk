import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';

const resources = {
  en: {
    translation: {
      // Navigation
      home: 'Home',
      customers: 'Customers',
      entities: 'Templates',
      analytics: 'Analytics',

      // Home Screen
      allOrders: 'All Orders',
      searchOrders: 'Search orders...',
      filters: 'Filters',
      newOrder: 'New Order',
      noOrders: 'No orders found',
      createFirstOrder: 'Create your first order',

      // Order Status
      status: 'Status',
      new: 'New',
      inProgress: 'In Progress',
      completed: 'Completed',
      delivered: 'Delivered',

      // Order Details
      orderDetails: 'Order Details',
      customer: 'Customer',
      mobile: 'Mobile',
      expectedDate: 'Expected Date',
      totalAmount: 'Total Amount',
      paidAmount: 'Paid Amount',
      pendingAmount: 'Pending',
      items: 'Items',
      measurements: 'Measurements',

      // Create Order
      createOrder: 'Create Order',
      selectCustomer: 'Select Customer',
      searchCustomer: 'Search customer by name or mobile...',
      createNewCustomer: 'Create New Customer',
      customerName: 'Customer Name',
      mobileNumber: 'Mobile Number',
      address: 'Address (Optional)',
      save: 'Save',
      cancel: 'Cancel',
      addItems: 'Add Items',
      selectEntity: 'Select Template',
      price: 'Price',
      editPrice: 'Edit Price',
      updatePrice: 'Update Price',
      enterMeasurements: 'Enter Measurements',
      usePreviousMeasurements: 'Use Previous Measurements',

      // Customer Management
      customerManagement: 'Customer Management',
      addCustomer: 'Add Customer',
      editCustomer: 'Edit Customer',
      deleteCustomer: 'Delete Customer',
      confirmDelete: 'Are you sure you want to delete this customer?',
      customerOrders: 'Orders',
      customerBalance: 'Balance',

      // Entity Management
      entityManagement: 'Template Management',
      addEntity: 'Add Template',
      editEntity: 'Edit Template',
      deleteEntity: 'Delete Template',
      entityName: 'Template Name',
      defaultPrice: 'Default Price (Optional)',
      fields: 'Fields',
      addField: 'Add Field',
      fieldName: 'Field Name',
      fieldType: 'Field Type',
      text: 'Text',
      number: 'Number',
      dropdown: 'Dropdown',
      dropdownOptions: 'Options (comma separated)',

      // Khatabook
      khatabook: 'Khatabook',
      paymentHistory: 'Payment History',
      addPayment: 'Add Payment',
      amount: 'Amount',
      note: 'Note (Optional)',
      clearBalance: 'Clear Balance',
      totalDue: 'Total Due',
      totalPaid: 'Total Paid',

      // Analytics
      selectPeriod: 'Select Period',
      today: 'Today',
      yesterday: 'Yesterday',
      thisMonth: 'This Month',
      lastMonth: 'Last Month',
      thisYear: 'This Year',
      lastYear: 'Last Year',
      customRange: 'Custom Range',
      totalIncome: 'Total Income',

      // Common
      date: 'Date',
      search: 'Search',
      filter: 'Filter',
      all: 'All',
      yes: 'Yes',
      no: 'No',
      close: 'Close',
      delete: 'Delete',
      edit: 'Edit',
      update: 'Update',
      create: 'Create',
      optional: 'Optional',
      required: 'Required',

      // Messages
      savedSuccessfully: 'Saved successfully',
      deletedSuccessfully: 'Deleted successfully',
      updatedSuccessfully: 'Updated successfully',
      errorOccurred: 'An error occurred',
      fillRequired: 'Please fill all required fields',

      // Filter Options
      filterByStatus: 'Filter by Status',
      filterByDate: 'Filter by Date',
      allStatuses: 'All Statuses',
      overdue: 'Overdue',
      dueToday: 'Due Today',
      dueTomorrow: 'Due Tomorrow',
      thisWeek: 'This Week',

      // Actions
      markInProgress: 'Mark In Progress',
      markCompleted: 'Mark Completed',
      markDelivered: 'Mark Delivered',
      recordPayment: 'Record Payment',
      viewDetails: 'View Details',

      // Validation
      invalidMobile: 'Invalid mobile number',
      mobileExists: 'Mobile number already exists',
      enterValidAmount: 'Enter valid amount',
      selectAtLeastOne: 'Select at least one item',
    },
  },
  gu: {
    translation: {
      // Navigation
      home: 'મુખ્ય',
      customers: 'ગ્રાહકો',
      entities: 'ટેમ્પલેટ',
      analytics: 'વિશ્લેષણ',

      // Home Screen
      allOrders: 'બધા ઓર્ડર',
      searchOrders: 'ઓર્ડર શોધો...',
      filters: 'ફિલ્ટર',
      newOrder: 'નવો ઓર્ડર',
      noOrders: 'કોઈ ઓર્ડર નથી',
      createFirstOrder: 'તમારો પ્રથમ ઓર્ડર બનાવો',

      // Order Status
      status: 'સ્થિતિ',
      new: 'નવું',
      inProgress: 'ચાલુ છે',
      completed: 'પૂર્ણ',
      delivered: 'ડિલિવર',

      // Order Details
      orderDetails: 'ઓર્ડર વિગતો',
      customer: 'ગ્રાહક',
      mobile: 'મોબાઇલ',
      expectedDate: 'અપેક્ષિત તારીખ',
      totalAmount: 'કુલ રકમ',
      paidAmount: 'ચૂકવેલ રકમ',
      pendingAmount: 'બાકી',
      items: 'વસ્તુઓ',
      measurements: 'માપ',

      // Create Order
      createOrder: 'ઓર્ડર બનાવો',
      selectCustomer: 'ગ્રાહક પસંદ કરો',
      searchCustomer: 'નામ અથવા મોબાઇલથી શોધો...',
      createNewCustomer: 'નવો ગ્રાહક બનાવો',
      customerName: 'ગ્રાહકનું નામ',
      mobileNumber: 'મોબાઇલ નંબર',
      address: 'સરનામું (વૈકલ્પિક)',
      save: 'સાચવો',
      cancel: 'રદ કરો',
      addItems: 'વસ્તુઓ ઉમેરો',
      selectEntity: 'ટેમ્પલેટ પસંદ કરો',
      price: 'કિંમત',
      editPrice: 'કિંમત સુધારો',
      updatePrice: 'કિંમત અપડેટ કરો',
      enterMeasurements: 'માપ દાખલ કરો',
      usePreviousMeasurements: 'અગાઉના માપ વાપરો',

      // Customer Management
      customerManagement: 'ગ્રાહક વ્યવસ્થાપન',
      addCustomer: 'ગ્રાહક ઉમેરો',
      editCustomer: 'ગ્રાહક સુધારો',
      deleteCustomer: 'ગ્રાહક કાઢી નાખો',
      confirmDelete: 'શું તમે ખરેખર આ ગ્રાહકને કાઢી નાખવા માંગો છો?',
      customerOrders: 'ઓર્ડર',
      customerBalance: 'બેલેન્સ',

      // Entity Management
      entityManagement: 'ટેમ્પલેટ વ્યવસ્થાપન',
      addEntity: 'ટેમ્પલેટ ઉમેરો',
      editEntity: 'ટેમ્પલેટ સુધારો',
      deleteEntity: 'ટેમ્પલેટ કાઢી નાખો',
      entityName: 'ટેમ્પલેટનું નામ',
      defaultPrice: 'ડિફોલ્ટ કિંમત (વૈકલ્પિક)',
      fields: 'ફીલ્ડ',
      addField: 'ફીલ્ડ ઉમેરો',
      fieldName: 'ફીલ્ડનું નામ',
      fieldType: 'ફીલ્ડનો પ્રકાર',
      text: 'ટેક્સ્ટ',
      number: 'નંબર',
      dropdown: 'ડ્રોપડાઉન',
      dropdownOptions: 'વિકલ્પો (અલ્પવિરામથી અલગ)',

      // Khatabook
      khatabook: 'ખાતાબુક',
      paymentHistory: 'પેમેન્ટ ઇતિહાસ',
      addPayment: 'પેમેન્ટ ઉમેરો',
      amount: 'રકમ',
      note: 'નોંધ (વૈકલ્પિક)',
      clearBalance: 'બેલેન્સ સાફ કરો',
      totalDue: 'કુલ બાકી',
      totalPaid: 'કુલ ચૂકવેલ',

      // Analytics
      selectPeriod: 'સમયગાળો પસંદ કરો',
      today: 'આજે',
      yesterday: 'ગઈકાલે',
      thisMonth: 'આ મહિને',
      lastMonth: 'છેલ્લા મહિને',
      thisYear: 'આ વર્ષે',
      lastYear: 'છેલ્લા વર્ષે',
      customRange: 'કસ્ટમ રેન્જ',
      totalIncome: 'કુલ આવક',

      // Common
      date: 'તારીખ',
      search: 'શોધો',
      filter: 'ફિલ્ટર',
      all: 'બધા',
      yes: 'હા',
      no: 'ના',
      close: 'બંધ કરો',
      delete: 'કાઢી નાખો',
      edit: 'સુધારો',
      update: 'અપડેટ કરો',
      create: 'બનાવો',
      optional: 'વૈકલ્પિક',
      required: 'જરૂરી',

      // Messages
      savedSuccessfully: 'સફળતાપૂર્વક સાચવ્યું',
      deletedSuccessfully: 'સફળતાપૂર્વક કાઢી નાખ્યું',
      updatedSuccessfully: 'સફળતાપૂર્વક અપડેટ કર્યું',
      errorOccurred: 'ભૂલ આવી',
      fillRequired: 'કૃપા કરીને જરૂરી ફીલ્ડ ભરો',

      // Filter Options
      filterByStatus: 'સ્થિતિ અનુસાર ફિલ્ટર કરો',
      filterByDate: 'તારીખ અનુસાર ફિલ્ટર કરો',
      allStatuses: 'બધી સ્થિતિ',
      overdue: 'મુદત પૂરી',
      dueToday: 'આજે પૂર્ણ',
      dueTomorrow: 'આવતીકાલે પૂર્ણ',
      thisWeek: 'આ અઠવાડિયે',

      // Actions
      markInProgress: 'ચાલુ છે એમ માર્ક કરો',
      markCompleted: 'પૂર્ણ એમ માર્ક કરો',
      markDelivered: 'ડિલિવર એમ માર્ક કરો',
      recordPayment: 'પેમેન્ટ નોંધો',
      viewDetails: 'વિગતો જુઓ',

      // Validation
      invalidMobile: 'અમાન્ય મોબાઇલ નંબર',
      mobileExists: 'મોબાઇલ નંબર પહેલેથી અસ્તિત્વમાં છે',
      enterValidAmount: 'માન્ય રકમ દાખલ કરો',
      selectAtLeastOne: 'ઓછામાં ઓછી એક વસ્તુ પસંદ કરો',
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;