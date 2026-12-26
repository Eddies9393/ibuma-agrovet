```react
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Bot,
  Truck,
  Plus,
  Search,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Calendar,
  Download,
  Edit3,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  Send,
  FileText,
  Printer,
  Menu,
  X,
  Layers,
  Copy,
  Check,
  CreditCard,
  Smartphone,
  Banknote,
  Sparkles,
  BarChart3,
  Receipt,
  Wallet,
  Building2,
  Mail,
  MessageSquare,
  Bell,
  Users,
  ShieldCheck,
  KeyRound,
  LogOut,
  Lock,
  UserPlus,
  Activity
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

// --- UTILITY FUNCTIONS ---
const formatTZS = (amount, decimals = 2) => {
  if (isNaN(amount) || amount === null || amount === undefined) return decimals === 2 ? 'TZS 0.00' : 'TZS 0';
 return 'TZS '+Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }); 
};

const formatNum = (amount) => {
  if (isNaN(amount) || amount === null || amount === undefined) return '0.00';
  return Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const getDaysUntilExpiry = (expiryDateStr) => {
  if (!expiryDateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDateStr);
  exp.setHours(0, 0, 0, 0);
  const diffTime = exp.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const getTodayISO = () => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

const getOffsetDateISO = (daysOffset) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
};

const exportToCSV = (filename, rows) => {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h] === null || row[h] === undefined ? '' : String(row[h]);
          return JSON.stringify(val);
        })
        .join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- INITIAL REALISTIC TANZANIAN AGROVET SEED DATA ---
const CATEGORIES = [
  'Seeds',
  'Fertilizers',
  'Pesticides',
  'Vet Medicines',
  'Animal Feeds',
  'Tools'
];

const INITIAL_PRODUCTS = [
  {
    id: 'PRD-101',
    sku: 'SD-DKC-8031',
    name: 'DKC 8031 Hybrid Maize Seed',
    category: 'Seeds',
    packUnit: '2kg Pack',
    sellingUnit: '2kg Pack',
    stock: 48,
    minReorder: 15,
    buyingPrice: 12500,
    sellingPrice: 15500,
    expiryDate: getOffsetDateISO(240),
    supplier: 'Bayer East Africa Ltd'
  },
  {
    id: 'PRD-102',
    sku: 'FR-YARA-DAP',
    name: 'YaraMila Cereal / DAP Fertilizer',
    category: 'Fertilizers',
    packUnit: '50kg Bag',
    sellingUnit: '50kg Bag',
    stock: 8,
    minReorder: 12,
    buyingPrice: 78000,
    sellingPrice: 92000,
    expiryDate: getOffsetDateISO(365),
    supplier: 'Yara Tanzania Ltd'
  },
  {
    id: 'PRD-103',
    sku: 'FR-UREA-50',
    name: 'UREA 46% Nitrogen Fertilizer',
    category: 'Fertilizers',
    packUnit: '50kg Bag',
    sellingUnit: '50kg Bag',
    stock: 30,
    minReorder: 10,
    buyingPrice: 68000,
    sellingPrice: 80000,
    expiryDate: getOffsetDateISO(400),
    supplier: 'Yara Tanzania Ltd'
  },
  {
    id: 'PRD-104',
    sku: 'PS-RND-1L',
    name: 'Roundup Herbicide (Glyphosate)',
    category: 'Pesticides',
    packUnit: '1L Bottle',
    sellingUnit: '1L Bottle',
    stock: 22,
    minReorder: 10,
    buyingPrice: 14000,
    sellingPrice: 18500,
    expiryDate: getOffsetDateISO(45),
    supplier: 'Balton Tanzania Ltd'
  },
  {
    id: 'PRD-105',
    sku: 'VM-OTC-100',
    name: 'Oxytetracycline 20% LA Injection',
    category: 'Vet Medicines',
    packUnit: '100ml Vial',
    sellingUnit: '100ml Vial',
    stock: 6,
    minReorder: 10,
    buyingPrice: 9500,
    sellingPrice: 13000,
    expiryDate: getOffsetDateISO(30),
    supplier: 'Twiga Chemical Industries'
  },
  {
    id: 'PRD-106',
    sku: 'VM-NDV-500',
    name: 'Newcastle Vaccine (Lasota)',
    category: 'Vet Medicines',
    packUnit: '500 Doses',
    sellingUnit: 'Vial',
    stock: 4,
    minReorder: 8,
    buyingPrice: 4500,
    sellingPrice: 7000,
    expiryDate: getOffsetDateISO(-10),
    supplier: 'Twiga Chemical Industries'
  },
  {
    id: 'PRD-107',
    sku: 'AF-BRS-50',
    name: 'Broiler Starter Crumbs',
    category: 'Animal Feeds',
    packUnit: '50kg Bag',
    sellingUnit: '50kg Bag',
    stock: 19,
    minReorder: 8,
    buyingPrice: 72000,
    sellingPrice: 82000,
    expiryDate: getOffsetDateISO(120),
    supplier: 'Silverlands Tanzania'
  },
  {
    id: 'PRD-108',
    sku: 'TL-KNP-16L',
    name: 'Knapsack Sprayer 16L (Heavy Duty)',
    category: 'Tools',
    packUnit: 'Piece',
    sellingUnit: 'Piece',
    stock: 0,
    minReorder: 5,
    buyingPrice: 48000,
    sellingPrice: 65000,
    expiryDate: '',
    supplier: 'Balton Tanzania Ltd'
  }
];

const INITIAL_SUPPLIERS = [
  {
    id: 'SUP-01',
    name: 'Yara Tanzania Ltd',
    categories: 'Fertilizers, Foliar Feeds',
    contactPerson: 'Juma Mwakalinga',
    phone: '+255 754 200 101',
    location: 'Dar es Salaam'
  },
  {
    id: 'SUP-02',
    name: 'Bayer East Africa Ltd',
    categories: 'Seeds, Crop Protection',
    contactPerson: 'Neema Massawe',
    phone: '+255 767 330 220',
    location: 'Arusha'
  },
  {
    id: 'SUP-03',
    name: 'Twiga Chemical Industries',
    categories: 'Vet Medicines, Vaccines, Acaricides',
    contactPerson: 'Dr. Hassan Bakari',
    phone: '+255 713 445 889',
    location: 'Morogoro / DSM'
  },
  {
    id: 'SUP-04',
    name: 'Balton Tanzania Ltd',
    categories: 'Pesticides, Sprayers, Irrigation',
    contactPerson: 'Grace Mollel',
    phone: '+255 784 990 123',
    location: 'Arusha'
  },
  {
    id: 'SUP-05',
    name: 'Silverlands Tanzania',
    categories: 'Animal Feeds, Chicks',
    contactPerson: 'Emmanuel Kileo',
    phone: '+255 755 612 340',
    location: 'Iringa / Morogoro'
  }
];

const INITIAL_SALES = [
  {
    id: 'SAL-1001',
    date: getTodayISO(),
    timestamp: '09:15 AM',
    customer: 'Mzee Baraka',
    paymentMethod: 'Cash',
    items: [{ productId: 'PRD-102', name: 'YaraMila Cereal / DAP Fertilizer', qty: 3, unitPrice: 92000, buyingPrice: 78000 }],
    subtotal: 276000,
    discount: 0,
    total: 276000,
    profit: 42000
  },
  {
    id: 'SAL-1002',
    date: getTodayISO(),
    timestamp: '11:40 AM',
    customer: 'Kijiji Cha Nguvu Coop',
    paymentMethod: 'Mobile Money',
    items: [
      { productId: 'PRD-101', name: 'DKC 8031 Hybrid Maize Seed', qty: 10, unitPrice: 15500, buyingPrice: 12500 },
      { productId: 'PRD-104', name: 'Roundup Herbicide (Glyphosate)', qty: 4, unitPrice: 18500, buyingPrice: 14000 }
    ],
    subtotal: 229000,
    discount: 4000,
    total: 225000,
    profit: 44000
  },
  {
    id: 'SAL-1003',
    date: getOffsetDateISO(-1),
    timestamp: '03:20 PM',
    customer: 'Mama Salma',
    paymentMethod: 'Cash',
    items: [{ productId: 'PRD-107', name: 'Broiler Starter Crumbs', qty: 4, unitPrice: 82000, buyingPrice: 72000 }],
    subtotal: 328000,
    discount: 0,
    total: 328000,
    profit: 40000
  },
  {
    id: 'SAL-1004',
    date: getOffsetDateISO(-2),
    timestamp: '10:05 AM',
    customer: 'Walk-in Farmer',
    paymentMethod: 'Cash',
    items: [{ productId: 'PRD-103', name: 'UREA 46% Nitrogen Fertilizer', qty: 5, unitPrice: 80000, buyingPrice: 68000 }],
    subtotal: 400000,
    discount: 0,
    total: 400000,
    profit: 60000
  },
  {
    id: 'SAL-1005',
    date: getOffsetDateISO(-3),
    timestamp: '02:15 PM',
    customer: 'Mkulima Agro Group',
    paymentMethod: 'Bank',
    items: [{ productId: 'PRD-105', name: 'Oxytetracycline 20% LA Injection', qty: 4, unitPrice: 13000, buyingPrice: 9500 }],
    subtotal: 52000,
    discount: 0,
    total: 52000,
    profit: 14000
  }
];

const INITIAL_POS = [
  {
    id: 'PO-2026-01',
    supplier: 'Yara Tanzania Ltd',
    date: getOffsetDateISO(-2),
    status: 'Sent',
    items: [{ productId: 'PRD-102', name: 'YaraMila Cereal / DAP Fertilizer', qty: 20, unitCost: 78000 }],
    totalCost: 1560000
  }
];

const HISTORICAL_24_DEC_2026_REPORT = {
  id: 'RPT-2026-12-24',
  type: 'Daily Shop Report',
  dateLabel: '24 Dec 2026',
  dateISO: '2026-12-24',
  businessName: 'IBUMA AGRICULTURAL SOLUTIONS',
  totalSales: 2588000.00,
  netProfit: 481402.00,
  cashInHand: 2588000.00,
  totalExpenses: 0.00,
  stocks: {
    openingStock: 196220276.00,
    cashPurchases: 0.00,
    creditPurchases: 0.00,
    totalPurchases: 0.00,
    costOfGoodsSold: 2106598.00,
    closingStock: 192628188.00
  },
  salesBreakdown: {
    cash: 2631000.00,
    mobile: 0.00,
    bank: 0.00,
    mixed: 0.00,
    credit: 0.00,
    discounts: 43000.00,
    totalSales: 2588000.00
  },
  overview: {
    debtCollection: 0,
    totalCashInHand: 2588000.00,
    totalExpenses: 0.00,
    grossProfit: 481402.00,
    netProfit: 481402.00
  },
  shopStock: {
    disposedToday: 0,
    runningOut: 0,
    aboutToExpire: 0,
    finished: 22,
    expired: 0
  },
  advice: 'To increase sales and reduce expenses is the fastest way to grow your business'
};

const INITIAL_USERS = [
  {
    id: 'USR-01',
    name: 'Ibuma Director (Admin)',
    email: 'admin@ibuma.co.tz',
    password: 'admin123',
    role: 'Admin',
    status: 'Active',
    lastLogin: '2026-12-26 01:00 AM'
  },
  {
    id: 'USR-02',
    name: 'Juma Store Manager',
    email: 'manager@ibuma.co.tz',
    password: 'manager123',
    role: 'Manager',
    status: 'Active',
    lastLogin: '2026-12-25 06:45 PM'
  },
  {
    id: 'USR-03',
    name: 'Amina POS Cashier',
    email: 'cashier@ibuma.co.tz',
    password: 'cashier123',
    role: 'Cashier',
    status: 'Active',
    lastLogin: '2026-12-25 05:20 PM'
  }
];

const INITIAL_AUDIT_LOGS = [
  { id: 'AUD-101', time: '2026-12-26 01:00 AM', user: 'admin@ibuma.co.tz', action: 'System initialized for IBUMA AGRICULTURAL SOLUTIONS' },
  { id: 'AUD-102', time: '2026-12-25 06:45 PM', user: 'manager@ibuma.co.tz', action: 'Reviewed Daily Shop Report (24 Dec 2026)' },
  { id: 'AUD-103', time: '2026-12-25 05:20 PM', user: 'cashier@ibuma.co.tz', action: 'Completed POS shift handover' }
];

// --- MAIN COMPONENT ---
export default function App() {
  // Authentication & Admin Control State
  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('ibuma_users_v1');
      return saved ? JSON.parse(saved) : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  });
  const [auditLogs, setAuditLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('ibuma_audit_logs_v1');
      return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
    } catch {
      return INITIAL_AUDIT_LOGS;
    }
  });
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ibuma_current_user_v1');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [signupSuccess, setSignupSuccess] = useState('');
  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', password: '', role: 'Cashier' });

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Persisted Data State
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('agrovet_products_v1');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [sales, setSales] = useState(() => {
    try {
      const saved = localStorage.getItem('agrovet_sales_v1');
      return saved ? JSON.parse(saved) : INITIAL_SALES;
    } catch {
      return INITIAL_SALES;
    }
  });

  const [suppliers, setSuppliers] = useState(() => {
    try {
      const saved = localStorage.getItem('agrovet_suppliers_v1');
      return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
    } catch {
      return INITIAL_SUPPLIERS;
    }
  });

  const [purchaseOrders, setPurchaseOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('agrovet_pos_v1');
      return saved ? JSON.parse(saved) : INITIAL_POS;
    } catch {
      return INITIAL_POS;
    }
  });

  // Expenses, Purchases & Debt Collections state
  const [expenses, setExpenses] = useState(() => {
    try {
      const saved = localStorage.getItem('ibuma_expenses_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [purchasesLog, setPurchasesLog] = useState(() => {
    try {
      const saved = localStorage.getItem('ibuma_purchases_log_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [debtCollections, setDebtCollections] = useState(() => {
    try {
      const saved = localStorage.getItem('ibuma_debt_collections_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Reports Center State
  const [reportMode, setReportMode] = useState('daily'); // 'daily' | 'monthly'
  const [selectedDailySource, setSelectedDailySource] = useState('2026-12-24'); // '2026-12-24' | 'live'
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [sendReportModalOpen, setSendReportModalOpen] = useState(false);
  const [reportChannel, setReportChannel] = useState('email'); // 'email' | 'whatsapp'
  const [reportRecipient, setReportRecipient] = useState('director@ibuma-agri.co.tz');
  const [dailyScheduleTime, setDailyScheduleTime] = useState('20:00');
  const [monthlyScheduleEnabled, setMonthlyScheduleEnabled] = useState(true);

  // Expenses & Purchases Form State
  const [expenseForm, setExpenseForm] = useState({ description: '', category: 'Transport & Fuel', amount: '', date: getTodayISO() });
  const [purchaseForm, setPurchaseForm] = useState({ description: '', supplier: 'Yara Tanzania Ltd', type: 'Cash', amount: '', date: getTodayISO() });
  const [debtForm, setDebtForm] = useState({ customer: '', amount: '', date: getTodayISO() });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('agrovet_products_v1', JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem('agrovet_sales_v1', JSON.stringify(sales));
  }, [sales]);
  useEffect(() => {
    localStorage.setItem('agrovet_suppliers_v1', JSON.stringify(suppliers));
  }, [suppliers]);
  useEffect(() => {
    localStorage.setItem('agrovet_pos_v1', JSON.stringify(purchaseOrders));
  }, [purchaseOrders]);
  useEffect(() => {
    localStorage.setItem('ibuma_expenses_v1', JSON.stringify(expenses));
  }, [expenses]);
  useEffect(() => {
    localStorage.setItem('ibuma_purchases_log_v1', JSON.stringify(purchasesLog));
  }, [purchasesLog]);
  useEffect(() => {
    localStorage.setItem('ibuma_debt_collections_v1', JSON.stringify(debtCollections));
  }, [debtCollections]);
  useEffect(() => {
    localStorage.setItem('ibuma_users_v1', JSON.stringify(users));
  }, [users]);
  useEffect(() => {
    localStorage.setItem('ibuma_audit_logs_v1', JSON.stringify(auditLogs));
  }, [auditLogs]);
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ibuma_current_user_v1', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('ibuma_current_user_v1');
    }
  }, [currentUser]);

  const addAuditLog = (action, actorEmail) => {
    const nowStr = new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    setAuditLogs((prev) => [
       { id: 'AUD-' + Math.floor(100 + Math.random() * 900), time: nowStr, user: actorEmail || currentUser?.email || 'system', action },

      ...prev.slice(0, 49)
    ]);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    setSignupSuccess('');
    const found = users.find((u) => u.email.toLowerCase() === loginEmail.trim().toLowerCase() && u.password === loginPassword);
    if (!found) {
      setLoginError('Invalid email or password. Try one of the demo credentials below.');
      return;
    }
    if (found.status !== 'Active') {
      setLoginError('This account is suspended. Please contact an Administrator.');
      return;
    }
    const nowStr = new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    const updatedUser = { ...found, lastLogin: nowStr };
    setUsers((prev) => prev.map((u) => (u.id === found.id ? updatedUser : u)));
    setCurrentUser(updatedUser);
        addAuditLog('Logged into portal (' + found.role + ')', found.email);

    setLoginEmail('');
    setLoginPassword('');
    setActiveTab('dashboard');
  };

  const handleSignup = (e) => {
    e.preventDefault();
    setLoginError('');
    setSignupSuccess('');

    const cleanName = signupForm.name.trim();
    const cleanEmail = signupForm.email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !signupForm.password) {
      setLoginError('Please fill in all required fields.');
      return;
    }
    if (signupForm.password.length < 4) {
      setLoginError('Password must be at least 4 characters long.');
      return;
    }
    if (signupForm.password !== signupForm.confirmPassword) {
      setLoginError('Passwords do not match.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      setLoginError('An account with this email already exists. Please sign in.');
      return;
    }

    const nowStr = new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    const newUser = {
          id: 'USR-' + Math.floor(10 + Math.random() * 89),

      name: cleanName,
      email: cleanEmail,
      password: signupForm.password,
      role: 'Cashier',
      status: 'Active',
      lastLogin: nowStr
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
        addAuditLog('Self-registered new account: ' + newUser.email + ' (Cashier)', newUser.email);

    setSignupForm({ name: '', email: '', password: '', confirmPassword: '' });
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    if (currentUser) addAuditLog('Logged out of portal', currentUser.email);
    setCurrentUser(null);
    setMobileMenuOpen(false);
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim() || !newUserForm.password.trim()) return;
    if (users.some((u) => u.email.toLowerCase() === newUserForm.email.trim().toLowerCase())) {
      showToast('A user with this email already exists.', 'error');
      return;
    }
    const created = {
      id: `USR-${Math.floor(10 + Math.random() * 89)}`,
      name: newUserForm.name.trim(),
      email: newUserForm.email.trim().toLowerCase(),
      password: newUserForm.password,
      role: newUserForm.role,
      status: 'Active',
      lastLogin: 'Never'
    };
    setUsers((prev) => [...prev, created]);
    addAuditLog(`Created user account: ${created.email} (${created.role})`);
    setNewUserForm({ name: '', email: '', password: '', role: 'Cashier' });
    showToast(`User "${created.name}" created!`);
  };

  const handleToggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        if (u.id === currentUser?.id) {
          showToast('You cannot suspend your own active admin session.', 'error');
          return u;
        }
        const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active';
        addAuditLog(`Changed status of ${u.email} to ${nextStatus}`);
        return { ...u, status: nextStatus };
      })
    );
  };

  const handleDeleteUser = (id, email) => {
    if (id === currentUser?.id) {
      showToast('You cannot delete your own logged-in account.', 'error');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== id));
    addAuditLog(`Deleted user account: ${email}`);
    showToast(`Removed user ${email}`, 'info');
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Inventory Filter & Modal State
  const [invSearch, setInvSearch] = useState('');
  const [invCategory, setInvCategory] = useState('All');
  const [invStatusFilter, setInvStatusFilter] = useState('All');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [restockProduct, setRestockProduct] = useState(null);
  const [restockQty, setRestockQty] = useState(10);

  // Form State for Add/Edit Product
  const [formState, setFormState] = useState({
    sku: '',
    name: '',
    category: 'Seeds',
    packUnit: '50kg Bag',
    sellingUnit: '50kg Bag',
    stock: 0,
    minReorder: 10,
    buyingPrice: 0,
    sellingPrice: 0,
    expiryDate: '',
    supplier: ''
  });

  // POS State
  const [posSearch, setPosSearch] = useState('');
  const [posCategory, setPosCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [posDiscount, setPosDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [customerName, setCustomerName] = useState('');
  const [receiptModalSale, setReceiptModalSale] = useState(null);

  // AI Agent Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      text: 'Habari! I am the AI Agent Assistant for IBUMA AGRICULTURAL SOLUTIONS. I monitor your live inventory, expiry dates, stock levels, sales, and daily/monthly reports. Ask me anything like "What should I reorder today?", "Summarize the 24 Dec 2026 report", "Which vet medicines expire soon?", or "Show today\'s sales".'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const chatEndRef = useRef(null);

  const getProductStatus = (p) => {
    const days = p.category !== 'Tools' && p.expiryDate ? getDaysUntilExpiry(p.expiryDate) : null;
    if (days !== null && days < 0) {
      return { code: 'EXPIRED', label: 'Expired', color: 'bg-red-100 text-red-700 border-red-200' };
    }
    if (p.stock <= 0) {
      return { code: 'OUT', label: 'Out of Stock', color: 'bg-rose-100 text-rose-700 border-rose-200' };
    }
    if (days !== null && days <= 60) {
      return { code: 'EXPIRING', label: `Expiring (${days}d)`, color: 'bg-amber-100 text-amber-800 border-amber-200' };
    }
    if (p.stock < p.minReorder) {
      return { code: 'LOW', label: 'Low Stock', color: 'bg-orange-100 text-orange-700 border-orange-200' };
    }
    if (p.stock === p.minReorder) {
      return { code: 'EXACT_MIN', label: 'At Minimum', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' };
    }
    return { code: 'OK', label: 'In Stock', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
  };

  const metrics = useMemo(() => {
    const today = getTodayISO();
    const todaySales = sales.filter((s) => s.date === today);
    const totalInventoryValue = products.reduce((s, p) => s + p.stock * p.buyingPrice, 0);
    const totalRetailValue = products.reduce((s, p) => s + p.stock * p.sellingPrice, 0);
    const todayRevenue = todaySales.reduce((s, x) => s + x.total, 0);
    const todayProfit = todaySales.reduce((s, x) => s + (x.profit || 0), 0);

    const expiredItems = products.filter((p) => p.category !== 'Tools' && p.expiryDate && getDaysUntilExpiry(p.expiryDate) < 0);
    const expiringSoonItems = products.filter((p) => {
      if (p.category === 'Tools' || !p.expiryDate) return false;
      const d = getDaysUntilExpiry(p.expiryDate);
      return d >= 0 && d <= 60;
    });
    const lowOrOutItems = products.filter((p) => p.stock < p.minReorder);
    const exactMinItems = products.filter((p) => p.stock === p.minReorder);
    const auditIssues = products.filter(
      (p) => !p.sku || (p.category !== 'Tools' && !p.expiryDate) || !p.supplier
    );

    return {
      totalInventoryValue,
      totalRetailValue,
      todayRevenue,
      todayProfit,
      todaySalesCount: todaySales.length,
      expiredItems,
      expiringSoonItems,
      lowOrOutItems,
      exactMinItems,
      auditIssues
    };
  }, [products, sales]);

  const categoryStats = useMemo(() => {
    const map = {};
    CATEGORIES.forEach((c) => (map[c] = 0));
    sales.forEach((s) => {
      s.items.forEach((it) => {
        const prod = products.find((p) => p.id === it.productId);
        const cat = prod?.category || 'Other';
        map[cat] = (map[cat] || 0) + it.qty * it.unitPrice;
      });
    });
    return Object.entries(map)
      .map(([category, revenue]) => ({ category, revenue }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [sales, products]);

  const salesChartData = useMemo(() => {
    const days = [];
    for (let i = 5; i >= 0; i--) {
      const iso = getOffsetDateISO(-i);
      const daySales = sales.filter((s) => s.date === iso);
      days.push({
        date: iso.slice(5),
        revenue: daySales.reduce((s, x) => s + x.total, 0),
        profit: daySales.reduce((s, x) => s + (x.profit || 0), 0)
      });
    }
    return days;
  }, [sales]);

  const openAddProductModal = () => {
    setEditingProduct(null);
    setFormState({
      sku: '',
      name: '',
      category: 'Seeds',
      packUnit: '50kg Bag',
      sellingUnit: '50kg Bag',
      stock: 0,
      minReorder: 10,
      buyingPrice: 0,
      sellingPrice: 0,
      expiryDate: '',
      supplier: ''
    });
    setProductModalOpen(true);
  };

  const cartSubtotal = useMemo(() => cart.reduce((sum, c) => sum + c.qty * c.unitPrice, 0), [cart]);
  const cartTotal = useMemo(() => Math.max(0, cartSubtotal - (Number(posDiscount) || 0)), [cartSubtotal, posDiscount]);

  const handleCompleteSale = () => {
    if (cart.length === 0) return;
    const discountVal = Number(posDiscount) || 0;
    const grossProfit = cart.reduce((sum, c) => sum + c.qty * (c.unitPrice - c.buyingPrice), 0);
    const totalProfit = grossProfit - discountVal;
    const now = new Date();
    const saleRecord = {
      id: `SAL-${Math.floor(1000 + Math.random() * 9000)}`,
      date: getTodayISO(),
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      customer: customerName.trim() || 'Walk-in Farmer',
      paymentMethod,
      items: cart.map((c) => ({
        productId: c.productId,
        name: c.name,
        qty: c.qty,
        unitPrice: c.unitPrice,
        buyingPrice: c.buyingPrice
      })),
      subtotal: cartSubtotal,
      discount: discountVal,
      total: cartTotal,
      profit: totalProfit
    };

    // Deduct stock in real time
    setProducts((prev) =>
      prev.map((p) => {
        const cartItem = cart.find((c) => c.productId === p.id);
        return cartItem ? { ...p, stock: Math.max(0, p.stock - cartItem.qty) } : p;
      })
    );

    setSales((prev) => [saleRecord, ...prev]);
    setReceiptModalSale(saleRecord);
    setCart([]);
    setPosDiscount(0);
    setCustomerName('');
    showToast(`Sale ${saleRecord.id} completed! Inventory updated.`);
  };

  // --- REPORT COMPUTATION (HISTORICAL 24 DEC 2026, LIVE TODAY, & MONTHLY) ---
  const activeReportData = useMemo(() => {
    if (reportMode === 'daily' && selectedDailySource === '2026-12-24') {
      return HISTORICAL_24_DEC_2026_REPORT;
    }

    const today = getTodayISO();
    const isMonthly = reportMode === 'monthly';
    const filterFn = (dateStr) => (isMonthly ? dateStr && dateStr.startsWith(selectedMonth) : dateStr === today);

    const periodSales = sales.filter((s) => filterFn(s.date));
    const periodExpenses = expenses.filter((e) => filterFn(e.date));
    const periodPurchases = purchasesLog.filter((p) => filterFn(p.date));
    const periodDebtCollections = debtCollections.filter((d) => filterFn(d.date));

    const cashSales = periodSales
      .filter((s) => s.paymentMethod === 'Cash')
      .reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);
    const mobileSales = periodSales
      .filter((s) => s.paymentMethod.includes('Mobile') || s.paymentMethod.includes('M-Pesa'))
      .reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);
    const bankSales = periodSales
      .filter((s) => s.paymentMethod === 'Bank')
      .reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);
    const mixedSales = periodSales
      .filter((s) => s.paymentMethod === 'Mixed')
      .reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);
    const creditSales = periodSales
      .filter((s) => s.paymentMethod.includes('Credit'))
      .reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);

    const totalDiscounts = periodSales.reduce((sum, s) => sum + (s.discount || 0), 0);
    const totalSales = periodSales.reduce((sum, s) => sum + s.total, 0);
    const cogs = periodSales.reduce(
      (sum, s) => sum + s.items.reduce((isum, it) => isum + it.qty * (it.buyingPrice || 0), 0),
      0
    );
    const grossProfit = totalSales - cogs;
    const totalExpensesVal = periodExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const netProfit = grossProfit - totalExpensesVal;

    const cashPurchasesVal = periodPurchases
      .filter((p) => p.type === 'Cash')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const creditPurchasesVal = periodPurchases
      .filter((p) => p.type === 'Credit')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const totalPurchasesVal = cashPurchasesVal + creditPurchasesVal;
    const debtCollectedVal = periodDebtCollections.reduce((sum, d) => sum + Number(d.amount || 0), 0);

    const closingStock = metrics.totalInventoryValue;
    const openingStock = Math.max(0, closingStock + cogs - totalPurchasesVal);
    const cashInHand = totalSales - creditSales + debtCollectedVal - totalExpensesVal - cashPurchasesVal;

    const finishedCount = products.filter((p) => p.stock === 0).length;

    return {
      id: isMonthly ? `RPT-${selectedMonth}` : `RPT-LIVE-${today}`,
      type: isMonthly ? 'Monthly Shop Report' : 'Daily Shop Report',
      dateLabel: isMonthly ? `${selectedMonth} (Monthly Summary)` : `${today} (Live Today)`,
      dateISO: today,
      businessName: 'IBUMA AGRICULTURAL SOLUTIONS',
      totalSales,
      netProfit,
      cashInHand,
      totalExpenses: totalExpensesVal,
      stocks: {
        openingStock,
        cashPurchases: cashPurchasesVal,
        creditPurchases: creditPurchasesVal,
        totalPurchases: totalPurchasesVal,
        costOfGoodsSold: cogs,
        closingStock
      },
      salesBreakdown: {
        cash: cashSales,
        mobile: mobileSales,
        bank: bankSales,
        mixed: mixedSales,
        credit: creditSales,
        discounts: totalDiscounts,
        totalSales
      },
      overview: {
        debtCollection: debtCollectedVal,
        totalCashInHand: cashInHand,
        totalExpenses: totalExpensesVal,
        grossProfit,
        netProfit
      },
      shopStock: {
        disposedToday: 0,
        runningOut: metrics.lowOrOutItems.length,
        aboutToExpire: metrics.expiringSoonItems.length,
        finished: finishedCount,
        expired: metrics.expiredItems.length
      },
      advice:
        totalExpensesVal > grossProfit * 0.3 && grossProfit > 0
          ? 'Expenses are over 30% of gross profit. Review fuel, transport, and utility costs to protect net margins.'
          : metrics.expiredItems.length > 0
          ? `Action required: ${metrics.expiredItems.length} expired batch(es) detected. Remove from shelf and update stock immediately.`
          : 'To increase sales and reduce expenses is the fastest way to grow your business'
    };
  }, [reportMode, selectedDailySource, selectedMonth, sales, expenses, purchasesLog, debtCollections, metrics, products]);

  const buildReportPlainText = (r) => {
    return [
      `mauzo360 style • ${r.type}`,
      `${r.dateLabel} · ${r.businessName}`,
      `====================================`,
      `Total Sales:      TZS ${formatNum(r.totalSales)}`,
      `Net Profit:       TZS ${formatNum(r.netProfit)}`,
      `Cash In Hand:     TZS ${formatNum(r.cashInHand)}`,
      `Total Expenses:   TZS ${formatNum(r.totalExpenses)}`,
      ``,
      `STOCKS`,
      `Opening stock:    ${formatNum(r.stocks.openingStock)}`,
      `Cash purchases:   ${formatNum(r.stocks.cashPurchases)}`,
      `Credit purchases: ${formatNum(r.stocks.creditPurchases)}`,
      `Total purchases:  ${formatNum(r.stocks.totalPurchases)}`,
      `Cost of goods:    ${formatNum(r.stocks.costOfGoodsSold)}`,
      `Closing stock:    ${formatNum(r.stocks.closingStock)}`,
      ``,
      `SALES`,
      `Sales by cash:    ${formatNum(r.salesBreakdown.cash)}`,
      `Sales by mobile:  ${formatNum(r.salesBreakdown.mobile)}`,
      `Sales by bank:    ${formatNum(r.salesBreakdown.bank)}`,
      `Sales Mixed:      ${formatNum(r.salesBreakdown.mixed)}`,
      `Sales by credit:  ${formatNum(r.salesBreakdown.credit)}`,
      `Total discounts:  ${formatNum(r.salesBreakdown.discounts)}`,
      `Total sales:      ${formatNum(r.salesBreakdown.totalSales)}`,
      ``,
      `OVERVIEW`,
      `Debt collection:  ${formatNum(r.overview.debtCollection)}`,
      `Cash in hand:     ${formatNum(r.overview.totalCashInHand)}`,
      `Total expenses:   ${formatNum(r.overview.totalExpenses)}`,
      `Gross profit:     ${formatNum(r.overview.grossProfit)}`,
      `Net profit:       ${formatNum(r.overview.netProfit)}`,
      ``,
      `SHOP STOCK AS OF TODAY`,
      `Items disposed:   ${r.shopStock.disposedToday}`,
      `Running out:      ${r.shopStock.runningOut}`,
      `About to expire:  ${r.shopStock.aboutToExpire}`,
      `Items finished:   ${r.shopStock.finished}`,
      `Items expired:    ${r.shopStock.expired}`,
      ``,
      `RECOMMENDATIONS & ADVICE`,
      r.advice
    ].join('\n');
  };

  const openEditProductModal = (prod) => {
    setEditingProduct(prod);
    setFormState({ ...prod });
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!formState.name.trim()) {
      showToast('Product name is required', 'error');
      return;
    }
    const cleanData = {
      ...formState,
      stock: Number(formState.stock) || 0,
      minReorder: Number(formState.minReorder) || 0,
      buyingPrice: Number(formState.buyingPrice) || 0,
      sellingPrice: Number(formState.sellingPrice) || 0
    };
    if (editingProduct) {
      setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? { ...cleanData, id: editingProduct.id } : p)));
      showToast(`Updated "${cleanData.name}"`);
    } else {
      const newId = `PRD-${Math.floor(100 + Math.random() * 900)}`;
      setProducts((prev) => [{ ...cleanData, id: newId }, ...prev]);
      showToast(`Added "${cleanData.name}" to inventory`);
    }
    setProductModalOpen(false);
  };

  const handleDeleteProduct = (id, name) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast(`Deleted "${name}" from inventory`, 'info');
  };

  const handleConfirmRestock = () => {
    if (!restockProduct) return;
    const qty = Number(restockQty) || 0;
    setProducts((prev) =>
      prev.map((p) => (p.id === restockProduct.id ? { ...p, stock: Math.max(0, p.stock + qty) } : p))
    );
    showToast(`Stock adjusted by ${qty > 0 ? '+' : ''}${qty} for ${restockProduct.name}`);
    setRestockProduct(null);
    setRestockQty(10);
  };

  // --- POS HANDLERS ---
  const addToCart = (product) => {
    if (product.stock <= 0) {
      showToast(`${product.name} is out of stock!`, 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          showToast(`Only ${product.stock} ${product.sellingUnit}(s) available in stock`, 'error');
          return prev;
        }
        return prev.map((c) => (c.productId === product.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          unitPrice: product.sellingPrice,
          buyingPrice: product.buyingPrice,
          sellingUnit: product.sellingUnit,
          maxStock: product.stock,
          qty: 1
        }
      ];
    });
  };

  const updateCartQty = (productId, newQty) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.productId !== productId) return c;
          const clamped = Math.max(0, Math.min(c.maxStock, newQty));
          return { ...c, qty: clamped };
        })
        .filter((c) => c.qty > 0)
    );
  };

  // --- PURCHASE ORDER HANDLERS ---
  const createPOFromLowStock = (supplierName) => {
    const itemsNeeded = products.filter(
      (p) => (p.stock <= p.minReorder) && (!supplierName || p.supplier === supplierName)
    );
    if (itemsNeeded.length === 0) {
      showToast('No low-stock items found for this supplier', 'info');
      return;
    }
    const grouped = {};
    itemsNeeded.forEach((p) => {
      const sup = p.supplier || 'Unassigned Supplier';
      if (!grouped[sup]) grouped[sup] = [];
      grouped[sup].push({
        productId: p.id,
        name: p.name,
        qty: Math.max(10, p.minReorder * 2 - p.stock),
        unitCost: p.buyingPrice
      });
    });

    const newPOs = Object.entries(grouped).map(([sup, items]) => ({
      id: `PO-2026-${Math.floor(10 + Math.random() * 89)}`,
      supplier: sup,
      date: getTodayISO(),
      status: 'Sent',
      items,
      totalCost: items.reduce((s, i) => s + i.qty * i.unitCost, 0)
    }));

    setPurchaseOrders((prev) => [...newPOs, ...prev]);
    showToast(`Created ${newPOs.length} Purchase Order(s) for low-stock items!`);
    setActiveTab('suppliers');
  };

  const handleReceivePO = (poId) => {
    const po = purchaseOrders.find((o) => o.id === poId);
    if (!po || po.status === 'Received') return;

    setProducts((prev) =>
      prev.map((p) => {
        const poItem = po.items.find((i) => i.productId === p.id);
        return poItem ? { ...p, stock: p.stock + poItem.qty } : p;
      })
    );
    setPurchaseOrders((prev) => prev.map((o) => (o.id === poId ? { ...o, status: 'Received' } : o)));
    showToast(`PO ${poId} received! Inventory stock incremented.`);
  };

  // --- AI AGENT CHAT ENGINE ---
  const generateAIResponse = (query) => {
    const q = query.toLowerCase();
    if (q.includes('reorder') || q.includes('low stock') || q.includes('order')) {
      const urgent = products.filter((p) => p.stock <= p.minReorder);
      if (urgent.length === 0) return 'All inventory items are comfortably above their minimum reorder levels. No urgent POs needed right now.';
      const lines = urgent.map(
        (p) =>
          `• ${p.name} (${p.supplier || 'No Supplier'}): Current ${p.stock} ${p.sellingUnit}(s) vs Min ${p.minReorder}. Recommended reorder: +${Math.max(10, p.minReorder * 2 - p.stock)} units (~${formatTZS(Math.max(10, p.minReorder * 2 - p.stock) * p.buyingPrice)}).`
      );
      return `Replenishment Agent Report — ${urgent.length} item(s) need attention:\n\n${lines.join('\n')}\n\nTip: Visit the "Suppliers & POs" tab or click "Generate PO" in the AI Control Center to turn this into an official Purchase Order.`;
    }
    if (q.includes('expir') || q.includes('vet') || q.includes('vaccine') || q.includes('safety')) {
      const exp = metrics.expiredItems;
      const soon = metrics.expiringSoonItems;
      let msg = `Expiry & Safety Agent Scan:\n`;
      if (exp.length > 0) {
        msg += `\nCRITICAL EXPIRED (${exp.length}):\n` + exp.map((p) => `• ${p.name} [Batch: ${p.sku || 'N/A'}] — EXPIRED on ${p.expiryDate}. Remove from shelf immediately!`).join('\n');
      } else {
        msg += `\nNo expired items currently on shelf.`;
      }
      if (soon.length > 0) {
        msg += `\n\nEXPIRING WITHIN 60 DAYS (${soon.length}):\n` + soon.map((p) => `• ${p.name} — expires in ${getDaysUntilExpiry(p.expiryDate)} days (${p.stock} left). Consider a 10–15% farmer promo markdown.`).join('\n');
      }
      return msg;
    }
    if (q.includes('today') || q.includes('sales') || q.includes('revenue') || q.includes('profit')) {
      const topCat = categoryStats[0];
      return `Sales & Profit Analyst Summary:\n• Today's Revenue: ${formatTZS(metrics.todayRevenue)} (${metrics.todaySalesCount} transaction(s))\n• Today's Gross Profit: ${formatTZS(metrics.todayProfit)}\n• Total Stock Cost Value: ${formatTZS(metrics.totalInventoryValue)}\n• Top Revenue Category: ${topCat ? `${topCat.category} (${formatTZS(topCat.revenue)})` : 'N/A'}`;
    }
    if (q.includes('audit') || q.includes('missing') || q.includes('integrity') || q.includes('batch')) {
      if (metrics.auditIssues.length === 0) return 'Data Integrity Agent: 100% clean! Every product has a valid batch/SKU, supplier, and expiry date.';
      const lines = metrics.auditIssues.map((p) => {
        const missing = [];
        if (!p.sku) missing.push('SKU/Batch #');
        if (p.category !== 'Tools' && !p.expiryDate) missing.push('Expiry Date');
        if (!p.supplier) missing.push('Supplier');
        return `• ${p.name}: Missing ${missing.join(', ')}`;
      });
      return `Data Integrity Agent found ${metrics.auditIssues.length} record(s) needing cleanup:\n\n${lines.join('\n')}`;
    }
    return `I checked your live agrovet data (${products.length} products, ${sales.length} total sales, value ${formatTZS(metrics.totalInventoryValue)}).\n\nTry asking:\n• "What should I reorder today?"\n• "Which vet medicines expire soon?"\n• "Summarize today's sales"\n• "Run a data integrity audit"`;
  };

  const handleSendChat = (textOverride) => {
    const query = (textOverride ?? chatInput).trim();
    if (!query) return;
    setChatMessages((prev) => [...prev, { role: 'user', text: query }]);
    setChatInput('');
    setTimeout(() => {
      const reply = generateAIResponse(query);
      setChatMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    }, 250);
  };

  const handleCopyPO = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Purchase Order text copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered Inventory
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(invSearch.toLowerCase()) ||
        (p.sku || '').toLowerCase().includes(invSearch.toLowerCase()) ||
        (p.supplier || '').toLowerCase().includes(invSearch.toLowerCase());
      const matchesCat = invCategory === 'All' || p.category === invCategory;
      const st = getProductStatus(p).code;
      const matchesStatus =
        invStatusFilter === 'All' ||
        (invStatusFilter === 'LOW' && (st === 'LOW' || st === 'OUT' || st === 'EXACT_MIN')) ||
        (invStatusFilter === 'EXPIRING' && (st === 'EXPIRING' || st === 'EXPIRED')) ||
        st === invStatusFilter;
      return matchesSearch && matchesCat && matchesStatus;
    });
  }, [products, invSearch, invCategory, invStatusFilter]);

  // Filtered POS Products
  const filteredPosProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(posSearch.toLowerCase()) || (p.sku || '').toLowerCase().includes(posSearch.toLowerCase());
      const matchesCat = posCategory === 'All' || p.category === posCategory;
      return matchesSearch && matchesCat;
    });
  }, [products, posSearch, posCategory]);

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventory & Batches', icon: Package, badge: metrics.lowOrOutItems.length || null },
    { id: 'pos', label: 'Point of Sale', icon: ShoppingCart },
    { id: 'reports', label: 'Daily & Monthly Reports', icon: Receipt, badge: 'NEW' },
    { id: 'expenses', label: 'Purchases & Expenses', icon: Wallet },
    { id: 'ai', label: 'AI Agent Center', icon: Bot, badge: metrics.expiredItems.length + metrics.auditIssues.length || null },
    { id: 'suppliers', label: 'Suppliers & POs', icon: Truck },
    ...(currentUser?.role === 'Admin'
      ? [{ id: 'admin', label: 'Admin Control Panel', icon: ShieldCheck, badge: users.length }]
      : [])
  ];

  // --- LOGIN PORTAL GATE ---
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 font-sans">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          {/* Brand Panel */}
          <div className="p-8 sm:p-10 bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-900 flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-6">
                <Sparkles className="w-7 h-7 text-slate-950" />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">Secure Staff Portal</p>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-2 leading-tight">
                IBUMA AGRICULTURAL SOLUTIONS
              </h1>
              <p className="text-sm text-emerald-100/80 mt-3 leading-relaxed">
                Sign in to access live agrovet inventory tracking, Point of Sale, AI Agent insights, Daily/Monthly reports, and administrative controls.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-emerald-800/60 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">Quick Demo Credentials</p>
              <div className="grid grid-cols-1 gap-1.5 text-xs">
                {[
                  { label: 'Admin Panel Access', email: 'admin@ibuma.co.tz', pass: 'admin123' },
                  { label: 'Store Manager', email: 'manager@ibuma.co.tz', pass: 'manager123' },
                  { label: 'POS Cashier', email: 'cashier@ibuma.co.tz', pass: 'cashier123' }
                ].map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    onClick={() => {
                      setLoginEmail(demo.email);
                      setLoginPassword(demo.pass);
                      setLoginError('');
                    }}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/50 hover:bg-slate-950/80 border border-emerald-700/40 text-left transition"
                  >
                    <span className="font-semibold text-white">{demo.label}</span>
                    <span className="font-mono text-[11px] text-emerald-300">{demo.email}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Login Form Panel */}
          <div className="p-8 sm:p-10 flex flex-col justify-center">
            <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setLoginError('');
                  setSignupSuccess('');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                  authMode === 'login' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setLoginError('');
                  setSignupSuccess('');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                  authMode === 'signup' ? 'bg-emerald-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                {authMode === 'login' ? (
                  <>
                    <Lock className="w-5 h-5 text-emerald-400" /> User Login
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5 text-emerald-400" /> Register New Account
                  </>
                )}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {authMode === 'login'
                  ? 'Enter your authorized staff credentials below.'
                  : 'Create your account to sign in immediately and return anytime.'}
              </p>
            </div>

            {loginError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                <XCircle className="w-4 h-4 shrink-0" /> {loginError}
              </div>
            )}

            {signupSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> {signupSuccess}
              </div>
            )}

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="admin@ibuma.co.tz"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">Password</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition"
                >
                  Sign In to Portal
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={signupForm.name}
                    onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                    placeholder="e.g., Baraka Mwenda"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    placeholder="you@ibuma.co.tz"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      placeholder="Min 4 chars"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Confirm</label>
                    <input
                      type="password"
                      required
                      value={signupForm.confirmPassword}
                      onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                      placeholder="Repeat"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition"
                >
                  Create Account & Sign In
                </button>
              </form>
            )}

            <p className="mt-6 text-[11px] text-slate-500 text-center">
              Protected by Role-Based Access Control • Kiteto, Tanzania
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 transition-all ${
            toast.type === 'error'
              ? 'bg-red-600 text-white'
              : toast.type === 'info'
              ? 'bg-slate-800 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          {toast.type === 'error' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white flex flex-col transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
              <Sparkles className="w-6 h-6 text-slate-950" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-xs tracking-tight leading-tight text-white">IBUMA AGRICULTURAL</h1>
              <p className="text-[11px] text-emerald-400 font-semibold leading-tight">SOLUTIONS • TZ</p>
            </div>
          </div>
          <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setMobileMenuOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </span>
                {item.badge ? (
                  <span className={`px-2 py-0.5 text-xs rounded-full font-semibold ${active ? 'bg-slate-900/30 text-white' : 'bg-amber-500 text-slate-950'}`}>
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-800/80 mb-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
              <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">{currentUser.role}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg bg-slate-700 hover:bg-red-600 text-slate-200 hover:text-white transition shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            onClick={() =>
              exportToCSV(
                `agrovet_inventory_${getTodayISO()}.csv`,
                products.map((p) => ({
                  SKU: p.sku,
                  Name: p.name,
                  Category: p.category,
                  PackUnit: p.packUnit,
                  Stock: p.stock,
                  MinReorder: p.minReorder,
                  BuyingPriceTZS: p.buyingPrice,
                  SellingPriceTZS: p.sellingPrice,
                  ExpiryDate: p.expiryDate,
                  Supplier: p.supplier
                }))
              )
            }
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition"
          >
            <Download className="w-3.5 h-3.5" /> Export Inventory CSV
          </button>
          <button
            onClick={() =>
              exportToCSV(
                `agrovet_sales_${getTodayISO()}.csv`,
                sales.map((s) => ({
                  SaleID: s.id,
                  Date: s.date,
                  Time: s.timestamp,
                  Customer: s.customer,
                  PaymentMethod: s.paymentMethod,
                  TotalTZS: s.total,
                  ProfitTZS: s.profit || 0
                }))
              )
            }
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition"
          >
            <Download className="w-3.5 h-3.5" /> Export Sales CSV
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h2>
              <p className="text-xs text-slate-500 hidden sm:block">
                IBUMA AGRICULTURAL SOLUTIONS • Kiteto, Tanzania • {products.length} Tracked Products
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setActiveTab('reports')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold flex items-center gap-2 transition"
            >
              <Receipt className="w-4 h-4 text-emerald-600" />
              <span className="hidden md:inline">Reports</span>
            </button>
            <button
              onClick={() => setActiveTab('pos')}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-sm transition"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">New Sale (POS)</span>
            </button>
            <button
              onClick={openAddProductModal}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Product</span>
            </button>
          </div>
        </header>

        {/* Tab Views */}
        <div className="p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. OVERVIEW DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Home Page Website Banner */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-emerald-950">
                <img
                  src="/1001173143.png"
                  alt="IBUMA Agricultural Solutions - Growing Better Together"
                  className="w-full h-auto max-h-72 object-cover object-center block"
                />
              </div>

              {/* Quick Action Alert Banner */}
              {(metrics.expiredItems.length > 0 || metrics.expiringSoonItems.length > 0 || metrics.lowOrOutItems.length > 0) && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-amber-100 rounded-xl text-amber-700 shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-amber-950 text-sm">
                        AI Agent Alerts: Action Required
                      </h3>
                      <p className="text-xs sm:text-sm text-amber-800 mt-0.5">
                        {metrics.expiredItems.length > 0 && <span className="font-semibold text-red-700">{metrics.expiredItems.length} Expired batch(es)</span>}
                        {metrics.expiredItems.length > 0 && ' • '}
                        <span>{metrics.expiringSoonItems.length} Expiring within 60 days</span>
                        {' • '}
                        <span>{metrics.lowOrOutItems.length} Low-stock item(s)</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setActiveTab('ai')}
                      className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition"
                    >
                      Open AI Control Center
                    </button>
                  </div>
                </div>
              )}

              {/* KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Inventory Value</span>
                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                      <Layers className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{formatTZS(metrics.totalInventoryValue)}</p>
                  <p className="text-xs text-slate-500 mt-1">Est. Retail: {formatTZS(metrics.totalRetailValue)}</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Today's Sales</span>
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                      <DollarSign className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{formatTZS(metrics.todayRevenue)}</p>
                  <p className="text-xs text-emerald-600 font-medium mt-1">
                    Profit: {formatTZS(metrics.todayProfit)} ({metrics.todaySalesCount} sales)
                  </p>
                </div>

                <div
                  onClick={() => {
                    setInvStatusFilter('LOW');
                    setActiveTab('inventory');
                  }}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm cursor-pointer hover:border-orange-300 transition"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Low / Out of Stock</span>
                    <div className="p-2 rounded-lg bg-orange-50 text-orange-600">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-orange-600">{metrics.lowOrOutItems.length}</p>
                  <p className="text-xs text-slate-500 mt-1">+{metrics.exactMinItems.length} at exact minimum</p>
                </div>

                <div
                  onClick={() => {
                    setInvStatusFilter('EXPIRING');
                    setActiveTab('inventory');
                  }}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm cursor-pointer hover:border-red-300 transition"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Expiring (&lt;60d)</span>
                    <div className="p-2 rounded-lg bg-red-50 text-red-600">
                      <Calendar className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-red-600">
                    {metrics.expiringSoonItems.length + metrics.expiredItems.length}
                  </p>
                  <p className="text-xs text-red-500 font-medium mt-1">{metrics.expiredItems.length} already expired</p>
                </div>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Daily Sales Revenue & Profit (TZS)</h3>
                      <p className="text-xs text-slate-500">Live 6-day trend from POS ledger</p>
                    </div>
                  </div>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={salesChartData}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                        <Tooltip formatter={(value) => formatTZS(value)} />
                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#059669" strokeWidth={2.5} fill="url(#revGrad)" />
                        <Area type="monotone" dataKey="profit" name="Profit" stroke="#0f172a" strokeWidth={2} fill="none" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm mb-1">Category Performance</h3>
                    <p className="text-xs text-slate-500 mb-4">Revenue by agrovet category</p>
                    <div className="space-y-3">
                      {categoryStats.slice(0, 5).map((cat) => (
                        <div key={cat.category} className="space-y-1">
                          <div className="flex justify-between text-xs font-medium">
                            <span className="text-slate-700">{cat.category}</span>
                            <span className="text-slate-900 font-semibold">{formatTZS(cat.revenue)}</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{
                                width: `${Math.max(4, Math.min(100, (cat.revenue / Math.max(1, categoryStats[0].revenue)) * 100))}%`
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('ai')}
                    className="mt-5 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <Bot className="w-4 h-4 text-emerald-400" /> Ask AI Analyst
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. INVENTORY & BATCHES */}
          {activeTab === 'inventory' && (
            <div className="space-y-4">
              {/* Toolbar */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search SKU, batch, product, supplier..."
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={invCategory}
                    onChange={(e) => setInvCategory(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="All">All Categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={invStatusFilter}
                    onChange={(e) => setInvStatusFilter(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="All">All Statuses</option>
                    <option value="LOW">Low / Exact Min / Out</option>
                    <option value="EXPIRING">Expiring Soon / Expired</option>
                    <option value="OK">In Stock</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[950px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-3">SKU / Batch</th>
                        <th className="px-4 py-3">Product & Category</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3 text-center">Stock / Min</th>
                        <th className="px-4 py-3 text-right">Buy / Sell (TZS)</th>
                        <th className="px-4 py-3">Expiry</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredProducts.map((p) => {
                        const status = getProductStatus(p);
                        return (
                          <tr key={p.id} className="hover:bg-slate-50/80 transition">
                            <td className="px-4 py-3 font-mono text-xs text-slate-600">
                              {p.sku ? p.sku : <span className="text-red-500 font-semibold italic">Missing SKU</span>}
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-slate-900">{p.name}</div>
                              <div className="text-xs text-slate-500">
                                {p.category} • {p.supplier || <span className="text-amber-600">No Supplier</span>}
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600">{p.sellingUnit}</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`font-bold ${p.stock < p.minReorder ? 'text-orange-600' : 'text-slate-900'}`}>
                                {p.stock}
                              </span>
                              <span className="text-xs text-slate-400"> / {p.minReorder}</span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="text-xs text-slate-500">{formatTZS(p.buyingPrice)}</div>
                              <div className="font-semibold text-emerald-700">{formatTZS(p.sellingPrice)}</div>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600">
                              {p.expiryDate ? (
                                p.expiryDate
                              ) : p.category === 'Tools' ? (
                                <span className="text-slate-400">N/A (Tool)</span>
                              ) : (
                                <span className="text-red-500 font-semibold italic">Missing</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${status.color}`}>
                                {status.label}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => {
                                    setRestockProduct(p);
                                    setRestockQty(10);
                                  }}
                                  title="Restock / Adjust"
                                  className="px-2 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition"
                                >
                                  +Stock
                                </button>
                                <button
                                  onClick={() => openEditProductModal(p)}
                                  title="Edit"
                                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p.id, p.name)}
                                  title="Delete"
                                  className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredProducts.length === 0 && (
                        <tr>
                          <td colSpan={8} className="px-4 py-10 text-center text-slate-500 text-sm">
                            No products match your search criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3. POINT OF SALE (POS) & SALES LEDGER */}
          {activeTab === 'pos' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Product Picker */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 shadow-sm">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search product to sell..."
                        value={posSearch}
                        onChange={(e) => setPosSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <select
                      value={posCategory}
                      onChange={(e) => setPosCategory(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="All">All Categories</option>
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredPosProducts.map((p) => {
                      const status = getProductStatus(p);
                      const disabled = p.stock <= 0;
                      return (
                        <button
                          key={p.id}
                          disabled={disabled}
                          onClick={() => addToCart(p)}
                          className={`text-left bg-white rounded-2xl border p-4 transition flex flex-col justify-between shadow-sm ${
                            disabled
                              ? 'opacity-50 cursor-not-allowed border-slate-200'
                              : 'border-slate-200 hover:border-emerald-500 hover:shadow-md'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-semibold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                                {p.category}
                              </span>
                              <h4 className="font-bold text-slate-900 mt-1.5 text-sm">{p.name}</h4>
                              <p className="text-xs text-slate-500">{p.sellingUnit}</p>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${status.color}`}>
                              {p.stock} left
                            </span>
                          </div>
                          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                            <span className="font-bold text-slate-900 text-sm">{formatTZS(p.sellingPrice)}</span>
                            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                              <Plus className="w-3.5 h-3.5" /> Add
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cart Checkout */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col h-fit sticky top-20">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                      <ShoppingCart className="w-4 h-4 text-emerald-600" /> Current Sale
                    </h3>
                    <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                      {cart.reduce((s, i) => s + i.qty, 0)} items
                    </span>
                  </div>

                  <div className="py-4 space-y-3 max-h-64 overflow-y-auto">
                    {cart.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8">Click any product to add it to the cart.</p>
                    ) : (
                      cart.map((item) => (
                        <div key={item.productId} className="flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{item.name}</p>
                            <p className="text-[11px] text-slate-500">{formatTZS(item.unitPrice)} / {item.sellingUnit}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => updateCartQty(item.productId, item.qty - 1)}
                              className="w-6 h-6 rounded-md bg-white border border-slate-200 text-xs font-bold"
                            >
                              -
                            </button>
                            <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
                            <button
                              onClick={() => updateCartQty(item.productId, item.qty + 1)}
                              className="w-6 h-6 rounded-md bg-white border border-slate-200 text-xs font-bold"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-200">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">Customer Name (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g., Mzee Baraka"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">Payment Method</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {['Cash', 'Mobile Money', 'Bank', 'Mixed', 'Credit'].map((method) => (
                          <button
                            key={method}
                            onClick={() => setPaymentMethod(method)}
                            className={`px-2.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
                              paymentMethod === method
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {method === 'Mobile Money' ? <Smartphone className="w-3.5 h-3.5" /> : method === 'Cash' ? <Banknote className="w-3.5 h-3.5" /> : method === 'Bank' ? <Building2 className="w-3.5 h-3.5" /> : <CreditCard className="w-3.5 h-3.5" />}
                            {method}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">Discount (TZS)</label>
                      <input
                        type="number"
                        min="0"
                        value={posDiscount}
                        onChange={(e) => setPosDiscount(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                        placeholder="0"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between text-base font-bold text-slate-900">
                      <span>Total</span>
                      <span className="text-emerald-700">{formatTZS(cartTotal)}</span>
                    </div>

                    <button
                      disabled={cart.length === 0}
                      onClick={handleCompleteSale}
                      className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm shadow-sm transition"
                    >
                      Complete Sale
                    </button>
                  </div>
                </div>
              </div>

              {/* Sales History Ledger */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Recent Sales Ledger</h3>
                  <span className="text-xs text-slate-500">{sales.length} total recorded transactions</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[650px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <th className="px-4 py-3">Receipt #</th>
                        <th className="px-4 py-3">Date & Time</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Payment</th>
                        <th className="px-4 py-3 text-right">Total (TZS)</th>
                        <th className="px-4 py-3 text-right">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {sales.map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">{s.id}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{s.date} • {s.timestamp}</td>
                          <td className="px-4 py-3 text-xs font-medium text-slate-800">{s.customer}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{s.paymentMethod}</td>
                          <td className="px-4 py-3 text-right font-bold text-emerald-700">{formatTZS(s.total)}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => setReceiptModalSale(s)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 3B. DAILY & MONTHLY REPORTS CENTER (mauzo360 Executive Style) */}
          {activeTab === 'reports' && (
            <div className="space-y-5">
              {/* Automated Schedule Banner */}
              <div className="bg-emerald-950 text-white rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-emerald-500/20 rounded-xl text-emerald-400 shrink-0">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">Automated Report Delivery Schedule</h3>
                    <p className="text-xs text-emerald-100/80 mt-0.5">
                      Daily Report sent at <strong>{dailyScheduleTime} EAT</strong> • Monthly Report sent on the <strong>1st of every month at 08:00 AM EAT</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="time"
                    value={dailyScheduleTime}
                    onChange={(e) => setDailyScheduleTime(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-emerald-700 text-xs text-white"
                  />
                  <button
                    onClick={() => setSendReportModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <Send className="w-3.5 h-3.5" /> Simulate Send Report
                  </button>
                </div>
              </div>

              {/* Report Mode & Date Controls */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setReportMode('daily')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                      reportMode === 'daily' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Daily Shop Report
                  </button>
                  <button
                    onClick={() => setReportMode('monthly')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                      reportMode === 'monthly' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Monthly Shop Report
                  </button>

                  {reportMode === 'daily' ? (
                    <select
                      value={selectedDailySource}
                      onChange={(e) => setSelectedDailySource(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                    >
                      <option value="2026-12-24">24 Dec 2026 (Historical Snapshot)</option>
                      <option value="live">Live Today ({getTodayISO()})</option>
                    </select>
                  ) : (
                    <input
                      type="month"
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / PDF
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(buildReportPlainText(activeReportData));
                      showToast('Report text copied to clipboard!');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy Text
                  </button>
                  <button
                    onClick={() =>
                      exportToCSV(`IBUMA_Report_${activeReportData.id}.csv`, [
                        { Section: 'Summary', Metric: 'Total Sales', Value: activeReportData.totalSales },
                        { Section: 'Summary', Metric: 'Net Profit', Value: activeReportData.netProfit },
                        { Section: 'Summary', Metric: 'Cash In Hand', Value: activeReportData.cashInHand },
                        { Section: 'Summary', Metric: 'Total Expenses', Value: activeReportData.totalExpenses },
                        { Section: 'Stocks', Metric: 'Opening Stock', Value: activeReportData.stocks.openingStock },
                        { Section: 'Stocks', Metric: 'Cost of Goods Sold', Value: activeReportData.stocks.costOfGoodsSold },
                        { Section: 'Stocks', Metric: 'Closing Stock', Value: activeReportData.stocks.closingStock }
                      ])
                    }
                    className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-700 flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> CSV
                  </button>
                </div>
              </div>

              {/* EXECUTIVE REPORT CARD (mauzo360 Layout) */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden max-w-4xl mx-auto">
                {/* Report Header */}
                <div className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white px-6 sm:px-8 py-6 text-center">
                  <p className="text-[11px] uppercase tracking-[0.25em] text-emerald-300 font-semibold">
                    IBUMA AGRICULTURAL SOLUTIONS
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">{activeReportData.type}</h2>
                  <p className="text-xs sm:text-sm text-emerald-100 mt-1">
                    {activeReportData.dateLabel} · {activeReportData.businessName}
                  </p>
                </div>

                {/* Top 4 KPI Summary Tiles */}
                <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50">
                  <div className="p-4 sm:p-5 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Sales</p>
                    <p className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">{formatNum(activeReportData.totalSales)}</p>
                  </div>
                  <div className="p-4 sm:p-5 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Net Profit</p>
                    <p className="text-lg sm:text-xl font-extrabold text-emerald-700 mt-1">{formatNum(activeReportData.netProfit)}</p>
                  </div>
                  <div className="p-4 sm:p-5 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Cash In Hand</p>
                    <p className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">{formatNum(activeReportData.cashInHand)}</p>
                  </div>
                  <div className="p-4 sm:p-5 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total Expenses</p>
                    <p className="text-lg sm:text-xl font-extrabold text-rose-600 mt-1">{formatNum(activeReportData.totalExpenses)}</p>
                  </div>
                </div>

                {/* Report Tables */}
                <div className="p-6 sm:p-8 space-y-6 text-sm">
                  {/* Stocks */}
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-emerald-800 border-b-2 border-emerald-600 pb-1.5 mb-2">
                      Stocks
                    </h3>
                    <div className="divide-y divide-slate-100">
                      {[
                        ['Opening stock', activeReportData.stocks.openingStock],
                        ['Cash purchases', activeReportData.stocks.cashPurchases],
                        ['Credit purchases', activeReportData.stocks.creditPurchases],
                        ['Total purchases', activeReportData.stocks.totalPurchases],
                        ['Cost of goods sold', activeReportData.stocks.costOfGoodsSold],
                        ['Closing stock', activeReportData.stocks.closingStock, true]
                      ].map(([label, val, bold]) => (
                        <div key={label} className={`flex justify-between py-2 ${bold ? 'font-bold text-slate-900 bg-slate-50 px-2 rounded-lg' : 'text-slate-700'}`}>
                          <span>{label}</span>
                          <span className="font-mono">{formatNum(val)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Sales */}
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-emerald-800 border-b-2 border-emerald-600 pb-1.5 mb-2">
                      Sales
                    </h3>
                    <div className="divide-y divide-slate-100">
                      {[
                        ['Sales by cash', activeReportData.salesBreakdown.cash],
                        ['Sales by mobile', activeReportData.salesBreakdown.mobile],
                        ['Sales by bank', activeReportData.salesBreakdown.bank],
                        ['Sales Mixed', activeReportData.salesBreakdown.mixed],
                        ['Sales by credit', activeReportData.salesBreakdown.credit],
                        ['Total discounts', activeReportData.salesBreakdown.discounts],
                        ['Total sales', activeReportData.salesBreakdown.totalSales, true]
                      ].map(([label, val, bold]) => (
                        <div key={label} className={`flex justify-between py-2 ${bold ? 'font-bold text-emerald-800 bg-emerald-50 px-2 rounded-lg' : 'text-slate-700'}`}>
                          <span>{label}</span>
                          <span className="font-mono">{formatNum(val)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Overview */}
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-emerald-800 border-b-2 border-emerald-600 pb-1.5 mb-2">
                      Overview
                    </h3>
                    <div className="divide-y divide-slate-100">
                      {[
                        ['Debt collection', activeReportData.overview.debtCollection],
                        ['Total cash in hand', activeReportData.overview.totalCashInHand],
                        ['Total expenses', activeReportData.overview.totalExpenses],
                        ['Gross profit (sales − cost of goods)', activeReportData.overview.grossProfit],
                        ['Net profit (gross profit − expenses)', activeReportData.overview.netProfit, true]
                      ].map(([label, val, bold]) => (
                        <div key={label} className={`flex justify-between py-2 ${bold ? 'font-bold text-slate-900 bg-slate-50 px-2 rounded-lg' : 'text-slate-700'}`}>
                          <span>{label}</span>
                          <span className="font-mono">{formatNum(val)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shop Stock As Of Today */}
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-emerald-800 border-b-2 border-emerald-600 pb-1.5 mb-2">
                      Shop Stock As Of Today
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center pt-1">
                      {[
                        ['Items disposed today', activeReportData.shopStock.disposedToday],
                        ['Items running out', activeReportData.shopStock.runningOut],
                        ['Items about to expire', activeReportData.shopStock.aboutToExpire],
                        ['Items finished', activeReportData.shopStock.finished],
                        ['Items expired', activeReportData.shopStock.expired]
                      ].map(([label, val]) => (
                        <div key={label} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                          <p className="text-lg font-extrabold text-slate-900">{val}</p>
                          <p className="text-[10px] font-semibold text-slate-500 mt-0.5 leading-tight">{label}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations & Advice */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-600" /> Recommendations & advice
                    </h4>
                    <p className="text-sm text-emerald-950 font-medium mt-1.5">
                      {activeReportData.advice}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="pt-4 border-t border-slate-200 text-center text-[11px] text-slate-500 space-y-1">
                    <p className="font-semibold text-slate-700">We are deeply grateful for the bond we share!</p>
                    <p>© 2026 IBUMA AGRICULTURAL SOLUTIONS. All rights reserved.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3C. PURCHASES & EXPENSES */}
          {activeTab === 'expenses' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Log Expense */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-rose-600" /> Log Daily Expense
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!expenseForm.amount) return;
                    setExpenses((prev) => [{ ...expenseForm, id: `EXP-${Date.now()}`, amount: Number(expenseForm.amount) }, ...prev]);
                    setExpenseForm({ description: '', category: 'Transport & Fuel', amount: '', date: getTodayISO() });
                    showToast('Expense recorded! Reports updated.');
                  }}
                  className="space-y-3 text-xs"
                >
                  <input
                    required
                    placeholder="Description (e.g., Fuel for delivery)"
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                  <input
                    required
                    type="number"
                    placeholder="Amount (TZS)"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold">
                    Record Expense
                  </button>
                </form>
                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs max-h-48 overflow-y-auto">
                  {expenses.map((ex) => (
                    <div key={ex.id} className="flex justify-between py-1">
                      <span className="text-slate-700 truncate pr-2">{ex.description}</span>
                      <span className="font-bold text-rose-600 shrink-0">{formatNum(ex.amount)}</span>
                    </div>
                  ))}
                  {expenses.length === 0 && <p className="text-slate-400">No expenses logged yet.</p>}
                </div>
              </div>

              {/* Log Purchase */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-600" /> Log Stock Purchase
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!purchaseForm.amount) return;
                    setPurchasesLog((prev) => [{ ...purchaseForm, id: `PUR-${Date.now()}`, amount: Number(purchaseForm.amount) }, ...prev]);
                    setPurchaseForm({ description: '', supplier: 'Yara Tanzania Ltd', type: 'Cash', amount: '', date: getTodayISO() });
                    showToast('Purchase logged! Reports updated.');
                  }}
                  className="space-y-3 text-xs"
                >
                  <input
                    required
                    placeholder="Description (e.g., 20 bags DAP)"
                    value={purchaseForm.description}
                    onChange={(e) => setPurchaseForm({ ...purchaseForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={purchaseForm.type}
                      onChange={(e) => setPurchaseForm({ ...purchaseForm, type: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="Cash">Cash</option>
                      <option value="Credit">Credit</option>
                    </select>
                    <input
                      required
                      type="number"
                      placeholder="Amount (TZS)"
                      value={purchaseForm.amount}
                      onChange={(e) => setPurchaseForm({ ...purchaseForm, amount: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-200"
                    />
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                    Record Purchase
                  </button>
                </form>
                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs max-h-48 overflow-y-auto">
                  {purchasesLog.map((pu) => (
                    <div key={pu.id} className="flex justify-between py-1">
                      <span className="text-slate-700 truncate pr-2">{pu.description} ({pu.type})</span>
                      <span className="font-bold text-slate-900 shrink-0">{formatNum(pu.amount)}</span>
                    </div>
                  ))}
                  {purchasesLog.length === 0 && <p className="text-slate-400">No purchases logged yet.</p>}
                </div>
              </div>

              {/* Log Debt Collection */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-blue-600" /> Log Debt Collection
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!debtForm.amount) return;
                    setDebtCollections((prev) => [{ ...debtForm, id: `DBT-${Date.now()}`, amount: Number(debtForm.amount) }, ...prev]);
                    setDebtForm({ customer: '', amount: '', date: getTodayISO() });
                    showToast('Debt collection recorded!');
                  }}
                  className="space-y-3 text-xs"
                >
                  <input
                    required
                    placeholder="Customer / Cooperative"
                    value={debtForm.customer}
                    onChange={(e) => setDebtForm({ ...debtForm, customer: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                  <input
                    required
                    type="number"
                    placeholder="Amount Collected (TZS)"
                    value={debtForm.amount}
                    onChange={(e) => setDebtForm({ ...debtForm, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold">
                    Record Collection
                  </button>
                </form>
                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs max-h-48 overflow-y-auto">
                  {debtCollections.map((d) => (
                    <div key={d.id} className="flex justify-between py-1">
                      <span className="text-slate-700 truncate pr-2">{d.customer}</span>
                      <span className="font-bold text-blue-700 shrink-0">{formatNum(d.amount)}</span>
                    </div>
                  ))}
                  {debtCollections.length === 0 && <p className="text-slate-400">No debt collections yet.</p>}
                </div>
              </div>
            </div>
          )}

          {/* 4. AI AGENT CONTROL CENTER */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              {/* 4 Specialized AI Agents Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Expiry & Safety Agent */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-red-100 text-red-700">
                          <ShieldAlert className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">Expiry & Safety Agent</h3>
                          <p className="text-[11px] text-slate-500">Live batch expiration scanner</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700">
                        {metrics.expiredItems.length + metrics.expiringSoonItems.length} Flagged
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      {metrics.expiredItems.map((p) => (
                        <div key={p.id} className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-900">
                          <strong>EXPIRED:</strong> {p.name} ({p.expiryDate}) — Quarantine immediately!
                        </div>
                      ))}
                      {metrics.expiringSoonItems.map((p) => (
                        <div key={p.id} className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                          <strong>EXPIRING IN {getDaysUntilExpiry(p.expiryDate)}d:</strong> {p.name} ({p.stock} left) — Suggest 15% promo markdown.
                        </div>
                      ))}
                      {metrics.expiredItems.length === 0 && metrics.expiringSoonItems.length === 0 && (
                        <p className="text-emerald-600 font-medium">All tracked batches are safely within expiry limits.</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Replenishment & Reorder Agent */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-orange-100 text-orange-700">
                          <RefreshCw className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm">Replenishment & Reorder Agent</h3>
                          <p className="text-[11px] text-slate-500">Auto PO builder from low stock</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-700">
                        {metrics.lowOrOutItems.length + metrics.exactMinItems.length} Alerts
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs max-h-36 overflow-y-auto">
                      {[...metrics.lowOrOutItems, ...metrics.exactMinItems].map((p) => (
                        <div key={p.id} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200">
                          <span className="font-medium text-slate-800">{p.name}</span>
                          <span className="font-bold text-orange-600">{p.stock} / {p.minReorder}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => createPOFromLowStock()}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                    >
                      Generate POs from Low Stock
                    </button>
                  </div>
                </div>

                {/* Sales & Profit Analyst Agent */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Sales & Profit Analyst Agent</h3>
                      <p className="text-[11px] text-slate-500">Margin & top category insights</p>
                    </div>
                  </div>
                  <div className="text-xs space-y-2 text-slate-700">
                    <p>
                      • <strong>Top Category:</strong> {categoryStats[0]?.category} generating <strong>{formatTZS(categoryStats[0]?.revenue)}</strong> in revenue.
                    </p>
                    <p>
                      • <strong>Total Retail Potential:</strong> {formatTZS(metrics.totalRetailValue)} (Projected margin: <strong>{formatTZS(metrics.totalRetailValue - metrics.totalInventoryValue)}</strong>).
                    </p>
                    <p>
                      • <strong>Today's Performance:</strong> {metrics.todaySalesCount} transactions totaling {formatTZS(metrics.todayRevenue)}.
                    </p>
                  </div>
                </div>

                {/* Data Integrity / Audit Agent */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">Data Integrity / Audit Agent</h3>
                        <p className="text-[11px] text-slate-500">Detects missing batch, expiry & supplier</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700">
                      {metrics.auditIssues.length} Issues
                    </span>
                  </div>
                  <div className="space-y-2 text-xs">
                    {metrics.auditIssues.map((p) => (
                      <div key={p.id} className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 flex items-center justify-between">
                        <span>
                          <strong>{p.name}:</strong> Missing {!p.sku ? 'SKU ' : ''}{p.category !== 'Tools' && !p.expiryDate ? 'Expiry ' : ''}{!p.supplier ? 'Supplier' : ''}
                        </span>
                        <button
                          onClick={() => openEditProductModal(p)}
                          className="text-indigo-700 font-bold underline ml-2 shrink-0"
                        >
                          Fix
                        </button>
                      </div>
                    ))}
                    {metrics.auditIssues.length === 0 && (
                      <p className="text-emerald-600 font-medium">All records pass data integrity checks!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Interactive AI Chat Assistant */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[420px]">
                <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Bot className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h3 className="font-bold text-sm">Live Agrovet AI Assistant</h3>
                      <p className="text-[11px] text-slate-400">Queries your real-time inventory, sales & expiry data</p>
                    </div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
                  {chatMessages.map((m, idx) => (
                    <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm whitespace-pre-line shadow-sm ${
                          m.role === 'user'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-800'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <div className="p-3 bg-white border-t border-slate-200 space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'What should I reorder today?',
                      'Which vet medicines expire soon?',
                      "Summarize today's sales",
                      'Run a data integrity audit'
                    ].map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => handleSendChat(prompt)}
                        className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 font-medium transition"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendChat();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Ask the AI agents anything about your shop..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center gap-1.5 transition"
                    >
                      <Send className="w-4 h-4" /> Send
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* 6. ADMIN CONTROL PANEL */}
          {activeTab === 'admin' && currentUser?.role === 'Admin' && (
            <div className="space-y-6">
              {/* Summary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Total Users</p>
                    <p className="text-2xl font-bold text-slate-900">{users.length}</p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-blue-50 text-blue-700">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Active Accounts</p>
                    <p className="text-2xl font-bold text-slate-900">{users.filter((u) => u.status === 'Active').length}</p>
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-slate-100 text-slate-700">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-500">Audit Events</p>
                    <p className="text-2xl font-bold text-slate-900">{auditLogs.length}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Create New User Form */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm h-fit">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 mb-4">
                    <UserPlus className="w-4 h-4 text-emerald-600" /> Add Staff Account
                  </h3>
                  <form onSubmit={handleAddUser} className="space-y-3 text-xs">
                    <div>
                      <label className="font-semibold text-slate-600">Full Name</label>
                      <input
                        required
                        placeholder="e.g., Baraka Mwenda"
                        value={newUserForm.name}
                        onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600">Login Email</label>
                      <input
                        required
                        type="email"
                        placeholder="baraka@ibuma.co.tz"
                        value={newUserForm.email}
                        onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600">Initial Password</label>
                      <input
                        required
                        type="text"
                        placeholder="Set password"
                        value={newUserForm.password}
                        onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-600">Role</label>
                      <select
                        value={newUserForm.role}
                        onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                        className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-white"
                      >
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                        <option value="Cashier">Cashier</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition"
                    >
                      Create User Credentials
                    </button>
                  </form>
                </div>

                {/* User Management Table */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200">
                    <h3 className="font-bold text-slate-900 text-sm">Authorized Users & Credentials</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[560px]">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                          <th className="px-4 py-3">User</th>
                          <th className="px-4 py-3">Role</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Last Login</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {users.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3">
                              <div className="font-bold text-slate-900">{u.name}</div>
                              <div className="text-slate-500 font-mono text-[11px]">{u.email}</div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">{u.role}</span>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                  u.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                                }`}
                              >
                                {u.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-500">{u.lastLogin}</td>
                            <td className="px-4 py-3 text-right space-x-1.5">
                              <button
                                onClick={() => handleToggleUserStatus(u.id)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-700 font-semibold"
                              >
                                {u.status === 'Active' ? 'Suspend' : 'Activate'}
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u.id, u.email)}
                                className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* System Audit Log */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-600" /> Security & Activity Audit Log
                  </h3>
                  <span className="text-xs text-slate-500">Latest {auditLogs.length} events</span>
                </div>
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 hover:bg-slate-50">
                      <div>
                        <span className="font-semibold text-slate-900">{log.action}</span>
                        <span className="text-slate-500 ml-2 font-mono text-[11px]">by {log.user}</span>
                      </div>
                      <span className="text-slate-400 shrink-0">{log.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODAL: ADD / EDIT PRODUCT */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-lg text-slate-900">
                {editingProduct ? 'Edit Product' : 'Add New Agrovet Product'}
              </h3>
              <button onClick={() => setProductModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Product Name *</label>
                  <input
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">SKU / Batch #</label>
                  <input
                    value={formState.sku}
                    onChange={(e) => setFormState({ ...formState, sku: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Category</label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Selling Unit</label>
                  <input
                    value={formState.sellingUnit}
                    onChange={(e) => setFormState({ ...formState, sellingUnit: e.target.value, packUnit: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Current Stock</label>
                  <input
                    type="number"
                    value={formState.stock}
                    onChange={(e) => setFormState({ ...formState, stock: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Min Reorder Level</label>
                  <input
                    type="number"
                    value={formState.minReorder}
                    onChange={(e) => setFormState({ ...formState, minReorder: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Buying Price (TZS)</label>
                  <input
                    type="number"
                    value={formState.buyingPrice}
                    onChange={(e) => setFormState({ ...formState, buyingPrice: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Selling Price (TZS)</label>
                  <input
                    type="number"
                    value={formState.sellingPrice}
                    onChange={(e) => setFormState({ ...formState, sellingPrice: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Expiry Date</label>
                  <input
                    type="date"
                    value={formState.expiryDate}
                    onChange={(e) => setFormState({ ...formState, expiryDate: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Supplier</label>
                  <input
                    list="supplier-options"
                    value={formState.supplier}
                    onChange={(e) => setFormState({ ...formState, supplier: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200"
                  />
                  <datalist id="supplier-options">
                    {suppliers.map((s) => <option key={s.id} value={s.name} />)}
                  </datalist>
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESTOCK / ADJUST */}
      {restockProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <h3 className="font-bold text-slate-900">Restock / Adjust Stock</h3>
            <p className="text-xs text-slate-500 mt-1">{restockProduct.name} (Current: {restockProduct.stock})</p>
            <input
              type="number"
              value={restockQty}
              onChange={(e) => setRestockQty(e.target.value)}
              className="w-full mt-4 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
            />
            <p className="text-[11px] text-slate-400 mt-1">Use positive numbers to add stock, negative to deduct.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setRestockProduct(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold">
                Cancel
              </button>
              <button onClick={handleConfirmRestock} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
                Apply Adjustment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RECEIPT */}
      {receiptModalSale && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="text-center border-b border-dashed border-slate-300 pb-3">
              <h3 className="font-bold text-slate-900">IBUMA AGRICULTURAL SOLUTIONS</h3>
              <p className="text-xs text-slate-500">Kiteto, Tanzania • Sales Receipt</p>
              <p className="text-xs font-mono mt-1">{receiptModalSale.id} • {receiptModalSale.date}</p>
            </div>
            <div className="py-3 text-xs space-y-1.5 border-b border-dashed border-slate-300">
              <p><strong>Customer:</strong> {receiptModalSale.customer}</p>
              <p><strong>Payment:</strong> {receiptModalSale.paymentMethod}</p>
              <div className="pt-2 space-y-1">
                {receiptModalSale.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{it.name} × {it.qty}</span>
                    <span>{formatTZS(it.qty * it.unitPrice)}</span>
                  </div>
                ))}
              </div>
              {receiptModalSale.discount > 0 && (
                <div className="flex justify-between text-rose-600 pt-1">
                  <span>Discount</span>
                  <span>-{formatTZS(receiptModalSale.discount)}</span>
                </div>
              )}
            </div>
            <div className="py-3 flex justify-between font-bold text-sm">
              <span>TOTAL PAID</span>
              <span className="text-emerald-700">{formatTZS(receiptModalSale.total)}</span>
            </div>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
              <button
                onClick={() => setReceiptModalSale(null)}
                className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SIMULATE SEND REPORT (EMAIL / WHATSAPP) */}
      {sendReportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Send {activeReportData.type}</h3>
              <button onClick={() => setSendReportModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setReportChannel('email');
                  setReportRecipient('director@ibuma-agri.co.tz');
                }}
                className={`py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                  reportChannel === 'email' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'border-slate-200 text-slate-600'
                }`}
              >
                <Mail className="w-4 h-4" /> Email
              </button>
              <button
                onClick={() => {
                  setReportChannel('whatsapp');
                  setReportRecipient('+255 754 000 000');
                }}
                className={`py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                  reportChannel === 'whatsapp' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'border-slate-200 text-slate-600'
                }`}
              >
                <MessageSquare className="w-4 h-4" /> WhatsApp
              </button>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">
                {reportChannel === 'email' ? 'Recipient Email' : 'WhatsApp Number'}
              </label>
              <input
                value={reportRecipient}
                onChange={(e) => setReportRecipient(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-700 max-h-40 overflow-y-auto whitespace-pre-line">
              {buildReportPlainText(activeReportData)}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSendReportModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  showToast(`${activeReportData.type} sent via ${reportChannel.toUpperCase()} to ${reportRecipient}!`);
                  setSendReportModalOpen(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Send Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```
