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
  Send,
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
  Receipt,
  Wallet,
  Building2,
  Mail,
  MessageSquare,
  Bell,
  ShieldCheck,
  ShieldAlert,
  Eye,
  EyeOff,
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

// --- SUPABASE CLIENT RESOLVER ---
const getSupabaseClient = () => {
  if (typeof window !== 'undefined') {
    if (window.__SUPABASE_CLIENT__) return window.__SUPABASE_CLIENT__;
    if (window.supabaseClient) return window.supabaseClient;
  }
  return null;
};

const syncInsert = async (table, row, onError) => {
  const db = getSupabaseClient();
  if (!db) return;
  const { error } = await db.from(table).insert([row]);
  if (error && onError) onError(error.message);
};

const mapProductRow = (row) => ({
  id: row.id,
  sku: row.sku || '',
  name: row.name,
  category: row.category || 'Seeds',
  packUnit: row.pack_unit || row.selling_unit || 'Piece',
  sellingUnit: row.selling_unit || row.pack_unit || 'Piece',
  stock: Number(row.stock ?? 0),
  minReorder: Number(row.min_reorder ?? 5),
  buyingPrice: Number(row.buying_price ?? 0),
  sellingPrice: Number(row.selling_price ?? 0),
  expiryDate: row.expiry_date || '',
  supplier: row.supplier || ''
});

const mapSaleRow = (row) => ({
  id: row.id,
  date: row.date || '',
  timestamp: row.timestamp || '--:--',
  created_at: row.created_at || '',
  customer: row.customer || 'Walk-in Farmer',
  paymentMethod: row.payment_method || row.paymentMethod || 'Cash',
  items: Array.isArray(row.items) ? row.items : [],
  subtotal: Number(row.subtotal ?? row.total ?? 0),
  discount: Number(row.discount ?? 0),
  total: Number(row.total ?? 0),
  profit: Number(row.profit ?? 0)
});

// --- UTILITY FUNCTIONS ---
const formatNum = (amount, decimals = 2) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return decimals === 2 ? '0.00' : '0';
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};

const formatTZS = (amount, decimals = 2) => `TZS ${formatNum(amount, decimals)}`;

const getDaysUntilExpiry = (expiryDateStr) => {
  if (!expiryDateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(expiryDateStr);
  if (Number.isNaN(exp.getTime())) return null;
  exp.setHours(0, 0, 0, 0);
  return Math.ceil((exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

const getTodayISO = () => new Date().toISOString().split('T')[0];

const getNowTimeLabel = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const getOffsetDateISO = (daysOffset) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
};

const clearAuthStorageKeys = () => {
  try {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('sb-') || key === 'ibuma_current_user_v1') {
        localStorage.removeItem(key);
      }
    });
  } catch {
    // Ignore storage errors
  }
};

const exportToCSV = (filename, rows) => {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => JSON.stringify(row[h] === null || row[h] === undefined ? '' : String(row[h])))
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
  URL.revokeObjectURL(url);
};

// --- INITIAL TANZANIAN AGROVET SEED DATA ---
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
  { id: 'SUP-01', name: 'Yara Tanzania Ltd', categories: 'Fertilizers, Foliar Feeds', contactPerson: 'Juma Mwakalinga', phone: '+255 754 200 101', location: 'Dar es Salaam' },
  { id: 'SUP-02', name: 'Bayer East Africa Ltd', categories: 'Seeds, Crop Protection', contactPerson: 'Neema Massawe', phone: '+255 767 330 220', location: 'Arusha' },
  { id: 'SUP-03', name: 'Twiga Chemical Industries', categories: 'Vet Medicines, Vaccines, Acaricides', contactPerson: 'Dr. Hassan Bakari', phone: '+255 713 445 889', location: 'Morogoro / DSM' },
  { id: 'SUP-04', name: 'Balton Tanzania Ltd', categories: 'Pesticides, Sprayers, Irrigation', contactPerson: 'Grace Mollel', phone: '+255 784 990 123', location: 'Arusha' },
  { id: 'SUP-05', name: 'Silverlands Tanzania', categories: 'Animal Feeds, Chicks', contactPerson: 'Emmanuel Kileo', phone: '+255 755 612 340', location: 'Iringa / Morogoro' }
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
  totalSales: 2588000.0,
  netProfit: 481402.0,
  cashInHand: 2588000.0,
  totalExpenses: 0.0,
  stocks: {
    openingStock: 196220276.0,
    cashPurchases: 0.0,
    creditPurchases: 0.0,
    totalPurchases: 0.0,
    costOfGoodsSold: 2106598.0,
    closingStock: 192628188.0
  },
  salesBreakdown: {
    cash: 2631000.0,
    mobile: 0.0,
    bank: 0.0,
    mixed: 0.0,
    credit: 0.0,
    discounts: 43000.0,
    totalSales: 2588000.0
  },
  overview: {
    debtCollection: 0,
    totalCashInHand: 2588000.0,
    totalExpenses: 0.0,
    grossProfit: 481402.0,
    netProfit: 481402.0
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
  { id: 'USR-01', name: 'Ibuma Director (Admin)', email: 'admin@ibuma.co.tz', role: 'Admin', status: 'Active', lastLogin: '2026-12-26 01:00 AM' },
  { id: 'USR-02', name: 'Juma Store Manager', email: 'manager@ibuma.co.tz', role: 'Manager', status: 'Active', lastLogin: '2026-12-25 06:45 PM' },
  { id: 'USR-03', name: 'Amina POS Cashier', email: 'cashier@ibuma.co.tz', role: 'Cashier', status: 'Active', lastLogin: '2026-12-25 05:20 PM' }
];

const INITIAL_AUDIT_LOGS = [
  { id: 'AUD-101', time: '2026-12-26 01:00 AM', user: 'admin@ibuma.co.tz', action: 'System initialized for IBUMA AGRICULTURAL SOLUTIONS' }
];

const SAVED_LOGIN_KEY = 'ibuma_saved_login_v1';

export default function App() {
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

  // Auth UI state ('login' | 'signup' | 'forgot' | 'reset')
  const [authMode, setAuthMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem(SAVED_LOGIN_KEY))?.remember);
    } catch {
      return false;
    }
  });
  const [loginEmail, setLoginEmail] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SAVED_LOGIN_KEY))?.email || '';
    } catch {
      return '';
    }
  });
  const [loginPassword, setLoginPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState('');
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', role: 'Cashier' });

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
  const [suppliers] = useState(INITIAL_SUPPLIERS);
  const [purchaseOrders, setPurchaseOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('agrovet_pos_v1');
      return saved ? JSON.parse(saved) : INITIAL_POS;
    } catch {
      return INITIAL_POS;
    }
  });
  const [expenses, setExpenses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ibuma_expenses_v1')) || [];
    } catch {
      return [];
    }
  });
  const [purchasesLog, setPurchasesLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ibuma_purchases_log_v1')) || [];
    } catch {
      return [];
    }
  });
  const [debtCollections, setDebtCollections] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ibuma_debt_collections_v1')) || [];
    } catch {
      return [];
    }
  });

  // Reports Center State
  const [reportMode, setReportMode] = useState('daily');
  const [selectedDailySource, setSelectedDailySource] = useState('2026-12-24');
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [sendReportModalOpen, setSendReportModalOpen] = useState(false);
  const [reportChannel, setReportChannel] = useState('email');
  const [reportRecipient, setReportRecipient] = useState('iddiomary2020@gmail.com');
  const [dailyScheduleTime, setDailyScheduleTime] = useState('20:00');

  // Expenses & Purchases Form State
  const [expenseForm, setExpenseForm] = useState({ description: '', category: 'Transport & Fuel', amount: '', date: getTodayISO() });
  const [purchaseForm, setPurchaseForm] = useState({ description: '', supplier: 'Yara Tanzania Ltd', type: 'Cash', amount: '', date: getTodayISO() });
  const [debtForm, setDebtForm] = useState({ customer: '', amount: '', date: getTodayISO() });

  // Inventory Filter & Modal State
  const [invSearch, setInvSearch] = useState('');
  const [invCategory, setInvCategory] = useState('All');
  const [invStatusFilter, setInvStatusFilter] = useState('All');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [restockProduct, setRestockProduct] = useState(null);
  const [restockQty, setRestockQty] = useState(10);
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
      text: 'Habari! I am the AI Agent Assistant for IBUMA AGRICULTURAL SOLUTIONS. Ask me anything like "What should I reorder today?", "Which vet medicines expire soon?", "Summarize today\'s sales", or "Run a data integrity audit".'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const chatEndRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Sync state to localStorage cache
  useEffect(() => {
    localStorage.setItem('agrovet_products_v1', JSON.stringify(products));
    localStorage.setItem('agrovet_sales_v1', JSON.stringify(sales));
    localStorage.setItem('agrovet_pos_v1', JSON.stringify(purchaseOrders));
    localStorage.setItem('ibuma_expenses_v1', JSON.stringify(expenses));
    localStorage.setItem('ibuma_purchases_log_v1', JSON.stringify(purchasesLog));
    localStorage.setItem('ibuma_debt_collections_v1', JSON.stringify(debtCollections));
    localStorage.setItem('ibuma_users_v1', JSON.stringify(users));
    localStorage.setItem('ibuma_audit_logs_v1', JSON.stringify(auditLogs));
    if (currentUser) {
      localStorage.setItem('ibuma_current_user_v1', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('ibuma_current_user_v1');
    }
  }, [products, sales, purchaseOrders, expenses, purchasesLog, debtCollections, users, auditLogs, currentUser]);

  // Listen for Supabase Auth, fetch all tables, and subscribe to Realtime product updates
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('mode=reset')) {
      setAuthMode('reset');
    }

    const db = getSupabaseClient();
    if (!db) return;

    let cancelled = false;
    const { data: authSub } = db.auth?.onAuthStateChange?.((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset');
        setSignupSuccess('Set your new password below.');
        setLoginError('');
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setShowPassword(false);
      } else if (session?.user) {
        const u = session.user;
        setCurrentUser({
          id: u.id,
          name: u.user_metadata?.name || u.email?.split('@')[0] || 'Staff',
          email: u.email,
          role: u.user_metadata?.role || 'Cashier',
          status: 'Active',
          lastLogin: new Date().toLocaleString()
        });
      }
    }) || {};

    (async () => {
      try {
        const [prodRes, salesRes, expRes, purRes, debtRes] = await Promise.all([
          db.from('products').select('*').order('created_at', { ascending: false }),
          db.from('sales').select('*').order('created_at', { ascending: false }).limit(200),
          db.from('expenses').select('*').order('created_at', { ascending: false }).limit(200),
          db.from('purchases_log').select('*').order('created_at', { ascending: false }).limit(200),
          db.from('debt_collections').select('*').order('created_at', { ascending: false }).limit(200)
        ]);
        if (!cancelled) {
          if (!prodRes.error && Array.isArray(prodRes.data) && prodRes.data.length > 0) {
            setProducts(prodRes.data.map(mapProductRow));
          }
          if (!salesRes.error && Array.isArray(salesRes.data) && salesRes.data.length > 0) {
            setSales(salesRes.data.map(mapSaleRow));
          }
          if (!expRes.error && Array.isArray(expRes.data) && expRes.data.length > 0) {
            setExpenses(expRes.data);
          }
          if (!purRes.error && Array.isArray(purRes.data) && purRes.data.length > 0) {
            setPurchasesLog(purRes.data);
          }
          if (!debtRes.error && Array.isArray(debtRes.data) && debtRes.data.length > 0) {
            setDebtCollections(debtRes.data);
          }
        }
      } catch {
        // Keep local cache if offline
      }
    })();

    const channel = db
      .channel('shared-products-sync')
      ?.on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const incoming = mapProductRow(payload.new);
            setProducts((prev) => (prev.some((p) => p.id === incoming.id) ? prev : [incoming, ...prev]));
          } else if (payload.eventType === 'UPDATE') {
            const updated = mapProductRow(payload.new);
            setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
          } else if (payload.eventType === 'DELETE') {
            setProducts((prev) => prev.filter((p) => p.id !== payload.old?.id));
          }
        }
      )
      ?.subscribe();

    return () => {
      cancelled = true;
      authSub?.subscription?.unsubscribe?.();
      if (channel) db.removeChannel?.(channel);
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const addAuditLog = (action, actorEmail) => {
    const nowStr = new Date().toLocaleString([], { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    setAuditLogs((prev) => [
      { id: 'AUD-' + Math.floor(100 + Math.random() * 900), time: nowStr, user: actorEmail || currentUser?.email || 'system', action },
      ...prev.slice(0, 49)
    ]);
  };

  const persistRememberedEmail = (email) => {
    try {
      if (rememberMe && email) {
        localStorage.setItem(SAVED_LOGIN_KEY, JSON.stringify({ email, remember: true }));
      } else {
        localStorage.removeItem(SAVED_LOGIN_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSignupSuccess('');
    setAuthLoading(true);
    const emailClean = loginEmail.trim().toLowerCase();

    try {
      const db = getSupabaseClient();
      if (db?.auth) {
        const { data, error } = await db.auth.signInWithPassword({
          email: emailClean,
          password: loginPassword
        });
        if (error) {
          setLoginError(error.message || 'Invalid email or password.');
          return;
        }
        persistRememberedEmail(emailClean);
        const u = data.user;
        const loggedUser = {
          id: u.id,
          name: u.user_metadata?.name || emailClean.split('@')[0],
          email: u.email,
          role: u.user_metadata?.role || 'Cashier',
          status: 'Active',
          lastLogin: new Date().toLocaleString()
        };
        setCurrentUser(loggedUser);
        addAuditLog(`Logged in via Supabase Auth (${loggedUser.role})`, loggedUser.email);
        setLoginPassword('');
        setShowPassword(false);
        setActiveTab('dashboard');
        return;
      }

      const found = users.find((u) => u.email.toLowerCase() === emailClean);
      if (!found) {
        setLoginError('No account found with that email. Please create an account first.');
        return;
      }
      if (found.status !== 'Active') {
        setLoginError('This account is suspended. Contact an Administrator.');
        return;
      }
      persistRememberedEmail(emailClean);
      const updatedUser = { ...found, lastLogin: new Date().toLocaleString() };
      setUsers((prev) => prev.map((u) => (u.id === found.id ? updatedUser : u)));
      setCurrentUser(updatedUser);
      addAuditLog(`Logged into portal (${found.role})`, found.email);
      setLoginPassword('');
      setShowPassword(false);
      setActiveTab('dashboard');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSignupSuccess('');
    const cleanName = signupForm.name.trim();
    const cleanEmail = signupForm.email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !signupForm.password) {
      setLoginError('Please fill in all required fields.');
      return;
    }
    if (signupForm.password.length < 6) {
      setLoginError('Password must be at least 6 characters long.');
      return;
    }
    if (signupForm.password !== signupForm.confirmPassword) {
      setLoginError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const db = getSupabaseClient();
      if (db?.auth) {
        const { error } = await db.auth.signUp({
          email: cleanEmail,
          password: signupForm.password,
          options: {
            data: { name: cleanName, role: 'Cashier' },
            emailRedirectTo: `${window.location.origin}/`
          }
        });
        if (error) {
          setLoginError(error.message || 'Could not create account.');
          return;
        }
        setSignupForm({ name: '', email: '', password: '', confirmPassword: '' });
        setShowPassword(false);
        setAuthMode('login');
        setLoginEmail(cleanEmail);
        setSignupSuccess('Account created! Check your email and click the confirmation link before signing in.');
        return;
      }

      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        setLoginError('An account with this email already exists. Please sign in.');
        return;
      }
      const newUser = {
        id: 'USR-' + Math.floor(10 + Math.random() * 89),
        name: cleanName,
        email: cleanEmail,
        role: 'Cashier',
        status: 'Active',
        lastLogin: new Date().toLocaleString()
      };
      setUsers((prev) => [...prev, newUser]);
      setCurrentUser(newUser);
      addAuditLog(`Self-registered new account: ${newUser.email} (Cashier)`, newUser.email);
      setSignupForm({ name: '', email: '', password: '', confirmPassword: '' });
      setShowPassword(false);
      setActiveTab('dashboard');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSignupSuccess('');
    const emailClean = loginEmail.trim().toLowerCase();
    if (!emailClean) {
      setLoginError('Please enter your email address.');
      return;
    }
    const db = getSupabaseClient();
    if (!db?.auth) {
      setLoginError('Supabase Auth is not connected in this build.');
      return;
    }
    setAuthLoading(true);
    try {
      const { error } = await db.auth.resetPasswordForEmail(emailClean, {
        redirectTo: `${window.location.origin}/?mode=reset`
      });
      if (error) {
        setLoginError(error.message || 'Could not send reset link.');
        return;
      }
      setSignupSuccess('Password reset link sent! Check your inbox and spam folder.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSignupSuccess('');
    if (newPassword.length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setLoginError('Passwords do not match.');
      return;
    }
    const db = getSupabaseClient();
    if (!db?.auth) {
      setLoginError('Supabase Auth is not connected.');
      return;
    }
    setAuthLoading(true);
    try {
      const { error } = await db.auth.updateUser({ password: newPassword });
      if (error) {
        setLoginError(error.message || 'Could not update password.');
        return;
      }
      setNewPassword('');
      setConfirmNewPassword('');
      setShowPassword(false);
      window.history.replaceState({}, document.title, window.location.pathname);
      setAuthMode('login');
      setSignupSuccess('Password updated! You can now sign in with your new password.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (currentUser) addAuditLog('Logged out of portal', currentUser.email);
    const db = getSupabaseClient();
    try {
      if (db?.auth) {
        await db.auth.signOut({ scope: 'local' });
      }
    } catch {
      // Fall through to local cleanup
    } finally {
      clearAuthStorageKeys();
      setCurrentUser(null);
      setShowPassword(false);
      setAuthMode('login');
      setMobileMenuOpen(false);
    }
  };

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUserForm.name.trim() || !newUserForm.email.trim()) return;
    const emailClean = newUserForm.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === emailClean)) {
      showToast('A user with this email already exists.', 'error');
      return;
    }
    const created = {
      id: 'USR-' + Math.floor(10 + Math.random() * 89),
      name: newUserForm.name.trim(),
      email: emailClean,
      role: newUserForm.role,
      status: 'Active',
      lastLogin: 'Never'
    };
    setUsers((prev) => [...prev, created]);
    addAuditLog(`Created user account: ${created.email} (${created.role})`);
    setNewUserForm({ name: '', email: '', role: 'Cashier' });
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

  const getProductStatus = (p) => {
    const days = p.category !== 'Tools' && p.expiryDate ? getDaysUntilExpiry(p.expiryDate) : null;
    if (days !== null && days < 0) return { code: 'EXPIRED', label: 'Expired', color: 'bg-red-100 text-red-700 border-red-200' };
    if (p.stock <= 0) return { code: 'OUT', label: 'Out of Stock', color: 'bg-rose-100 text-rose-700 border-rose-200' };
    if (days !== null && days <= 60) return { code: 'EXPIRING', label: `Expiring (${days}d)`, color: 'bg-amber-100 text-amber-800 border-amber-200' };
    if (p.stock < p.minReorder) return { code: 'LOW', label: 'Low Stock', color: 'bg-orange-100 text-orange-700 border-orange-200' };
    if (p.stock === p.minReorder) return { code: 'EXACT_MIN', label: 'At Minimum', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' };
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
      return d !== null && d >= 0 && d <= 60;
    });
    const lowOrOutItems = products.filter((p) => p.stock < p.minReorder);
    const exactMinItems = products.filter((p) => p.stock === p.minReorder);
    const auditIssues = products.filter((p) => !p.sku || (p.category !== 'Tools' && !p.expiryDate) || !p.supplier);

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

  const openEditProductModal = (prod) => {
    setEditingProduct(prod);
    setFormState({ ...prod });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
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

    const db = getSupabaseClient();
    if (editingProduct) {
      setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? { ...cleanData, id: editingProduct.id } : p)));
      if (db) {
        await db
          .from('products')
          .update({
            sku: cleanData.sku,
            name: cleanData.name,
            category: cleanData.category,
            pack_unit: cleanData.packUnit,
            selling_unit: cleanData.sellingUnit,
            stock: cleanData.stock,
            min_reorder: cleanData.minReorder,
            buying_price: cleanData.buyingPrice,
            selling_price: cleanData.sellingPrice,
            expiry_date: cleanData.expiryDate || null,
            supplier: cleanData.supplier
          })
          .eq('id', editingProduct.id);
      }
      showToast(`Updated "${cleanData.name}"`);
    } else {
      const newId = `PRD-${Math.floor(100 + Math.random() * 900)}`;
      const newItem = { ...cleanData, id: newId };
      setProducts((prev) => [newItem, ...prev]);
      if (db) {
        const { error } = await db.from('products').insert([
          {
            id: newId,
            sku: cleanData.sku || newId,
            name: cleanData.name,
            category: cleanData.category || 'Seeds',
            pack_unit: cleanData.packUnit || 'Piece',
            selling_unit: cleanData.sellingUnit || 'Piece',
            stock: cleanData.stock,
            min_reorder: cleanData.minReorder,
            buying_price: cleanData.buyingPrice,
            selling_price: cleanData.sellingPrice,
            expiry_date: cleanData.expiryDate || null,
            supplier: cleanData.supplier || 'Unassigned'
          }
        ]);
        if (error) showToast(`Saved locally; cloud sync note: ${error.message}`, 'info');
      }
      showToast(`Added "${cleanData.name}" to inventory`);
    }
    setProductModalOpen(false);
  };

  const handleDeleteProduct = async (id, name) => {
    const db = getSupabaseClient();
    if (db) {
      const { error } = await db.from('products').delete().eq('id', id);
      if (error) {
        showToast(`Delete blocked: ${error.message}`, 'error');
        return;
      }
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast(`Deleted "${name}" from inventory`, 'info');
  };

  const handleConfirmRestock = async () => {
    if (!restockProduct) return;
    const qty = Number(restockQty) || 0;
    const nextStock = Math.max(0, restockProduct.stock + qty);

    setProducts((prev) => prev.map((p) => (p.id === restockProduct.id ? { ...p, stock: nextStock } : p)));

    const db = getSupabaseClient();
    if (db) {
      const { error } = await db.from('products').update({ stock: nextStock }).eq('id', restockProduct.id);
      if (error) showToast(`Cloud sync error: ${error.message}`, 'error');
    }

    showToast(`Stock adjusted by ${qty > 0 ? '+' : ''}${qty} for ${restockProduct.name}`);
    setRestockProduct(null);
    setRestockQty(10);
  };

  // POS State & Handlers
  const cartSubtotal = useMemo(() => cart.reduce((sum, c) => sum + c.qty * c.unitPrice, 0), [cart]);
  const cartTotal = useMemo(() => Math.max(0, cartSubtotal - (Number(posDiscount) || 0)), [cartSubtotal, posDiscount]);

  const addToCart = (product) => {
    if (product.stock <= 0) {
      showToast(`${product.name} is out of stock!`, 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          showToast(`Only ${product.stock} ${product.sellingUnit}(s) available`, 'error');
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
        .map((c) => (c.productId === productId ? { ...c, qty: Math.max(0, Math.min(c.maxStock, newQty)) } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;
    const discountVal = Number(posDiscount) || 0;
    const grossProfit = cart.reduce((sum, c) => sum + c.qty * (c.unitPrice - c.buyingPrice), 0);
    const nowIso = new Date().toISOString();
    const saleRecord = {
      id: `SAL-${Math.floor(1000 + Math.random() * 9000)}`,
      date: getTodayISO(),
      timestamp: getNowTimeLabel(),
      created_at: nowIso,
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
      profit: grossProfit - discountVal
    };

    const nextStocks = cart.map((cartItem) => {
      const target = products.find((p) => p.id === cartItem.productId);
      return {
        productId: cartItem.productId,
        nextStock: Math.max(0, (target?.stock ?? 0) - cartItem.qty)
      };
    });

    setProducts((prev) =>
      prev.map((p) => {
        const found = nextStocks.find((n) => n.productId === p.id);
        return found ? { ...p, stock: found.nextStock } : p;
      })
    );

    const db = getSupabaseClient();
    if (db) {
      await Promise.all(
        nextStocks.map(({ productId, nextStock }) =>
          db.from('products').update({ stock: nextStock }).eq('id', productId)
        )
      );
    }

    setSales((prev) => [saleRecord, ...prev]);

    await syncInsert(
      'sales',
      {
        id: saleRecord.id,
        date: saleRecord.date,
        timestamp: saleRecord.timestamp,
        created_at: saleRecord.created_at,
        customer: saleRecord.customer,
        payment_method: saleRecord.paymentMethod,
        items: saleRecord.items,
        subtotal: saleRecord.subtotal,
        discount: saleRecord.discount,
        total: saleRecord.total,
        profit: saleRecord.profit
      },
      (msg) => showToast(`Sales sync error: ${msg}`, 'error')
    );

    setReceiptModalSale(saleRecord);
    setCart([]);
    setPosDiscount(0);
    setCustomerName('');
    showToast(`Sale ${saleRecord.id} completed! Inventory updated.`);
  };

  // Reports Computation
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

    const cashSales = periodSales.filter((s) => s.paymentMethod === 'Cash').reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);
    const mobileSales = periodSales.filter((s) => s.paymentMethod.includes('Mobile')).reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);
    const bankSales = periodSales.filter((s) => s.paymentMethod === 'Bank').reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);
    const mixedSales = periodSales.filter((s) => s.paymentMethod === 'Mixed').reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);
    const creditSales = periodSales.filter((s) => s.paymentMethod.includes('Credit')).reduce((sum, s) => sum + (s.subtotal ?? s.total), 0);

    const totalDiscounts = periodSales.reduce((sum, s) => sum + (s.discount || 0), 0);
    const totalSales = periodSales.reduce((sum, s) => sum + s.total, 0);
    const cogs = periodSales.reduce((sum, s) => sum + s.items.reduce((isum, it) => isum + it.qty * (it.buyingPrice || 0), 0), 0);
    const grossProfit = totalSales - cogs;
    const totalExpensesVal = periodExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const netProfit = grossProfit - totalExpensesVal;

    const cashPurchasesVal = periodPurchases.filter((p) => p.type === 'Cash').reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const creditPurchasesVal = periodPurchases.filter((p) => p.type === 'Credit').reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const totalPurchasesVal = cashPurchasesVal + creditPurchasesVal;
    const debtCollectedVal = periodDebtCollections.reduce((sum, d) => sum + Number(d.amount || 0), 0);

    const closingStock = metrics.totalInventoryValue;
    const openingStock = Math.max(0, closingStock + cogs - totalPurchasesVal);
    const cashInHand = totalSales - creditSales + debtCollectedVal - totalExpensesVal - cashPurchasesVal;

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
      stocks: { openingStock, cashPurchases: cashPurchasesVal, creditPurchases: creditPurchasesVal, totalPurchases: totalPurchasesVal, costOfGoodsSold: cogs, closingStock },
      salesBreakdown: { cash: cashSales, mobile: mobileSales, bank: bankSales, mixed: mixedSales, credit: creditSales, discounts: totalDiscounts, totalSales },
      overview: { debtCollection: debtCollectedVal, totalCashInHand: cashInHand, totalExpenses: totalExpensesVal, grossProfit, netProfit },
      shopStock: {
        disposedToday: 0,
        runningOut: metrics.lowOrOutItems.length,
        aboutToExpire: metrics.expiringSoonItems.length,
        finished: products.filter((p) => p.stock === 0).length,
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

  const buildReportPlainText = (r) =>
    [
      `mauzo360 style • ${r.type}`,
      `${r.dateLabel} · ${r.businessName}`,
      '====================================',
      `Total Sales:      TZS ${formatNum(r.totalSales)}`,
      `Net Profit:       TZS ${formatNum(r.netProfit)}`,
      `Cash In Hand:     TZS ${formatNum(r.cashInHand)}`,
      `Total Expenses:   TZS ${formatNum(r.totalExpenses)}`,
      '',
      'RECOMMENDATIONS & ADVICE',
      r.advice
    ].join('\n');

  // Purchase Order Helpers
  const createPOFromLowStock = (supplierName) => {
    const itemsNeeded = products.filter((p) => p.stock <= p.minReorder && (!supplierName || p.supplier === supplierName));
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
    showToast(`Created ${newPOs.length} Purchase Order(s)!`);
    setActiveTab('suppliers');
  };

  const handleReceivePO = async (poId) => {
    const po = purchaseOrders.find((o) => o.id === poId);
    if (!po || po.status === 'Received') return;

    const nextStocks = po.items.map((item) => {
      const target = products.find((p) => p.id === item.productId);
      return {
        productId: item.productId,
        nextStock: (target?.stock ?? 0) + item.qty
      };
    });

    setProducts((prev) =>
      prev.map((p) => {
        const found = nextStocks.find((n) => n.productId === p.id);
        return found ? { ...p, stock: found.nextStock } : p;
      })
    );

    const db = getSupabaseClient();
    if (db) {
      await Promise.all(
        nextStocks.map(({ productId, nextStock }) =>
          db.from('products').update({ stock: nextStock }).eq('id', productId)
        )
      );
    }

    setPurchaseOrders((prev) => prev.map((o) => (o.id === poId ? { ...o, status: 'Received' } : o)));
    showToast(`PO ${poId} received! Inventory stock incremented.`);
  };

  const handleCopyPO = (po) => {
    const text = [
      `Purchase Order: ${po.id}`,
      `Supplier: ${po.supplier}`,
      `Date: ${po.date}`,
      ...po.items.map((i) => `- ${i.name}: ${i.qty} × ${formatTZS(i.unitCost)}`),
      `Total: ${formatTZS(po.totalCost)}`
    ].join('\n');
    navigator.clipboard?.writeText(text);
    setCopiedId(po.id);
    showToast('Purchase Order copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // AI Agent Chat Engine
  const generateAIResponse = (query) => {
    const q = query.toLowerCase();
    if (q.includes('reorder') || q.includes('low stock') || q.includes('order')) {
      const urgent = products.filter((p) => p.stock <= p.minReorder);
      if (!urgent.length) return 'All inventory items are above their minimum reorder levels.';
      return (
        `Replenishment Agent Report — ${urgent.length} item(s):\n\n` +
        urgent.map((p) => `• ${p.name}: ${p.stock}/${p.minReorder} (${p.supplier || 'No Supplier'})`).join('\n')
      );
    }
    if (q.includes('expir') || q.includes('vet') || q.includes('vaccine')) {
      return `Expiry Scan:\n• Expired: ${metrics.expiredItems.length}\n• Expiring <= 60d: ${metrics.expiringSoonItems.length}`;
    }
    if (q.includes('today') || q.includes('sales') || q.includes('profit')) {
      return `Today's Revenue: ${formatTZS(metrics.todayRevenue)} (${metrics.todaySalesCount} sales)\nToday's Profit: ${formatTZS(metrics.todayProfit)}`;
    }
    if (q.includes('audit') || q.includes('missing')) {
      return metrics.auditIssues.length
        ? `Audit found ${metrics.auditIssues.length} item(s) with missing SKU, expiry, or supplier.`
        : 'Data Integrity Agent: 100% clean!';
    }
    return `Live shop check: ${products.length} products, ${sales.length} sales, inventory value ${formatTZS(metrics.totalInventoryValue)}.`;
  };

  const handleSendChat = (textOverride) => {
    const query = (textOverride ?? chatInput).trim();
    if (!query) return;
    setChatMessages((prev) => [...prev, { role: 'user', text: query }]);
    setChatInput('');
    setTimeout(() => {
      setChatMessages((prev) => [...prev, { role: 'assistant', text: generateAIResponse(query) }]);
    }, 200);
  };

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
    { id: 'suppliers', label: 'Suppliers & POs', icon: Truck, badge: purchaseOrders.filter((o) => o.status !== 'Received').length || null },
    ...(currentUser?.role === 'Admin' ? [{ id: 'admin', label: 'Admin Control Panel', icon: ShieldCheck, badge: users.length }] : [])
  ];

  // --- LOGIN / REGISTER / FORGOT / RESET PORTAL ---
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 font-sans">
        <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-8 sm:p-10 bg-gradient-to-br from-emerald-900 via-emerald-950 to-slate-900 flex flex-col justify-center">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30 mb-6">
              <Sparkles className="w-7 h-7 text-slate-950" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">Secure Staff Portal</p>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-2 leading-tight">IBUMA AGRICULTURAL SOLUTIONS</h1>
            <p className="text-sm text-emerald-100/80 mt-3 leading-relaxed">
              Live agrovet inventory tracking, Point of Sale, AI Agent insights, Daily/Monthly reports, and supplier purchase orders.
            </p>
          </div>

          <div className="p-8 sm:p-10 flex flex-col justify-center">
            {authMode !== 'reset' && (
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setLoginError('');
                    setSignupSuccess('');
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition ${
                    authMode === 'login' || authMode === 'forgot'
                      ? 'bg-emerald-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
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
            )}

            <div className="mb-5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                {authMode === 'login' && <><Lock className="w-5 h-5 text-emerald-400" /> User Login</>}
                {authMode === 'signup' && <><UserPlus className="w-5 h-5 text-emerald-400" /> Register New Account</>}
                {authMode === 'forgot' && <><Mail className="w-5 h-5 text-emerald-400" /> Forgot Password</>}
                {authMode === 'reset' && <><KeyRound className="w-5 h-5 text-emerald-400" /> Set New Password</>}
              </h2>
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

            {authMode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      autoComplete="username"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@ibuma.co.tz"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">Password</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400 transition"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-600"
                    />
                    Save login details
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginError('');
                      setSignupSuccess('');
                      setAuthMode('forgot');
                    }}
                    className="font-semibold text-emerald-400 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition"
                >
                  {authLoading ? 'Signing in...' : 'Sign In to Portal'}
                </button>
              </form>
            )}

            {authMode === 'signup' && (
              <form onSubmit={handleSignup} className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={signupForm.name}
                    onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                    placeholder="e.g., Baraka Mwenda"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Email Address</label>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    placeholder="you@ibuma.co.tz"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={signupForm.password}
                        onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                        placeholder="Min 6 chars"
                        className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Confirm</label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={signupForm.confirmPassword}
                      onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                      placeholder="Repeat"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition"
                >
                  {authLoading ? 'Creating account...' : 'Create Account & Send Verification'}
                </button>
              </form>
            )}

            {authMode === 'forgot' && (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">Account Email</label>
                  <input
                    type="email"
                    autoComplete="username"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@ibuma.co.tz"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition"
                >
                  {authLoading ? 'Sending link...' : 'Send Password Reset Link'}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="w-full text-xs text-slate-400 hover:text-white"
                >
                  Back to Sign In
                </button>
              </form>
            )}

            {authMode === 'reset' && (
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">New Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-400"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1.5">Confirm New Password</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition"
                >
                  {authLoading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}

            <p className="mt-6 text-[11px] text-slate-500 text-center">
              IBUMA AGRICULTURAL SOLUTIONS • Kiteto, Tanzania
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 ${
            toast.type === 'error' ? 'bg-red-600 text-white' : toast.type === 'info' ? 'bg-slate-800 text-white' : 'bg-emerald-600 text-white'
          }`}
        >
          {toast.type === 'error' ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {toast.message}
        </div>
      )}

      {mobileMenuOpen && <div className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white flex flex-col transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0">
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
                  active ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/40' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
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
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="p-1.5 rounded-lg bg-slate-700 hover:bg-red-600 text-slate-200 hover:text-white transition shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              exportToCSV(
                `agrovet_inventory_${getTodayISO()}.csv`,
                products.map((p) => ({
                  SKU: p.sku,
                  Name: p.name,
                  Category: p.category,
                  Stock: p.stock,
                  MinReorder: p.minReorder,
                  BuyingPriceTZS: p.buyingPrice,
                  SellingPriceTZS: p.sellingPrice,
                  ExpiryDate: p.expiryDate,
                  Supplier: p.supplier
                }))
              )
            }
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200"
          >
            <Download className="w-3.5 h-3.5" /> Export Inventory CSV
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-lg bg-slate-100 text-slate-700">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{navItems.find((n) => n.id === activeTab)?.label}</h2>
              <p className="text-xs text-slate-500 hidden sm:block">
                IBUMA AGRICULTURAL SOLUTIONS • Kiteto, Tanzania • {products.length} Tracked Products
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-semibold flex items-center gap-2"
            >
              <Receipt className="w-4 h-4 text-emerald-600" />
              <span className="hidden md:inline">Reports</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pos')}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">New Sale (POS)</span>
            </button>
            <button
              type="button"
              onClick={openAddProductModal}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Product</span>
            </button>
          </div>
        </header>

        <div className="p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-emerald-950">
                <img
                  src="/1001173143.png"
                  alt="IBUMA Agricultural Solutions - Growing Better Together"
                  className="w-full h-auto max-h-72 object-cover object-center block"
                />
              </div>

              {(metrics.expiredItems.length > 0 || metrics.expiringSoonItems.length > 0 || metrics.lowOrOutItems.length > 0) && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-amber-100 rounded-xl text-amber-700 shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-amber-950 text-sm">AI Agent Alerts: Action Required</h3>
                      <p className="text-xs sm:text-sm text-amber-800 mt-0.5">
                        {metrics.expiredItems.length > 0 && <span className="font-semibold text-red-700">{metrics.expiredItems.length} Expired batch(es) • </span>}
                        <span>{metrics.expiringSoonItems.length} Expiring within 60 days • </span>
                        <span>{metrics.lowOrOutItems.length} Low-stock item(s)</span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ai')}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shrink-0"
                  >
                    Open AI Control Center
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Inventory Value</span>
                    <Layers className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{formatTZS(metrics.totalInventoryValue)}</p>
                  <p className="text-xs text-slate-500 mt-1">Est. Retail: {formatTZS(metrics.totalRetailValue)}</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Today's Sales</span>
                    <DollarSign className="w-4 h-4 text-blue-600" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{formatTZS(metrics.todayRevenue)}</p>
                  <p className="text-xs text-emerald-600 font-medium mt-1">Profit: {formatTZS(metrics.todayProfit)} ({metrics.todaySalesCount} sales)</p>
                </div>

                <div
                  onClick={() => {
                    setInvStatusFilter('LOW');
                    setActiveTab('inventory');
                  }}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm cursor-pointer hover:border-orange-300"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Low / Out of Stock</span>
                    <TrendingUp className="w-4 h-4 text-orange-600" />
                  </div>
                  <p className="text-2xl font-bold text-orange-600">{metrics.lowOrOutItems.length}</p>
                  <p className="text-xs text-slate-500 mt-1">+{metrics.exactMinItems.length} at exact minimum</p>
                </div>

                <div
                  onClick={() => {
                    setInvStatusFilter('EXPIRING');
                    setActiveTab('inventory');
                  }}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm cursor-pointer hover:border-red-300"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Expiring (&lt;60d)</span>
                    <Calendar className="w-4 h-4 text-red-600" />
                  </div>
                  <p className="text-2xl font-bold text-red-600">{metrics.expiringSoonItems.length + metrics.expiredItems.length}</p>
                  <p className="text-xs text-red-500 font-medium mt-1">{metrics.expiredItems.length} already expired</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <h3 className="font-bold text-slate-900 text-sm mb-3">Daily Sales Revenue & Profit (TZS)</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={salesChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                        <Tooltip formatter={(value) => formatTZS(value)} />
                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#059669" strokeWidth={2.5} fill="#059669" fillOpacity={0.15} />
                        <Area type="monotone" dataKey="profit" name="Profit" stroke="#0f172a" strokeWidth={2} fill="none" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm mb-3">Category Performance</h3>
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
                              style={{ width: `${Math.max(4, Math.min(100, (cat.revenue / Math.max(1, categoryStats[0].revenue)) * 100))}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ai')}
                    className="mt-5 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Bot className="w-4 h-4 text-emerald-400" /> Ask AI Analyst
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search SKU, batch, product, supplier..."
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select value={invCategory} onChange={(e) => setInvCategory(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                    <option value="All">All Categories</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select value={invStatusFilter} onChange={(e) => setInvStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                    <option value="All">All Statuses</option>
                    <option value="LOW">Low / Exact Min / Out</option>
                    <option value="EXPIRING">Expiring Soon / Expired</option>
                    <option value="OK">In Stock</option>
                  </select>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[900px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-3">SKU</th>
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3 text-center">Stock / Min</th>
                        <th className="px-4 py-3 text-right">Buy / Sell</th>
                        <th className="px-4 py-3">Expiry</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredProducts.map((p) => {
                        const status = getProductStatus(p);
                        return (
                          <tr key={p.id} className="hover:bg-slate-50/80">
                            <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.sku || 'Missing'}</td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-slate-900">{p.name}</div>
                              <div className="text-xs text-slate-500">{p.category} • {p.supplier || 'No Supplier'}</div>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600">{p.sellingUnit}</td>
                            <td className="px-4 py-3 text-center">
                              <span className={`font-bold ${p.stock < p.minReorder ? 'text-orange-600' : 'text-slate-900'}`}>{p.stock}</span>
                              <span className="text-xs text-slate-400"> / {p.minReorder}</span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="text-xs text-slate-500">{formatTZS(p.buyingPrice)}</div>
                              <div className="font-semibold text-emerald-700">{formatTZS(p.sellingPrice)}</div>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600">{p.expiryDate || (p.category === 'Tools' ? 'N/A' : 'Missing')}</td>
                            <td className="px-4 py-3">
                              <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${status.color}`}>{status.label}</span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => { setRestockProduct(p); setRestockQty(10); }}
                                  className="px-2 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold"
                                >
                                  +Stock
                                </button>
                                <button type="button" onClick={() => openEditProductModal(p)} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700">
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                {currentUser?.role === 'Admin' && (
                                  <button type="button" onClick={() => handleDeleteProduct(p.id, p.name)} className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'pos' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 shadow-sm">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input type="text" placeholder="Search product to sell..." value={posSearch} onChange={(e) => setPosSearch(e.target.value)} className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm" />
                    </div>
                    <select value={posCategory} onChange={(e) => setPosCategory(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white">
                      <option value="All">All Categories</option>
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredPosProducts.map((p) => {
                      const status = getProductStatus(p);
                      const disabled = p.stock <= 0;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => addToCart(p)}
                          className={`text-left bg-white rounded-2xl border p-4 flex flex-col justify-between shadow-sm ${
                            disabled ? 'opacity-50 cursor-not-allowed border-slate-200' : 'border-slate-200 hover:border-emerald-500'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-semibold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">{p.category}</span>
                              <h4 className="font-bold text-slate-900 mt-1.5 text-sm">{p.name}</h4>
                              <p className="text-xs text-slate-500">{p.sellingUnit}</p>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${status.color}`}>{p.stock} left</span>
                          </div>
                          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                            <span className="font-bold text-slate-900 text-sm">{formatTZS(p.sellingPrice)}</span>
                            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> Add</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col h-fit sticky top-20">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2"><ShoppingCart className="w-4 h-4 text-emerald-600" /> Current Sale</h3>
                    <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">{cart.reduce((s, i) => s + i.qty, 0)} items</span>
                  </div>
                  <div className="py-4 space-y-3 max-h-64 overflow-y-auto">
                    {cart.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-8">Click any product to add it to the cart.</p>
                    ) : (
                      cart.map((item) => (
                        <div key={item.productId} className="flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl">
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{item.name}</p>
                            <p className="text-[11px] text-slate-500">{formatTZS(item.unitPrice)}</p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button type="button" onClick={() => updateCartQty(item.productId, item.qty - 1)} className="w-6 h-6 rounded-md bg-white border border-slate-200 text-xs font-bold">-</button>
                            <span className="w-6 text-center text-xs font-bold">{item.qty}</span>
                            <button type="button" onClick={() => updateCartQty(item.productId, item.qty + 1)} className="w-6 h-6 rounded-md bg-white border border-slate-200 text-xs font-bold">+</button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="space-y-3 pt-3 border-t border-slate-200">
                    <input type="text" placeholder="Customer Name (Optional)" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
                    <div className="grid grid-cols-2 gap-1.5">
                      {['Cash', 'Mobile Money', 'Bank', 'Mixed', 'Credit'].map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`px-2.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${
                            paymentMethod === method ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          {method === 'Mobile Money' ? <Smartphone className="w-3.5 h-3.5" /> : method === 'Cash' ? <Banknote className="w-3.5 h-3.5" /> : method === 'Bank' ? <Building2 className="w-3.5 h-3.5" /> : <CreditCard className="w-3.5 h-3.5" />}
                          {method}
                        </button>
                      ))}
                    </div>
                    <input type="number" min="0" value={posDiscount} onChange={(e) => setPosDiscount(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" placeholder="Discount (TZS)" />
                    <div className="pt-2 flex items-center justify-between text-base font-bold text-slate-900">
                      <span>Total</span>
                      <span className="text-emerald-700">{formatTZS(cartTotal)}</span>
                    </div>
                    <button type="button" disabled={cart.length === 0} onClick={handleCompleteSale} className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm">
                      Complete Sale
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Recent Sales Ledger</h3>
                  <span className="text-xs text-slate-500">{sales.length} transactions</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[650px]">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <th className="px-4 py-3">Receipt #</th>
                        <th className="px-4 py-3">Date & Time</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Payment</th>
                        <th className="px-4 py-3 text-right">Total</th>
                        <th className="px-4 py-3 text-right">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {sales.map((s) => (
                        <tr key={s.id}>
                          <td className="px-4 py-3 font-mono text-xs font-semibold">{s.id}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{s.date} • {s.timestamp || '--:--'}</td>
                          <td className="px-4 py-3 text-xs font-medium">{s.customer}</td>
                          <td className="px-4 py-3 text-xs text-slate-600">{s.paymentMethod}</td>
                          <td className="px-4 py-3 text-right font-bold text-emerald-700">{formatTZS(s.total)}</td>
                          <td className="px-4 py-3 text-right">
                            <button type="button" onClick={() => setReceiptModalSale(s)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold">View</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-5">
              <div className="bg-emerald-950 text-white rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-emerald-500/20 rounded-xl text-emerald-400 shrink-0"><Bell className="w-5 h-5" /></div>
                  <div>
                    <h3 className="font-bold text-sm">Automated Report Delivery Schedule</h3>
                    <p className="text-xs text-emerald-100/80 mt-0.5">Daily Report at <strong>{dailyScheduleTime} EAT</strong> • Monthly Report on 1st at 08:00 AM EAT</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input type="time" value={dailyScheduleTime} onChange={(e) => setDailyScheduleTime(e.target.value)} className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-emerald-700 text-xs text-white" />
                  <button type="button" onClick={() => setSendReportModalOpen(true)} className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5">
                    <Send className="w-3.5 h-3.5" /> Simulate Send Report
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setReportMode('daily')} className={`px-4 py-2 rounded-xl text-xs font-bold ${reportMode === 'daily' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>Daily Shop Report</button>
                  <button type="button" onClick={() => setReportMode('monthly')} className={`px-4 py-2 rounded-xl text-xs font-bold ${reportMode === 'monthly' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>Monthly Shop Report</button>
                  {reportMode === 'daily' ? (
                    <select value={selectedDailySource} onChange={(e) => setSelectedDailySource(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white">
                      <option value="2026-12-24">24 Dec 2026 (Historical Snapshot)</option>
                      <option value="live">Live Today ({getTodayISO()})</option>
                    </select>
                  ) : (
                    <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white" />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => window.print()} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" /> Print / PDF</button>
                  <button type="button" onClick={() => { navigator.clipboard?.writeText(buildReportPlainText(activeReportData)); showToast('Report text copied!'); }} className="px-3 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5"><Copy className="w-3.5 h-3.5" /> Copy Text</button>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden max-w-4xl mx-auto">
                <div className="bg-gradient-to-r from-emerald-800 to-slate-900 text-white px-6 py-6 text-center">
                  <p className="text-[11px] uppercase tracking-[0.25em] text-emerald-300 font-semibold">IBUMA AGRICULTURAL SOLUTIONS</p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">{activeReportData.type}</h2>
                  <p className="text-xs sm:text-sm text-emerald-100 mt-1">{activeReportData.dateLabel}</p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-slate-200 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-slate-50">
                  <div className="p-4 text-center"><p className="text-[11px] font-bold uppercase text-slate-500">Total Sales</p><p className="text-lg font-extrabold text-slate-900 mt-1">{formatNum(activeReportData.totalSales)}</p></div>
                  <div className="p-4 text-center"><p className="text-[11px] font-bold uppercase text-slate-500">Net Profit</p><p className="text-lg font-extrabold text-emerald-700 mt-1">{formatNum(activeReportData.netProfit)}</p></div>
                  <div className="p-4 text-center"><p className="text-[11px] font-bold uppercase text-slate-500">Cash In Hand</p><p className="text-lg font-extrabold text-slate-900 mt-1">{formatNum(activeReportData.cashInHand)}</p></div>
                  <div className="p-4 text-center"><p className="text-[11px] font-bold uppercase text-slate-500">Total Expenses</p><p className="text-lg font-extrabold text-rose-600 mt-1">{formatNum(activeReportData.totalExpenses)}</p></div>
                </div>

                <div className="p-6 sm:p-8 space-y-6 text-sm">
                  <div>
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-emerald-800 border-b-2 border-emerald-600 pb-1.5 mb-2">Stocks</h3>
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
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                    <h4 className="text-xs font-extrabold uppercase text-emerald-900">Recommendations & advice</h4>
                    <p className="text-sm text-emerald-950 font-medium mt-1">{activeReportData.advice}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'expenses' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2"><Wallet className="w-4 h-4 text-rose-600" /> Log Daily Expense</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!expenseForm.amount) return;
                    const newExpense = {
                      ...expenseForm,
                      id: `EXP-${Date.now()}`,
                      amount: Number(expenseForm.amount),
                      date: expenseForm.date || getTodayISO(),
                      timestamp: getNowTimeLabel(),
                      created_at: new Date().toISOString()
                    };
                    setExpenses((prev) => [newExpense, ...prev]);
                    setExpenseForm({ description: '', category: 'Transport & Fuel', amount: '', date: getTodayISO() });
                    await syncInsert(
                      'expenses',
                      {
                        id: newExpense.id,
                        description: newExpense.description,
                        category: newExpense.category,
                        amount: newExpense.amount,
                        date: newExpense.date,
                        timestamp: newExpense.timestamp,
                        created_at: newExpense.created_at
                      },
                      (msg) => showToast(`Expense sync error: ${msg}`, 'error')
                    );
                    showToast('Expense recorded!');
                  }}
                  className="space-y-3 text-xs"
                >
                  <input required placeholder="Description" value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  <input required type="number" placeholder="Amount (TZS)" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-bold">Record Expense</button>
                </form>
                <div className="space-y-1.5 text-xs max-h-56 overflow-y-auto">
                  {expenses.map((ex) => (
                    <div key={ex.id} className="flex justify-between py-1.5 border-b border-slate-100">
                      <div className="min-w-0 pr-2">
                        <p className="truncate font-medium text-slate-800">{ex.description}</p>
                        <p className="text-[10px] text-slate-400">{ex.date} • {ex.timestamp || '--:--'}</p>
                      </div>
                      <span className="font-bold text-rose-600 shrink-0">{formatNum(ex.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2"><Truck className="w-4 h-4 text-emerald-600" /> Log Stock Purchase</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!purchaseForm.amount) return;
                    const newPurchase = {
                      ...purchaseForm,
                      id: `PUR-${Date.now()}`,
                      amount: Number(purchaseForm.amount),
                      date: purchaseForm.date || getTodayISO(),
                      timestamp: getNowTimeLabel(),
                      created_at: new Date().toISOString()
                    };
                    setPurchasesLog((prev) => [newPurchase, ...prev]);
                    setPurchaseForm({ description: '', supplier: 'Yara Tanzania Ltd', type: 'Cash', amount: '', date: getTodayISO() });
                    await syncInsert(
                      'purchases_log',
                      {
                        id: newPurchase.id,
                        description: newPurchase.description,
                        supplier: newPurchase.supplier,
                        type: newPurchase.type,
                        amount: newPurchase.amount,
                        date: newPurchase.date,
                        timestamp: newPurchase.timestamp,
                        created_at: newPurchase.created_at
                      },
                      (msg) => showToast(`Purchase sync error: ${msg}`, 'error')
                    );
                    showToast('Purchase logged!');
                  }}
                  className="space-y-3 text-xs"
                >
                  <input required placeholder="Description" value={purchaseForm.description} onChange={(e) => setPurchaseForm({ ...purchaseForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  <div className="grid grid-cols-2 gap-2">
                    <select value={purchaseForm.type} onChange={(e) => setPurchaseForm({ ...purchaseForm, type: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
                      <option value="Cash">Cash</option>
                      <option value="Credit">Credit</option>
                    </select>
                    <input required type="number" placeholder="Amount (TZS)" value={purchaseForm.amount} onChange={(e) => setPurchaseForm({ ...purchaseForm, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  </div>
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold">Record Purchase</button>
                </form>
                <div className="space-y-1.5 text-xs max-h-56 overflow-y-auto">
                  {purchasesLog.map((pu) => (
                    <div key={pu.id} className="flex justify-between py-1.5 border-b border-slate-100">
                      <div className="min-w-0 pr-2">
                        <p className="truncate font-medium text-slate-800">{pu.description} ({pu.type})</p>
                        <p className="text-[10px] text-slate-400">{pu.date} • {pu.timestamp || '--:--'}</p>
                      </div>
                      <span className="font-bold shrink-0">{formatNum(pu.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2"><Banknote className="w-4 h-4 text-blue-600" /> Log Debt Collection</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!debtForm.amount) return;
                    const newDebt = {
                      ...debtForm,
                      id: `DBT-${Date.now()}`,
                      amount: Number(debtForm.amount),
                      date: debtForm.date || getTodayISO(),
                      timestamp: getNowTimeLabel(),
                      created_at: new Date().toISOString()
                    };
                    setDebtCollections((prev) => [newDebt, ...prev]);
                    setDebtForm({ customer: '', amount: '', date: getTodayISO() });
                    await syncInsert(
                      'debt_collections',
                      {
                        id: newDebt.id,
                        customer: newDebt.customer,
                        amount: newDebt.amount,
                        date: newDebt.date,
                        timestamp: newDebt.timestamp,
                        created_at: newDebt.created_at
                      },
                      (msg) => showToast(`Debt sync error: ${msg}`, 'error')
                    );
                    showToast('Debt collection recorded!');
                  }}
                  className="space-y-3 text-xs"
                >
                  <input required placeholder="Customer / Cooperative" value={debtForm.customer} onChange={(e) => setDebtForm({ ...debtForm, customer: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  <input required type="number" placeholder="Amount Collected (TZS)" value={debtForm.amount} onChange={(e) => setDebtForm({ ...debtForm, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                  <button type="submit" className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-bold">Record Collection</button>
                </form>
                <div className="space-y-1.5 text-xs max-h-56 overflow-y-auto">
                  {debtCollections.map((d) => (
                    <div key={d.id} className="flex justify-between py-1.5 border-b border-slate-100">
                      <div className="min-w-0 pr-2">
                        <p className="truncate font-medium text-slate-800">{d.customer}</p>
                        <p className="text-[10px] text-slate-400">{d.date} • {d.timestamp || '--:--'}</p>
                      </div>
                      <span className="font-bold text-blue-700 shrink-0">{formatNum(d.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center gap-2.5 mb-3"><ShieldAlert className="w-5 h-5 text-red-600" /><h3 className="font-bold text-sm">Expiry & Safety Agent</h3></div>
                  <p className="text-xs text-slate-700">Expired: {metrics.expiredItems.length} • Expiring &lt;= 60d: {metrics.expiringSoonItems.length}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2.5 mb-2"><RefreshCw className="w-5 h-5 text-orange-600" /><h3 className="font-bold text-sm">Replenishment Agent</h3></div>
                    <p className="text-xs text-slate-700">{metrics.lowOrOutItems.length + metrics.exactMinItems.length} items at or below minimum reorder.</p>
                  </div>
                  <button type="button" onClick={() => createPOFromLowStock()} className="mt-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold">Generate POs from Low Stock</button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[400px]">
                <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center gap-2"><Bot className="w-5 h-5 text-emerald-400" /><h3 className="font-bold text-sm">Live Agrovet AI Assistant</h3></div>
                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
                  {chatMessages.map((m, idx) => (
                    <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm whitespace-pre-line ${m.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-800'}`}>{m.text}</div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                <form onSubmit={(e) => { e.preventDefault(); handleSendChat(); }} className="p-3 bg-white border-t border-slate-200 flex gap-2">
                  <input type="text" placeholder="Ask about stock, expiry, sales, or audits..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm" />
                  <button type="submit" className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold flex items-center gap-1.5"><Send className="w-4 h-4" /> Send</button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'suppliers' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Purchase Orders & Supplier Directory</h3>
                  <p className="text-xs text-slate-500">Receive orders to automatically increment live inventory stock.</p>
                </div>
                <button type="button" onClick={() => createPOFromLowStock()} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">
                  Auto-Create PO for Low Stock
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {purchaseOrders.map((po) => (
                  <div key={po.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-slate-700">{po.id}</span>
                        <h4 className="font-bold text-slate-900 text-sm">{po.supplier}</h4>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${po.status === 'Received' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                        {po.status}
                      </span>
                    </div>
                    <div className="text-xs space-y-1 border-t border-slate-100 pt-2">
                      {po.items.map((it, i) => (
                        <div key={i} className="flex justify-between"><span>{it.name} × {it.qty}</span><span className="font-semibold">{formatTZS(it.qty * it.unitCost)}</span></div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <span className="font-bold text-sm text-emerald-700">{formatTZS(po.totalCost)}</span>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => handleCopyPO(po)} className="px-3 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold flex items-center gap-1">
                          {copiedId === po.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
                        </button>
                        {po.status !== 'Received' && (
                          <button type="button" onClick={() => handleReceivePO(po.id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
                            Receive Stock
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'admin' && currentUser?.role === 'Admin' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm h-fit">
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 mb-4"><UserPlus className="w-4 h-4 text-emerald-600" /> Add Staff Account</h3>
                  <form onSubmit={handleAddUser} className="space-y-3 text-xs">
                    <input required placeholder="Full Name" value={newUserForm.name} onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                    <input required type="email" placeholder="staff@ibuma.co.tz" value={newUserForm.email} onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                    <select value={newUserForm.role} onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                      <option value="Admin">Admin</option>
                      <option value="Manager">Manager</option>
                      <option value="Cashier">Cashier</option>
                    </select>
                    <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold">Create User</button>
                  </form>
                </div>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-200"><h3 className="font-bold text-slate-900 text-sm">Authorized Users</h3></div>
                  <div className="divide-y divide-slate-100 text-xs">
                    {users.map((u) => (
                      <div key={u.id} className="px-5 py-3 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-slate-900">{u.name}</div>
                          <div className="text-slate-500 font-mono">{u.email} • {u.role}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => handleToggleUserStatus(u.id)} className="px-2.5 py-1 rounded-lg bg-slate-100 font-semibold">
                            {u.status === 'Active' ? 'Suspend' : 'Activate'}
                          </button>
                          <button type="button" onClick={() => handleDeleteUser(u.id, u.email)} className="p-1.5 rounded-lg bg-red-50 text-red-600">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-600" /><h3 className="font-bold text-slate-900 text-sm">Audit Log</h3></div>
                <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto text-xs">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="px-5 py-3 flex justify-between gap-2">
                      <span><strong>{log.action}</strong> <span className="text-slate-500 font-mono">by {log.user}</span></span>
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
              <h3 className="font-bold text-lg text-slate-900">{editingProduct ? 'Edit Product' : 'Add New Agrovet Product'}</h3>
              <button type="button" onClick={() => setProductModalOpen(false)} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold text-slate-600">Product Name *</label><input required value={formState.name} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
                <div><label className="text-xs font-semibold text-slate-600">SKU / Batch #</label><input value={formState.sku} onChange={(e) => setFormState({ ...formState, sku: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold text-slate-600">Category</label><select value={formState.category} onChange={(e) => setFormState({ ...formState, category: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-white">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
                <div><label className="text-xs font-semibold text-slate-600">Selling Unit</label><input value={formState.sellingUnit} onChange={(e) => setFormState({ ...formState, sellingUnit: e.target.value, packUnit: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold text-slate-600">Current Stock</label><input type="number" value={formState.stock} onChange={(e) => setFormState({ ...formState, stock: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
                <div><label className="text-xs font-semibold text-slate-600">Min Reorder</label><input type="number" value={formState.minReorder} onChange={(e) => setFormState({ ...formState, minReorder: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold text-slate-600">Buying Price (TZS)</label><input type="number" value={formState.buyingPrice} onChange={(e) => setFormState({ ...formState, buyingPrice: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
                <div><label className="text-xs font-semibold text-slate-600">Selling Price (TZS)</label><input type="number" value={formState.sellingPrice} onChange={(e) => setFormState({ ...formState, sellingPrice: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-semibold text-slate-600">Expiry Date</label><input type="date" value={formState.expiryDate} onChange={(e) => setFormState({ ...formState, expiryDate: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /></div>
                <div><label className="text-xs font-semibold text-slate-600">Supplier</label><input list="supplier-options" value={formState.supplier} onChange={(e) => setFormState({ ...formState, supplier: e.target.value })} className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200" /><datalist id="supplier-options">{suppliers.map((s) => <option key={s.id} value={s.name} />)}</datalist></div>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setProductModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-semibold">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESTOCK */}
      {restockProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <h3 className="font-bold text-slate-900">Restock / Adjust Stock</h3>
            <p className="text-xs text-slate-500 mt-1">{restockProduct.name} (Current: {restockProduct.stock})</p>
            <input type="number" value={restockQty} onChange={(e) => setRestockQty(e.target.value)} className="w-full mt-4 px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-bold" />
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setRestockProduct(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold">Cancel</button>
              <button type="button" onClick={handleConfirmRestock} className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold">Apply Adjustment</button>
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
              <p className="text-xs font-mono mt-1">{receiptModalSale.id} • {receiptModalSale.date} • {receiptModalSale.timestamp || '--:--'}</p>
            </div>
            <div className="py-3 text-xs space-y-1.5 border-b border-dashed border-slate-300">
              {receiptModalSale.items.map((it, idx) => (
                <div key={idx} className="flex justify-between"><span>{it.name} × {it.qty}</span><span>{formatTZS(it.qty * it.unitPrice)}</span></div>
              ))}
            </div>
            <div className="py-3 flex justify-between font-bold text-sm"><span>TOTAL PAID</span><span className="text-emerald-700">{formatTZS(receiptModalSale.total)}</span></div>
            <div className="flex gap-2">
              <button type="button" onClick={() => window.print()} className="flex-1 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold">Print</button>
              <button type="button" onClick={() => setReceiptModalSale(null)} className="flex-1 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SEND REPORT */}
      {sendReportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Send {activeReportData.type}</h3>
              <button type="button" onClick={() => setSendReportModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { setReportChannel('email'); setReportRecipient('iddiomary2020@gmail.com'); }} className={`py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${reportChannel === 'email' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'border-slate-200'}`}><Mail className="w-4 h-4" /> Email</button>
              <button type="button" onClick={() => { setReportChannel('whatsapp'); setReportRecipient('+255 754 000 000'); }} className={`py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${reportChannel === 'whatsapp' ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'border-slate-200'}`}><MessageSquare className="w-4 h-4" /> WhatsApp</button>
            </div>
            <input value={reportRecipient} onChange={(e) => setReportRecipient(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm" />
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-mono whitespace-pre-line max-h-40 overflow-y-auto">{buildReportPlainText(activeReportData)}</div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setSendReportModalOpen(false)} className="flex-1 py-2.5 rounded-xl bg-slate-100 text-xs font-bold">Cancel</button>
              <button type="button" onClick={() => { showToast(`${activeReportData.type} sent via ${reportChannel.toUpperCase()}!`); setSendReportModalOpen(false); }} className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Send Now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
