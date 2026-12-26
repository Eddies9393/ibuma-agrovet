import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  BarChart3,
  ShieldCheck,
  LogOut,
  Plus,
  Trash2,
  Search,
  AlertTriangle,
  Download,
  TrendingUp,
  DollarSign,
  Wallet,
  CheckCircle2,
  XCircle,
  UserPlus,
  Activity,
  Printer,
  Copy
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

// Safe optional Supabase client hook (avoids es2015 import.meta warnings and missing package errors in previews).
// When deploying to Vite/Vercel, you can attach your initialized client to window.__SUPABASE_CLIENT__ in src/main.jsx.
const supabase =
  typeof window !== 'undefined' && window.__SUPABASE_CLIENT__
    ? window.__SUPABASE_CLIENT__
    : null;

// --- UTILITY FUNCTIONS (Zero backticks for 100% build compatibility) ---
const formatTZS = (amount, decimals = 0) => {
  if (isNaN(amount) || amount === null || amount === undefined) return 'TZS 0';
  return 'TZS ' + Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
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

const getTodayStr = () => new Date().toISOString().split('T')[0];

const exportToCSV = (rows, headers, filename) => {
  if (!rows || !rows.length) return;
  const csvRows = [headers.join(',')];
  rows.forEach((row) => {
    const values = headers.map((h) => {
      const val = row[h] !== undefined && row[h] !== null ? String(row[h]) : '';
      return JSON.stringify(val);
    });
    csvRows.push(values.join(','));
  });
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// --- DEFAULT SEED DATA ---
const INITIAL_USERS = [
  { id: 'USR-01', name: 'Ibuma Admin', email: 'admin@ibuma.co.tz', password: 'admin123', role: 'Admin', status: 'Active', lastLogin: 'Never' },
  { id: 'USR-02', name: 'Shop Manager', email: 'manager@ibuma.co.tz', password: 'manager123', role: 'Manager', status: 'Active', lastLogin: 'Never' },
  { id: 'USR-03', name: 'POS Cashier', email: 'cashier@ibuma.co.tz', password: 'cashier123', role: 'Cashier', status: 'Active', lastLogin: 'Never' }
];

const INITIAL_PRODUCTS = [
  { id: 'PRD-101', sku: 'SED-001', name: 'Hybrid Maize Seed (DK 8031)', category: 'Seeds', packUnit: '2kg Pack', sellingUnit: 'Pack', stock: 45, minReorder: 15, buyingPrice: 12000, sellingPrice: 15500, expiryDate: '2027-06-30', supplier: 'Bayer Agro' },
  { id: 'PRD-102', sku: 'FRT-002', name: 'DAP Fertilizer (50kg)', category: 'Fertilizers', packUnit: '50kg Bag', sellingUnit: 'Bag', stock: 18, minReorder: 10, buyingPrice: 82000, sellingPrice: 95000, expiryDate: '2028-01-15', supplier: 'Yara Tanzania' },
  { id: 'PRD-103', sku: 'FRT-003', name: 'UREA Fertilizer (50kg)', category: 'Fertilizers', packUnit: '50kg Bag', sellingUnit: 'Bag', stock: 8, minReorder: 10, buyingPrice: 68000, sellingPrice: 78000, expiryDate: '2028-03-01', supplier: 'Yara Tanzania' },
  { id: 'PRD-104', sku: 'PST-004', name: 'Roundup Herbicide (1L)', category: 'Pesticides', packUnit: '1L Bottle', sellingUnit: 'Bottle', stock: 30, minReorder: 12, buyingPrice: 14500, sellingPrice: 19000, expiryDate: '2027-01-20', supplier: 'Syngenta' },
  { id: 'PRD-105', sku: 'VET-005', name: 'Ivermectin Injection (50ml)', category: 'Veterinary', packUnit: '50ml Vial', sellingUnit: 'Vial', stock: 22, minReorder: 8, buyingPrice: 11000, sellingPrice: 15000, expiryDate: '2027-09-10', supplier: 'VetCare TZ' },
  { id: 'PRD-106', sku: 'VET-006', name: 'Newcastle Vaccine (1000 doses)', category: 'Veterinary', packUnit: 'Vial', sellingUnit: 'Vial', stock: 6, minReorder: 10, buyingPrice: 7500, sellingPrice: 12000, expiryDate: '2027-02-05', supplier: 'VetCare TZ' }
];

const CATEGORIES = ['All', 'Seeds', 'Fertilizers', 'Pesticides', 'Veterinary', 'Tools', 'Feeds'];

// --- MAIN APPLICATION ---
export default function App() {
  const loadState = (key, fallback) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch (e) {
      return fallback;
    }
  };
  const [cloudConnected, setCloudConnected] = useState(false);

  useEffect(() => {
    const syncStatus = () => {
      setCloudConnected(Boolean(supabase || window.__SUPABASE_CLIENT__));
    };
    syncStatus();
    const timer = setTimeout(syncStatus, 500);
    return () => clearTimeout(timer);
  }, [supabase]);

  const [users, setUsers] = useState(() => loadState('ibuma_users', INITIAL_USERS));
  const [currentUser, setCurrentUser] = useState(() => loadState('ibuma_current_user', null));
  const [products, setProducts] = useState(() => loadState('ibuma_products', INITIAL_PRODUCTS));
  const [sales, setSales] = useState(() => loadState('ibuma_sales', []));
  const [expenses, setExpenses] = useState(() => loadState('ibuma_expenses', []));
  const [purchases, setPurchases] = useState(() => loadState('ibuma_purchases', []));
  const [debtCollections, setDebtCollections] = useState(() => loadState('ibuma_debts', []));
  const [auditLogs, setAuditLogs] = useState(() => loadState('ibuma_audit', []));

  // Sync to localStorage
  useEffect(() => { localStorage.setItem('ibuma_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('ibuma_current_user', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('ibuma_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('ibuma_sales', JSON.stringify(sales)); }, [sales]);
  useEffect(() => { localStorage.setItem('ibuma_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('ibuma_purchases', JSON.stringify(purchases)); }, [purchases]);
  useEffect(() => { localStorage.setItem('ibuma_debts', JSON.stringify(debtCollections)); }, [debtCollections]);
  useEffect(() => { localStorage.setItem('ibuma_audit', JSON.stringify(auditLogs)); }, [auditLogs]);

  // Load & sync live data from Supabase when configured
  useEffect(() => {
    if (!(supabase || window.__SUPABASE_CLIENT__)) return;
    let cancelled = false;

    const mapProductFromDb = (row) => ({
      id: row.id,
      sku: row.sku || '',
      name: row.name,
      category: row.category || 'Seeds',
      packUnit: row.pack_unit || row.packUnit || 'Pack',
      sellingUnit: row.selling_unit || row.sellingUnit || 'Pack',
      stock: Number(row.stock || 0),
      minReorder: Number(row.min_reorder ?? row.minReorder ?? 10),
      buyingPrice: Number(row.buying_price ?? row.buyingPrice ?? 0),
      sellingPrice: Number(row.selling_price ?? row.sellingPrice ?? 0),
      expiryDate: row.expiry_date || row.expiryDate || '',
      supplier: row.supplier || ''
    });

    const mapSaleFromDb = (row) => ({
      id: row.id,
      date: row.date,
      timestamp: row.timestamp || '',
      customer: row.customer || 'Walk-in Farmer',
      paymentMethod: row.payment_method || row.paymentMethod || 'Cash',
      items: row.items || [],
      subtotal: Number(row.subtotal || 0),
      discount: Number(row.discount || 0),
      total: Number(row.total || 0),
      profit: Number(row.profit || 0)
    });

    const syncCloudData = async () => {
      try {
        const [prodRes, salesRes, expRes, purRes, debtRes, usersRes] = await Promise.all([
          (supabase || window.__SUPABASE_CLIENT__).from('products').select('*'),
          (supabase || window.__SUPABASE_CLIENT__).from('sales').select('*').order('created_at', { ascending: false }),
          (supabase || window.__SUPABASE_CLIENT__).from('expenses').select('*').order('created_at', { ascending: false }),
          (supabase || window.__SUPABASE_CLIENT__).from('purchases_log').select('*').order('created_at', { ascending: false }),
          (supabase || window.__SUPABASE_CLIENT__).from('debt_collections').select('*').order('created_at', { ascending: false }),
          (supabase || window.__SUPABASE_CLIENT__).from('app_users').select('*')
        ]);

        if (cancelled) return;
        if (prodRes.data && prodRes.data.length > 0) {
          setProducts(prodRes.data.map(mapProductFromDb));
        }
        if (salesRes.data) setSales(salesRes.data.map(mapSaleFromDb));
        if (expRes.data) setExpenses(expRes.data);
        if (purRes.data) setPurchases(purRes.data);
        if (debtRes.data) setDebtCollections(debtRes.data);
        if (usersRes.data && usersRes.data.length > 0) {
          setUsers((prev) => {
            const byEmail = new Map(prev.map((u) => [u.email.toLowerCase(), u]));
            usersRes.data.forEach((u) => {
              const key = String(u.email || '').toLowerCase();
              const existing = byEmail.get(key);
              byEmail.set(key, {
                id: u.id,
                name: u.name,
                email: u.email,
                password: existing ? existing.password : 'admin123',
                role: u.role || 'Cashier',
                status: u.status || 'Active',
                lastLogin: u.last_login || u.lastLogin || 'Never'
              });
            });
            return Array.from(byEmail.values());
          });
        }
      } catch (err) {
        console.error('Supabase sync error:', err);
      }
    };

    syncCloudData();
    return () => { cancelled = true; };
  }, []);

  // UI & Navigation state
  const [authMode, setAuthMode] = useState('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '' });
  const [otpStep, setOtpStep] = useState(null); // null | { mode: 'login' | 'signup', email, user, code }
  const [otpInput, setOtpInput] = useState('');
  const [otpStatus, setOtpStatus] = useState('');

  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);

  // POS state
  const [posSearch, setPosSearch] = useState('');
  const [posCategory, setPosCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('Walk-in Farmer');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [discount, setDiscount] = useState(0);

  // Inventory form state
  const [invSearch, setInvSearch] = useState('');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: '', sku: '', category: 'Seeds', packUnit: 'Pack', sellingUnit: 'Pack',
    stock: 0, minReorder: 10, buyingPrice: 0, sellingPrice: 0, expiryDate: '', supplier: ''
  });

  // Finance / Report state
  const [reportMode, setReportMode] = useState('daily');
  const [reportDate, setReportDate] = useState(getTodayStr());
  const [reportMonth, setReportMonth] = useState(getTodayStr().slice(0, 7));
  const [expenseForm, setExpenseForm] = useState({ description: '', category: 'Utilities', amount: '' });
  const [purchaseForm, setPurchaseForm] = useState({ description: '', supplier: '', type: 'Cash', amount: '' });
  const [debtForm, setDebtForm] = useState({ customer: '', amount: '' });

  // Admin state
  const [newUserForm, setNewUserForm] = useState({ name: '', email: '', password: '', role: 'Cashier' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  const addAuditLog = (action, actorEmail) => {
    const nowStr = new Date().toLocaleString();
    setAuditLogs((prev) => [
      {
        id: 'AUD-' + Math.floor(100 + Math.random() * 900),
        time: nowStr,
        user: actorEmail || (currentUser ? currentUser.email : 'system'),
        action: action
      },
      ...prev.slice(0, 49)
    ]);
  };

  // --- AUTH HANDLERS (with 6-digit Email OTP Code) ---
  const sendOtpCode = async (email, mode, userObj) => {
    setOtpStatus('');
    setOtpInput('');
    if (supabase && supabase.auth && typeof supabase.auth.signInWithOtp === 'function') {
      try {
        const { error } = await supabase.auth.signInWithOtp({
          email: email,
          options: { shouldCreateUser: mode === 'signup' }
        });
        if (error) {
          setAuthError(error.message || 'Could not send verification code.');
          return;
        }
        setOtpStep({ mode, email, user: userObj, code: null });
        setOtpStatus('A 6-digit verification code has been sent to ' + email);
        showToast('Verification code sent to ' + email);
        return;
      } catch (err) {
        setAuthError('Failed to send email code. Please try again.');
        return;
      }
    }
    // Local / Preview fallback code so the flow can be tested without Supabase Auth
    const demoCode = String(Math.floor(100000 + Math.random() * 900000));
    setOtpStep({ mode, email, user: userObj, code: demoCode });
    setOtpStatus('Demo mode code for ' + email + ': ' + demoCode);
    showToast('Verification code generated: ' + demoCode, 'info');
  };

 ror('');
 const handleLogin = async (e) => {
  e.preventDefault();
  setAuthError('');
  const db = supabase || window.__SUPABASE_CLIENT__;
  if (!db) {
    setAuthError('Cloud connection is not ready. Please refresh.');
    return;
  }

  const email = loginEmail.trim().toLowerCase();
  const { data, error } = await db.auth.signInWithPassword({
    email,
    password: loginPassword,
  });

  if (error) {
    setAuthError(error.message || 'Invalid email or password.');
    return;
  }

  if (rememberMe) {
    localStorage.setItem('ibuma_saved_email', email);
  } else {
    localStorage.removeItem('ibuma_saved_email');
  }

  const matched = users.find((u) => u.email.toLowerCase() === email);
  setCurrentUser(
    matched || {
      id: data.user.id,
      email: data.user.email,
      name: data.user.user_metadata?.name || email.split('@')[0],
      role: data.user.user_metadata?.role || 'Cashier',
      status: 'Active',
    }
  );
  showToast('Welcome back!');
};


  const handleSignup = async (e) => {
  e.preventDefault();
  setAuthError('');
  const db = supabase || window.__SUPABASE_CLIENT__;
  if (!db) {
    setAuthError('Cloud connection is not ready. Please refresh.');
    return;
 const handleForgotPassword = async () => {
  setAuthError('');
  const db = supabase || window.__SUPABASE_CLIENT__;
  if (!db) {
    setAuthError('Cloud connection is not ready. Please refresh.');
    return;
  }

  const email = loginEmail.trim().toLowerCase();
  if (!email) {
    setAuthError('Please enter your email address first, then click Forgot password.');
    return;
  }

  const { error } = await db.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/?mode=reset`,
  });

  if (error) {
    setAuthError(error.message || 'Could not send reset link.');
    return;
  }

  showToast('Password reset link sent! Check your email inbox.');
};
 }

  const nameClean = signupForm.name.trim();
  const emailClean = signupForm.email.trim().toLowerCase();
  if (!nameClean || !emailClean || signupForm.password.length < 6) {
    setAuthError('Please fill all fields (password min 6 characters).');
    return;
  }

  const { data, error } = await db.auth.signUp({
    email: emailClean,
    password: signupForm.password,
    options: {
      data: { name: nameClean, role: 'Cashier' },
      emailRedirectTo: window.location.origin,
    },
  });

  if (error) {
    setAuthError(error.message || 'Could not create account.');
    return;
  }

  // Also add to local users list without storing raw password
  const newUser = {
    id: data.user?.id || 'USR-' + Math.floor(10 + Math.random() * 89),
    name: nameClean,
    email: emailClean,
    role: 'Cashier',
    status: 'Active',
  };
  setUsers((prev) =>
    prev.some((u) => u.email.toLowerCase() === emailClean) ? prev : [...prev, newUser]
  );

  showToast('Account created! Check your email to confirm your address.');
  setAuthMode('login');
};


  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpStep) return;
    setAuthError('');
    const entered = otpInput.trim();
    if (entered.length < 6) {
      setAuthError('Please enter the 6-digit code sent to your email.');
      return;
    }

    if (supabase && supabase.auth && typeof supabase.auth.verifyOtp === 'function' && !otpStep.code) {
      try {
        const { error } = await supabase.auth.verifyOtp({
          email: otpStep.email,
          token: entered,
          type: 'email'
        });
        if (error) {
          setAuthError(error.message || 'Invalid or expired code.');
          return;
        }
      } catch (err) {
        setAuthError('Could not verify code. Please try again.');
        return;
      }
    } else if (otpStep.code && entered !== otpStep.code) {
      setAuthError('Incorrect verification code. Please check and try again.');
      return;
    }

    const nowStr = new Date().toLocaleString();
    const targetUser = { ...otpStep.user, lastLogin: nowStr };

    if (otpStep.mode === 'signup') {
      setUsers((prev) => [...prev, targetUser]);
      if (supabase) {
        (supabase || window.__SUPABASE_CLIENT__).from('app_users').upsert([{
          id: targetUser.id,
          name: targetUser.name,
          email: targetUser.email,
          role: targetUser.role,
          status: targetUser.status,
          last_login: targetUser.lastLogin
        }]).then(({ error }) => {
          if (error) console.error('Signup sync error:', error);
        });
      }
      addAuditLog('Self-registered & verified account: ' + targetUser.email + ' (Cashier)', targetUser.email);
      setSignupForm({ name: '', email: '', password: '' });
      showToast('Email verified! Account created.');
    } else {
      setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? targetUser : u)));
      addAuditLog('Signed in with email OTP (' + targetUser.role + ')', targetUser.email);
      setLoginEmail('');
      setLoginPassword('');
      showToast('Welcome back, ' + targetUser.name);
    }

    setCurrentUser(targetUser);
    setOtpStep(null);
    setOtpInput('');
    setOtpStatus('');
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    if (currentUser) {
      addAuditLog('Signed out of portal', currentUser.email);
    }
    setCurrentUser(null);
    setCart([]);
  };

  // --- ADMIN USER HANDLERS ---
  const handleAddUser = (e) => {
    e.preventDefault();
    const emailClean = newUserForm.email.trim().toLowerCase();
    if (!newUserForm.name.trim() || !emailClean || !newUserForm.password) return;
    if (users.some((u) => u.email.toLowerCase() === emailClean)) {
      showToast('Email already exists', 'error');
      return;
    }
    const created = {
      id: 'USR-' + Math.floor(10 + Math.random() * 89),
      name: newUserForm.name.trim(),
      email: emailClean,
      password: newUserForm.password,
      role: newUserForm.role,
      status: 'Active',
      lastLogin: 'Never'
    };
    setUsers((prev) => [...prev, created]);
    if (supabase) {
      (supabase || window.__SUPABASE_CLIENT__).from('app_users').upsert([{
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role,
        status: created.status,
        last_login: created.lastLogin
      }]).then(({ error }) => {
        if (error) console.error('User sync error:', error);
      });
    }
    addAuditLog('Created user account: ' + created.email + ' (' + created.role + ')');
    setNewUserForm({ name: '', email: '', password: '', role: 'Cashier' });
    showToast('Added user ' + created.name);
  };

  const handleToggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active';
        if (supabase) {
          (supabase || window.__SUPABASE_CLIENT__).from('app_users').update({ status: nextStatus }).eq('id', u.id).then(({ error }) => {
            if (error) console.error('User status sync error:', error);
          });
        }
        addAuditLog('Changed status of ' + u.email + ' to ' + nextStatus);
        return { ...u, status: nextStatus };
      })
    );
  };

  const handleDeleteUser = (id, email) => {
    if (currentUser && currentUser.id === id) {
      showToast('You cannot delete your own account', 'error');
      return;
    }
    setUsers((prev) => prev.filter((u) => u.id !== id));
    if (supabase) {
      (supabase || window.__SUPABASE_CLIENT__).from('app_users').delete().eq('id', id).then(({ error }) => {
        if (error) console.error('User delete sync error:', error);
      });
    }
    addAuditLog('Deleted user account: ' + email);
    showToast('Removed user ' + email, 'info');
  };

  // --- POS & INVENTORY HANDLERS ---
  const addToCart = (product) => {
    if (product.stock <= 0) {
      showToast('Out of stock!', 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) {
          showToast('Maximum available stock reached', 'error');
          return prev;
        }
        return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const prod = products.find((p) => p.id === id);
          const nextQty = item.qty + delta;
          if (prod && nextQty > prod.stock) {
            showToast('Not enough stock available', 'error');
            return item;
          }
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.sellingPrice * item.qty, 0),
    [cart]
  );
  const cartTotal = Math.max(0, cartSubtotal - Number(discount || 0));
  const cartProfit = useMemo(() => {
    const cost = cart.reduce((sum, item) => sum + item.buyingPrice * item.qty, 0);
    return cartTotal - cost;
  }, [cart, cartTotal]);

  const handleCompleteSale = () => {
    if (cart.length === 0) return;
    const saleRecord = {
      id: 'SAL-' + Date.now().toString().slice(-6),
      date: getTodayStr(),
      timestamp: new Date().toLocaleTimeString(),
      customer: customerName.trim() || 'Walk-in Farmer',
      paymentMethod: paymentMethod,
      items: cart.map((c) => ({ id: c.id, name: c.name, qty: c.qty, price: c.sellingPrice })),
      subtotal: cartSubtotal,
      discount: Number(discount || 0),
      total: cartTotal,
      profit: cartProfit
    };
    setSales((prev) => [saleRecord, ...prev]);
    const updatedProducts = products.map((p) => {
      const sold = cart.find((c) => c.id === p.id);
      return sold ? { ...p, stock: Math.max(0, p.stock - sold.qty) } : p;
    });
    setProducts(updatedProducts);

    if (supabase) {
      (supabase || window.__SUPABASE_CLIENT__).from('sales').insert([{
        id: saleRecord.id,
        date: saleRecord.date,
        timestamp: saleRecord.timestamp,
        customer: saleRecord.customer,
        payment_method: saleRecord.paymentMethod,
        items: saleRecord.items,
        subtotal: saleRecord.subtotal,
        discount: saleRecord.discount,
        total: saleRecord.total,
        profit: saleRecord.profit
      }]).then(({ error }) => {
        if (error) console.error('Sale sync error:', error);
      });

      cart.forEach((sold) => {
        const prod = updatedProducts.find((p) => p.id === sold.id);
        if (prod) {
          (supabase || window.__SUPABASE_CLIENT__).from('products').update({
            stock: prod.stock,
            updated_at: new Date().toISOString()
          }).eq('id', prod.id).then(({ error }) => {
            if (error) console.error('Stock sync error:', error);
          });
        }
      });
    }

    addAuditLog('Completed sale ' + saleRecord.id + ' for ' + formatTZS(saleRecord.total));
    setCart([]);
    setDiscount(0);
    setCustomerName('Walk-in Farmer');
    showToast('Sale ' + saleRecord.id + ' completed!');
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name.trim()) return;
    if (editingProductId) {
      const updated = {
        sku: newProduct.sku.trim(),
        name: newProduct.name.trim(),
        category: newProduct.category,
        packUnit: newProduct.packUnit || 'Unit',
        sellingUnit: newProduct.sellingUnit || 'Unit',
        stock: Number(newProduct.stock || 0),
        minReorder: Number(newProduct.minReorder || 10),
        buyingPrice: Number(newProduct.buyingPrice || 0),
        sellingPrice: Number(newProduct.sellingPrice || 0),
        expiryDate: newProduct.expiryDate,
        supplier: newProduct.supplier.trim()
      };
      setProducts((prev) =>
        prev.map((p) => (p.id === editingProductId ? { ...p, ...updated, sku: updated.sku || p.sku } : p))
      );
      if (supabase) {
        (supabase || window.__SUPABASE_CLIENT__).from('products').update({
          sku: updated.sku,
          name: updated.name,
          category: updated.category,
          pack_unit: updated.packUnit,
          selling_unit: updated.sellingUnit,
          stock: updated.stock,
          min_reorder: updated.minReorder,
          buying_price: updated.buyingPrice,
          selling_price: updated.sellingPrice,
          expiry_date: updated.expiryDate,
          supplier: updated.supplier,
          updated_at: new Date().toISOString()
        }).eq('id', editingProductId).then(({ error }) => {
          if (error) console.error('Product update sync error:', error);
        });
      }
      addAuditLog('Updated product details: ' + newProduct.name.trim());
      showToast('Updated ' + newProduct.name.trim());
    } else {
      const created = {
        id: 'PRD-' + Math.floor(100 + Math.random() * 900),
        sku: newProduct.sku.trim() || 'SKU-' + Math.floor(100 + Math.random() * 900),
        name: newProduct.name.trim(),
        category: newProduct.category,
        packUnit: newProduct.packUnit || 'Unit',
        sellingUnit: newProduct.sellingUnit || 'Unit',
        stock: Number(newProduct.stock || 0),
        minReorder: Number(newProduct.minReorder || 10),
        buyingPrice: Number(newProduct.buyingPrice || 0),
        sellingPrice: Number(newProduct.sellingPrice || 0),
        expiryDate: newProduct.expiryDate,
        supplier: newProduct.supplier.trim()
      };
      setProducts((prev) => [created, ...prev]);
      if (supabase) {
        (supabase || window.__SUPABASE_CLIENT__).from('products').upsert([{
          id: created.id,
          sku: created.sku,
          name: created.name,
          category: created.category,
          pack_unit: created.packUnit,
          selling_unit: created.sellingUnit,
          stock: created.stock,
          min_reorder: created.minReorder,
          buying_price: created.buyingPrice,
          selling_price: created.sellingPrice,
          expiry_date: created.expiryDate,
          supplier: created.supplier
        }]).then(({ error }) => {
          if (error) console.error('Product insert sync error:', error);
        });
      }
      addAuditLog('Added product: ' + created.name);
      showToast('Added ' + created.name + ' to inventory');
    }
    setNewProduct({
      name: '', sku: '', category: 'Seeds', packUnit: 'Pack', sellingUnit: 'Pack',
      stock: 0, minReorder: 10, buyingPrice: 0, sellingPrice: 0, expiryDate: '', supplier: ''
    });
    setEditingProductId(null);
    setShowAddProduct(false);
  };

  const handleEditProduct = (product) => {
    setEditingProductId(product.id);
    setNewProduct({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || 'Seeds',
      packUnit: product.packUnit || 'Pack',
      sellingUnit: product.sellingUnit || 'Pack',
      stock: product.stock || 0,
      minReorder: product.minReorder || 10,
      buyingPrice: product.buyingPrice || 0,
      sellingPrice: product.sellingPrice || 0,
      expiryDate: product.expiryDate || '',
      supplier: product.supplier || ''
    });
    setShowAddProduct(true);
  };

  const handleAdjustStock = (id, delta) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextStock = Math.max(0, p.stock + delta);
        if (supabase) {
          (supabase || window.__SUPABASE_CLIENT__).from('products').update({
            stock: nextStock,
            updated_at: new Date().toISOString()
          }).eq('id', p.id).then(({ error }) => {
            if (error) console.error('Stock adjust sync error:', error);
          });
        }
        return { ...p, stock: nextStock };
      })
    );
  };

  const handleDeleteProduct = (id, name) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (supabase) {
      (supabase || window.__SUPABASE_CLIENT__).from('products').delete().eq('id', id).then(({ error }) => {
        if (error) console.error('Product delete sync error:', error);
      });
    }
    addAuditLog('Removed product: ' + name);
    showToast('Removed ' + name, 'info');
  };

  // --- FINANCE HANDLERS ---
  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!expenseForm.description.trim() || !expenseForm.amount) return;
    const rec = {
      id: 'EXP-' + Math.floor(1000 + Math.random() * 9000),
      description: expenseForm.description.trim(),
      category: expenseForm.category,
      amount: Number(expenseForm.amount),
      date: reportDate
    };
    setExpenses((prev) => [rec, ...prev]);
    if (supabase) {
      (supabase || window.__SUPABASE_CLIENT__).from('expenses').insert([rec]).then(({ error }) => {
        if (error) console.error('Expense sync error:', error);
      });
    }
    addAuditLog('Recorded expense: ' + rec.description + ' (' + formatTZS(rec.amount) + ')');
    setExpenseForm({ description: '', category: 'Utilities', amount: '' });
    showToast('Expense recorded');
  };

  const handleAddPurchase = (e) => {
    e.preventDefault();
    if (!purchaseForm.description.trim() || !purchaseForm.amount) return;
    const rec = {
      id: 'PUR-' + Math.floor(1000 + Math.random() * 9000),
      description: purchaseForm.description.trim(),
      supplier: purchaseForm.supplier.trim(),
      type: purchaseForm.type,
      amount: Number(purchaseForm.amount),
      date: reportDate
    };
    setPurchases((prev) => [rec, ...prev]);
    if (supabase) {
      (supabase || window.__SUPABASE_CLIENT__).from('purchases_log').insert([rec]).then(({ error }) => {
        if (error) console.error('Purchase sync error:', error);
      });
    }
    addAuditLog('Recorded stock purchase: ' + rec.description);
    setPurchaseForm({ description: '', supplier: '', type: 'Cash', amount: '' });
    showToast('Purchase recorded');
  };

  const handleAddDebtCollection = (e) => {
    e.preventDefault();
    if (!debtForm.customer.trim() || !debtForm.amount) return;
    const rec = {
      id: 'DBT-' + Math.floor(1000 + Math.random() * 9000),
      customer: debtForm.customer.trim(),
      amount: Number(debtForm.amount),
      date: reportDate
    };
    setDebtCollections((prev) => [rec, ...prev]);
    if (supabase) {
      (supabase || window.__SUPABASE_CLIENT__).from('debt_collections').insert([rec]).then(({ error }) => {
        if (error) console.error('Debt sync error:', error);
      });
    }
    addAuditLog('Collected debt from ' + rec.customer + ' (' + formatTZS(rec.amount) + ')');
    setDebtForm({ customer: '', amount: '' });
    showToast('Debt collection logged');
  };

  // --- COMPUTED METRICS ---
  const todayStr = getTodayStr();
  const todaySales = useMemo(() => sales.filter((s) => s.date === todayStr), [sales, todayStr]);
  const todayRevenue = useMemo(() => todaySales.reduce((sum, s) => sum + s.total, 0), [todaySales]);
  const todayProfit = useMemo(() => todaySales.reduce((sum, s) => sum + (s.profit || 0), 0), [todaySales]);
  const lowStockItems = useMemo(() => products.filter((p) => p.stock <= p.minReorder), [products]);
  const inventoryValue = useMemo(
    () => products.reduce((sum, p) => sum + p.stock * p.buyingPrice, 0),
    [products]
  );

  const daySales = useMemo(() => sales.filter((s) => s.date === reportDate), [sales, reportDate]);
  const dayExpenses = useMemo(() => expenses.filter((e) => e.date === reportDate), [expenses, reportDate]);
  const dayPurchases = useMemo(() => purchases.filter((p) => p.date === reportDate), [purchases, reportDate]);
  const dayDebts = useMemo(() => debtCollections.filter((d) => d.date === reportDate), [debtCollections, reportDate]);

  const dayRevenue = daySales.reduce((s, x) => s + x.total, 0);
  const dayProfit = daySales.reduce((s, x) => s + (x.profit || 0), 0);
  const dayExpenseTotal = dayExpenses.reduce((s, x) => s + x.amount, 0);
  const dayPurchaseTotal = dayPurchases.reduce((s, x) => s + x.amount, 0);
  const dayDebtTotal = dayDebts.reduce((s, x) => s + x.amount, 0);
  const dayNetCash = dayRevenue + dayDebtTotal - dayExpenseTotal - dayPurchaseTotal;

  const monthSales = useMemo(() => sales.filter((s) => s.date && s.date.startsWith(reportMonth)), [sales, reportMonth]);
  const monthExpenses = useMemo(() => expenses.filter((e) => e.date && e.date.startsWith(reportMonth)), [expenses, reportMonth]);
  const monthPurchases = useMemo(() => purchases.filter((p) => p.date && p.date.startsWith(reportMonth)), [purchases, reportMonth]);
  const monthDebts = useMemo(() => debtCollections.filter((d) => d.date && d.date.startsWith(reportMonth)), [debtCollections, reportMonth]);

  const monthRevenue = monthSales.reduce((s, x) => s + x.total, 0);
  const monthProfit = monthSales.reduce((s, x) => s + (x.profit || 0), 0);
  const monthExpenseTotal = monthExpenses.reduce((s, x) => s + x.amount, 0);
  const monthPurchaseTotal = monthPurchases.reduce((s, x) => s + x.amount, 0);
  const monthDebtTotal = monthDebts.reduce((s, x) => s + x.amount, 0);
  const monthNetCash = monthRevenue + monthDebtTotal - monthExpenseTotal - monthPurchaseTotal;

  const inventoryAnalysis = useMemo(() => {
    const outOfStock = products.filter((p) => p.stock <= 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock <= p.minReorder);
    const expiringSoon = products.filter((p) => {
      const days = getDaysUntilExpiry(p.expiryDate);
      return days !== null && days >= 0 && days <= 60;
    });
    const expired = products.filter((p) => {
      const days = getDaysUntilExpiry(p.expiryDate);
      return days !== null && days < 0;
    });

    const soldCounts = {};
    const targetSales = reportMode === 'monthly' ? monthSales : daySales;
    targetSales.forEach((s) => {
      if (s.items && Array.isArray(s.items)) {
        s.items.forEach((it) => {
          soldCounts[it.name] = (soldCounts[it.name] || 0) + it.qty;
        });
      }
    });
    const topSellers = Object.entries(soldCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const recommendations = [];
    if (outOfStock.length > 0) {
      recommendations.push('URGENT RESTOCK: ' + outOfStock.map((p) => p.name).join(', ') + ' are completely out of stock.');
    }
    if (lowStock.length > 0) {
      recommendations.push('REORDER SOON: ' + lowStock.map((p) => p.name + ' (' + p.stock + ' left)').join(', ') + ' are at or below minimum reorder level.');
    }
    if (expired.length > 0) {
      recommendations.push('REMOVE EXPIRED: ' + expired.map((p) => p.name).join(', ') + ' have passed their expiry date. Remove from active shelf.');
    }
    if (expiringSoon.length > 0) {
      recommendations.push('PROMOTE EXPIRING STOCK: Run discounts or prioritize selling ' + expiringSoon.map((p) => p.name).join(', ') + ' (expiring within 60 days).');
    }
    if (recommendations.length === 0) {
      recommendations.push('HEALTHY INVENTORY: Stock levels and expiry dates look good. Keep tracking daily sales.');
    }

    return { outOfStock, lowStock, expiringSoon, expired, topSellers, recommendations };
  }, [products, daySales, monthSales, reportMode]);

  const chartData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const total = sales.filter((s) => s.date === dateStr).reduce((sum, s) => sum + s.total, 0);
      days.push({ name: dateStr.slice(5), sales: total });
    }
    return days;
  }, [sales]);

  const copyDailySummary = () => {
    const isMonthly = reportMode === 'monthly';
    const header = isMonthly
      ? 'IBUMA AGRICULTURAL SOLUTIONS - Monthly Report (' + reportMonth + ')'
      : 'IBUMA AGRICULTURAL SOLUTIONS - Daily Report (' + reportDate + ')';
    const rev = isMonthly ? monthRevenue : dayRevenue;
    const prof = isMonthly ? monthProfit : dayProfit;
    const dbt = isMonthly ? monthDebtTotal : dayDebtTotal;
    const exp = isMonthly ? monthExpenseTotal : dayExpenseTotal;
    const pur = isMonthly ? monthPurchaseTotal : dayPurchaseTotal;
    const net = isMonthly ? monthNetCash : dayNetCash;

    const lines = [
      header,
      'Sales Revenue: ' + formatTZS(rev),
      'Gross Profit: ' + formatTZS(prof),
      'Debt Collected: ' + formatTZS(dbt),
      'Expenses: ' + formatTZS(exp),
      'Stock Purchases: ' + formatTZS(pur),
      'Net Cash Position: ' + formatTZS(net),
      '',
      '--- INVENTORY ANALYSIS & RECOMMENDATIONS ---',
      'Total Products: ' + products.length + ' | Low Stock: ' + inventoryAnalysis.lowStock.length + ' | Out of Stock: ' + inventoryAnalysis.outOfStock.length,
      ...inventoryAnalysis.recommendations.map((r) => '- ' + r)
    ];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(lines.join('\n'));
      showToast((isMonthly ? 'Monthly' : 'Daily') + ' report copied! Paste to WhatsApp or Email.');
    }
  };

  // --- LOGIN / SIGNUP PORTAL ---
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-emerald-100">
          <div className="bg-emerald-800 px-6 py-8 text-center text-white">
            <img
              src="/1001173143.png"
              alt="IBUMA Logo"
              className="w-20 h-20 mx-auto mb-3 rounded-2xl object-cover bg-white p-1 shadow-md"
            />
            <h1 className="text-xl font-bold tracking-wide">IBUMA AGRICULTURAL SOLUTIONS</h1>
            <p className="text-emerald-200 text-xs mt-1">Agrovet POS & Inventory Management Portal</p>
          </div>

          <div className="p-6">
            <div className="flex rounded-xl bg-slate-100 p-1 mb-5">
              <button
                type="button"
                onClick={() => { setAuthMode('login'); setAuthError(''); }}
                className={'flex-1 py-2 text-sm font-semibold rounded-lg transition ' + (authMode === 'login' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500')}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('signup'); setAuthError(''); }}
                className={'flex-1 py-2 text-sm font-semibold rounded-lg transition ' + (authMode === 'signup' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-500')}
              >
                Create Account
              </button>
            </div>

            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {otpStep ? (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                {otpStatus && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                    {otpStatus}
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Enter 6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-center text-lg tracking-widest font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-md transition"
                >
                  Verify Code & Continue
                </button>
                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => sendOtpCode(otpStep.email, otpStep.mode, otpStep.user)}
                    className="text-emerald-700 font-semibold hover:underline"
                  >
                    Resend code
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOtpStep(null); setOtpInput(''); setAuthError(''); setOtpStatus(''); }}
                    className="text-slate-500 hover:text-slate-700"
                  >
                    Back
                  </button>
                </div>
              </form>
            ) : authMode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    autoComplete="username"

                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    autoComplete="current-password"

                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div className="flex items-center justify-between text-xs pt-1">
  <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
    <input
      type="checkbox"
      checked={rememberMe}
      onChange={(e) => setRememberMe(e.target.checked)}
      className="rounded border-slate-300"
    />
    Save login details
  </label>
  <button
    type="button"
    onClick={handleForgotPassword}
    className="font-semibold text-emerald-700 hover:underline"
  >
    Forgot password?
  </button>
</div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-md transition"
                >
                  Sign In to Portal
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={signupForm.name}
                    onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                    placeholder="e.g. John Mwamba"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={signupForm.email}
                    onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                    placeholder="name@ibuma.co.tz"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={signupForm.password}
                    onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                    placeholder="Create a strong password"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm shadow-md transition"
                >
                  Register Account
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- MAIN APP SHELL ---
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', label: 'Point of Sale', icon: ShoppingCart },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'reports', label: 'Reports & Finance', icon: BarChart3 },
    ...(currentUser.role === 'Admin' ? [{ id: 'admin', label: 'Admin Panel', icon: ShieldCheck }] : [])
  ];

  const filteredPosProducts = products.filter((p) => {
    const matchCat = posCategory === 'All' || p.category === posCategory;
    const matchQuery = p.name.toLowerCase().includes(posSearch.toLowerCase()) || p.sku.toLowerCase().includes(posSearch.toLowerCase());
    return matchCat && matchQuery;
  });

  const filteredInvProducts = products.filter(
    (p) => p.name.toLowerCase().includes(invSearch.toLowerCase()) || p.sku.toLowerCase().includes(invSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row font-sans">
      {toast && (
        <div
          className={'fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white flex items-center gap-2 ' + (toast.type === 'error' ? 'bg-red-600' : toast.type === 'info' ? 'bg-slate-800' : 'bg-emerald-700')}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast.message}</span>
        </div>
      )}

      <aside className="w-full md:w-64 bg-emerald-950 text-white flex flex-col shrink-0">
        <div className="p-5 border-b border-emerald-900">
          <img
            src="/1001173143.png"
            alt="IBUMA Logo"
            className="w-10 h-10 rounded-xl object-cover bg-white p-0.5 mb-2"
          />
          <h2 className="font-bold text-base tracking-wide text-emerald-100">IBUMA AGROVET</h2>
          <p className="text-xs text-emerald-400 mt-0.5">{currentUser.name} • {currentUser.role}</p>
          <p className="text-[11px] text-emerald-300/80 mt-1">
            {(supabase || window.__SUPABASE_CLIENT__) ? 'Cloud Sync: Connected' : 'Cloud Sync: Local Mode'}


          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-x-auto flex md:flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition whitespace-nowrap ' + (active ? 'bg-emerald-700 text-white shadow' : 'text-emerald-200 hover:bg-emerald-900')}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-emerald-900">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-900 hover:bg-red-600/90 text-emerald-100 hover:text-white text-sm font-medium transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto max-h-screen">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-emerald-800 to-teal-700 text-white p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">IBUMA AGRICULTURAL SOLUTIONS</h1>
                <p className="text-emerald-100 text-sm mt-1">Real-time Agrovet Sales, Inventory & Financial Overview</p>
              </div>
              <button
                onClick={() => setActiveTab('pos')}
                className="px-5 py-2.5 rounded-xl bg-white text-emerald-900 font-semibold text-sm hover:bg-emerald-50 transition shrink-0"
              >
                Open Point of Sale
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                  <span>Today Revenue</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-2">{formatTZS(todayRevenue)}</div>
                <div className="text-xs text-slate-500 mt-1">{todaySales.length} transactions today</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                  <span>Today Profit</span>
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold text-emerald-700 mt-2">{formatTZS(todayProfit)}</div>
                <div className="text-xs text-slate-500 mt-1">Estimated gross margin</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                  <span>Stock Value</span>
                  <Wallet className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-2">{formatTZS(inventoryValue)}</div>
                <div className="text-xs text-slate-500 mt-1">{products.length} total SKUs</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                  <span>Low Stock Alerts</span>
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-bold text-amber-600 mt-2">{lowStockItems.length}</div>
                <div className="text-xs text-slate-500 mt-1">Items need reordering</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4">7-Day Sales Trend (TZS)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(val) => formatTZS(val)} />
                      <Area type="monotone" dataKey="sales" stroke="#059669" fill="#d1fae5" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-3">Low Stock Watchlist</h3>
                {lowStockItems.length === 0 ? (
                  <p className="text-sm text-slate-500">All products are well stocked.</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {lowStockItems.map((item) => (
                      <div key={item.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold text-slate-800">{item.name}</div>
                          <div className="text-xs text-amber-700">Min: {item.minReorder} {item.sellingUnit}</div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-200 text-amber-900 text-xs font-bold">
                          {item.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={posSearch}
                    onChange={(e) => setPosSearch(e.target.value)}
                    placeholder="Search products by name or SKU..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <select
                  value={posCategory}
                  onChange={(e) => setPosCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredPosProducts.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p)}
                    className="text-left bg-white p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                        {p.category}
                      </span>
                      <div className="font-semibold text-sm text-slate-900 mt-2">{p.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{p.packUnit}</div>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="font-bold text-emerald-700 text-sm">{formatTZS(p.sellingPrice)}</span>
                      <span className={'text-xs font-medium ' + (p.stock <= p.minReorder ? 'text-amber-600' : 'text-slate-500')}>
                        Stock: {p.stock}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col h-fit sticky top-4">
              <h3 className="font-bold text-slate-900 text-lg mb-3 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-emerald-700" />
                Current Sale
              </h3>

              <div className="space-y-2 max-h-64 overflow-y-auto mb-4">
                {cart.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">Tap a product to add to cart</p>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-800 truncate">{item.name}</div>
                        <div className="text-xs text-emerald-700 font-medium">{formatTZS(item.sellingPrice * item.qty)}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => updateCartQty(item.id, -1)} className="w-6 h-6 rounded-lg bg-slate-200 text-xs font-bold">-</button>
                        <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                        <button onClick={() => updateCartQty(item.id, 1)} className="w-6 h-6 rounded-lg bg-emerald-600 text-white text-xs font-bold">+</button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4 text-sm">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer Name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Cash">Cash</option>
                    <option value="M-Pesa / Mobile">M-Pesa / Mobile</option>
                    <option value="Credit / Debt">Credit / Debt</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    placeholder="Discount"
                    className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatTZS(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg text-slate-900">
                  <span>Total</span>
                  <span className="text-emerald-700">{formatTZS(cartTotal)}</span>
                </div>

                <button
                  onClick={handleCompleteSale}
                  disabled={cart.length === 0}
                  className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white font-bold text-sm transition shadow"
                >
                  Complete Sale
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-slate-900">Inventory Management</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => exportToCSV(products, ['id', 'sku', 'name', 'category', 'packUnit', 'sellingUnit', 'stock', 'minReorder', 'buyingPrice', 'sellingPrice', 'expiryDate', 'supplier'], 'ibuma_inventory.csv')}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium flex items-center gap-1.5 hover:bg-slate-50"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
                <button
                  onClick={() => {
                    if (showAddProduct) {
                      setShowAddProduct(false);
                      setEditingProductId(null);
                    } else {
                      setEditingProductId(null);
                      setNewProduct({
                        name: '', sku: '', category: 'Seeds', packUnit: 'Pack', sellingUnit: 'Pack',
                        stock: 0, minReorder: 10, buyingPrice: 0, sellingPrice: 0, expiryDate: '', supplier: ''
                      });
                      setShowAddProduct(true);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold flex items-center gap-1.5 hover:bg-emerald-800"
                >
                  <Plus className="w-4 h-4" /> {editingProductId ? 'Cancel Edit' : 'Add Product'}
                </button>
              </div>
            </div>

            {showAddProduct && (
              <form onSubmit={handleAddProduct} className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="sm:col-span-2 lg:col-span-4 font-bold text-sm text-emerald-800">
                  {editingProductId ? 'Edit Product & Stock Details' : 'Add New Agrovet Product'}
                </div>
                <input required placeholder="Product Name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input placeholder="SKU (Optional)" value={newProduct.sku} onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input placeholder="Supplier Name" value={newProduct.supplier} onChange={(e) => setNewProduct({ ...newProduct, supplier: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input placeholder="Pack Unit (e.g. 50kg Bag)" value={newProduct.packUnit} onChange={(e) => setNewProduct({ ...newProduct, packUnit: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input placeholder="Selling Unit (e.g. Bag)" value={newProduct.sellingUnit} onChange={(e) => setNewProduct({ ...newProduct, sellingUnit: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input type="number" placeholder="Stock Level" value={newProduct.stock} onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input type="number" placeholder="Min Reorder Level" value={newProduct.minReorder} onChange={(e) => setNewProduct({ ...newProduct, minReorder: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input type="number" placeholder="Buying Price (TZS)" value={newProduct.buyingPrice} onChange={(e) => setNewProduct({ ...newProduct, buyingPrice: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input type="number" placeholder="Selling Price (TZS)" value={newProduct.sellingPrice} onChange={(e) => setNewProduct({ ...newProduct, sellingPrice: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input type="date" value={newProduct.expiryDate} onChange={(e) => setNewProduct({ ...newProduct, expiryDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="py-2 rounded-xl bg-emerald-700 text-white font-semibold text-sm hover:bg-emerald-800">
                  {editingProductId ? 'Update Product' : 'Save Product'}
                </button>
              </form>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Filter inventory by name or SKU..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="p-3">Product</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Stock</th>
                      <th className="p-3">Buying Price</th>
                      <th className="p-3">Selling Price</th>
                      <th className="p-3">Expiry</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredInvProducts.map((p) => {
                      const daysExp = getDaysUntilExpiry(p.expiryDate);
                      const isLow = p.stock <= p.minReorder;
                      const isExpiring = daysExp !== null && daysExp <= 60;
                      return (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="p-3">
                            <div className="font-semibold text-slate-900">{p.name}</div>
                            <div className="text-xs text-slate-500">{p.sku} • {p.packUnit}</div>
                          </td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                              {p.category}
                            </span>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-1.5">
                              <button onClick={() => handleAdjustStock(p.id, -1)} className="w-6 h-6 rounded bg-slate-200 font-bold text-xs">-</button>
                              <span className={'font-bold min-w-[2rem] text-center ' + (isLow ? 'text-amber-600' : 'text-slate-900')}>{p.stock}</span>
                              <button onClick={() => handleAdjustStock(p.id, 1)} className="w-6 h-6 rounded bg-emerald-100 text-emerald-800 font-bold text-xs">+</button>
                            </div>
                          </td>
                          <td className="p-3 text-slate-600">{formatTZS(p.buyingPrice)}</td>
                          <td className="p-3 font-semibold text-emerald-700">{formatTZS(p.sellingPrice)}</td>
                          <td className="p-3">
                            {p.expiryDate ? (
                              <span className={'text-xs font-medium ' + (isExpiring ? 'text-red-600 font-bold' : 'text-slate-600')}>
                                {p.expiryDate}
                              </span>
                            ) : (
                              <span className="text-xs text-slate-400">N/A</span>
                            )}
                          </td>
                          <td className="p-3 text-right space-x-1 whitespace-nowrap">
                            <button onClick={() => handleEditProduct(p)} className="px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg">
                              Edit
                            </button>
                            <button onClick={() => handleDeleteProduct(p.id, p.name)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg align-middle">
                              <Trash2 className="w-4 h-4" />
                            </button>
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

        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-slate-900">
                  {reportMode === 'monthly' ? 'Monthly Report' : 'Daily Report'}
                </h2>
                <div className="flex rounded-xl bg-slate-200 p-1 text-xs font-semibold">
                  <button
                    onClick={() => setReportMode('daily')}
                    className={'px-3 py-1 rounded-lg transition ' + (reportMode === 'daily' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600')}
                  >
                    Daily
                  </button>
                  <button
                    onClick={() => setReportMode('monthly')}
                    className={'px-3 py-1 rounded-lg transition ' + (reportMode === 'monthly' ? 'bg-white text-emerald-800 shadow-sm' : 'text-slate-600')}
                  >
                    Monthly
                  </button>
                </div>
                {reportMode === 'daily' ? (
                  <input
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white"
                  />
                ) : (
                  <input
                    type="month"
                    value={reportMonth}
                    onChange={(e) => setReportMonth(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-sm bg-white"
                  />
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={copyDailySummary} className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium flex items-center gap-1.5 hover:bg-slate-50">
                  <Copy className="w-4 h-4" /> Copy / Share Report
                </button>
                <button onClick={() => window.print()} className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold flex items-center gap-1.5 hover:bg-emerald-800">
                  <Printer className="w-4 h-4" /> Print / PDF
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-xs text-slate-500">Sales Revenue</div>
                <div className="text-lg font-bold mt-1">{formatTZS(reportMode === 'monthly' ? monthRevenue : dayRevenue)}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-xs text-slate-500">Gross Profit</div>
                <div className="text-lg font-bold text-emerald-700 mt-1">{formatTZS(reportMode === 'monthly' ? monthProfit : dayProfit)}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-xs text-slate-500">Debt Collected</div>
                <div className="text-lg font-bold text-blue-700 mt-1">{formatTZS(reportMode === 'monthly' ? monthDebtTotal : dayDebtTotal)}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-xs text-slate-500">Expenses & Purchases</div>
                <div className="text-lg font-bold text-red-600 mt-1">{formatTZS(reportMode === 'monthly' ? (monthExpenseTotal + monthPurchaseTotal) : (dayExpenseTotal + dayPurchaseTotal))}</div>
              </div>
              <div className="bg-emerald-900 text-white p-4 rounded-2xl">
                <div className="text-xs text-emerald-200">Net Cash</div>
                <div className="text-lg font-bold mt-1">{formatTZS(reportMode === 'monthly' ? monthNetCash : dayNetCash)}</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                  Inventory Analysis & Recommendations
                </h3>
                <div className="flex gap-2 text-xs font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700">Out of Stock: {inventoryAnalysis.outOfStock.length}</span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">Low Stock: {inventoryAnalysis.lowStock.length}</span>
                  <span className="px-2.5 py-1 rounded-full bg-orange-100 text-orange-800">Expiring Soon: {inventoryAnalysis.expiringSoon.length}</span>
                </div>
              </div>

              <div className="space-y-2">
                {inventoryAnalysis.recommendations.map((rec, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800">
                    {rec}
                  </div>
                ))}
              </div>

              {inventoryAnalysis.topSellers.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">
                    Top Selling Items ({reportMode === 'monthly' ? reportMonth : reportDate})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {inventoryAnalysis.topSellers.map(([name, qty]) => (
                      <div key={name} className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-100 flex justify-between text-sm">
                        <span className="font-medium text-slate-800 truncate">{name}</span>
                        <span className="font-bold text-emerald-700 ml-2">{qty} sold</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <form onSubmit={handleAddExpense} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                <h3 className="font-bold text-sm text-slate-800">Log Expense</h3>
                <input required placeholder="Description" value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required type="number" placeholder="Amount (TZS)" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="w-full py-2 rounded-xl bg-slate-800 text-white text-sm font-semibold">Add Expense</button>
              </form>

              <form onSubmit={handleAddPurchase} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                <h3 className="font-bold text-sm text-slate-800">Log Stock Purchase</h3>
                <input required placeholder="Items / Description" value={purchaseForm.description} onChange={(e) => setPurchaseForm({ ...purchaseForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required type="number" placeholder="Amount (TZS)" value={purchaseForm.amount} onChange={(e) => setPurchaseForm({ ...purchaseForm, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="w-full py-2 rounded-xl bg-slate-800 text-white text-sm font-semibold">Add Purchase</button>
              </form>

              <form onSubmit={handleAddDebtCollection} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                <h3 className="font-bold text-sm text-slate-800">Log Debt Collection</h3>
                <input required placeholder="Customer Name" value={debtForm.customer} onChange={(e) => setDebtForm({ ...debtForm, customer: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required type="number" placeholder="Amount Paid (TZS)" value={debtForm.amount} onChange={(e) => setDebtForm({ ...debtForm, amount: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="w-full py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold">Record Collection</button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'admin' && currentUser.role === 'Admin' && (
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900">Admin Control Panel</h2>

            <form onSubmit={handleAddUser} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input required placeholder="Full Name" value={newUserForm.name} onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input required type="email" placeholder="Email" value={newUserForm.email} onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input required placeholder="Password" value={newUserForm.password} onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <select value={newUserForm.role} onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Cashier">Cashier</option>
                <option value="Manager">Manager</option>
                <option value="Admin">Admin</option>
              </select>
              <button type="submit" className="py-2 rounded-xl bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-1.5">
                <UserPlus className="w-4 h-4" /> Add Staff
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="p-3 font-semibold">{u.name}</td>
                      <td className="p-3">{u.email}</td>
                      <td className="p-3">{u.role}</td>
                      <td className="p-3">
                        <span className={'px-2 py-0.5 rounded-full text-xs font-semibold ' + (u.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700')}>
                          {u.status}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2">
                        <button onClick={() => handleToggleUserStatus(u.id)} className="text-xs px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100">
                          {u.status === 'Active' ? 'Suspend' : 'Activate'}
                        </button>
                        <button onClick={() => handleDeleteUser(u.id, u.email)} className="text-xs px-2.5 py-1 rounded-lg bg-red-50 text-red-700 hover:bg-red-100">
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" /> Recent Audit Activity
              </h3>
              <div className="space-y-2 max-h-60 overflow-y-auto text-xs">
                {auditLogs.length === 0 ? (
                  <p className="text-slate-400">No activity recorded yet.</p>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex justify-between gap-2">
                      <span><strong>{log.user}:</strong> {log.action}</span>
                      <span className="text-slate-400 shrink-0">{log.time}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
