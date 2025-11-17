import { useState, useEffect } from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
// components
import { PageBreadcrumb } from '../../components'

// API URLs
const API_URL = "https://api.ditokoku.id/api/order-transaction";
const PRODUCTS_API_URL = "https://api.ditokoku.id/api/products";
const USERS_API_URL = "https://api.ditokoku.id/api/users";
const AGEN_API_URL = "https://api.ditokoku.id/api/users/agen";
const TOPUP_API_URL = "https://api.ditokoku.id/api/tripay/topup";
const MONTHLY_FEE_API_URL = "https://api.ditokoku.id/api/deduct-saldo/history";

const LaporanDashboard = () => {
  // State Management
  const [activeTab, setActiveTab] = useState("ringkasan");
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states untuk transaksi
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;

  // Summary metrics
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [totalMarginKotor, setTotalMarginKotor] = useState(0);
  const [totalMarginBersih, setTotalMarginBersih] = useState(0);
  const [weeklyData, setWeeklyData] = useState([]);

  // Product states
  const [productStats, setProductStats] = useState(null);
  const [productRanks, setProductRanks] = useState([]);
  const [productFilters, setProductFilters] = useState({
    startDate: "",
    endDate: "",
    category: "",
    segment: "",
  });
  const [filteredProductRanks, setFilteredProductRanks] = useState([]);

  // User states
  const [userAnalytics, setUserAnalytics] = useState([]);
  const [userFilters, setUserFilters] = useState({
    startDate: "",
    endDate: "",
    segment: "",
    status: "",
  });
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [usersData, setUsersData] = useState([]);
  const [agenData, setAgenData] = useState([]);

  // Top-up states
  const [topUpTransactions, setTopUpTransactions] = useState([]);
  const [topUpStats, setTopUpStats] = useState(null);
  const [topUpFilters, setTopUpFilters] = useState({
    startDate: "",
    endDate: "",
    channel: "",
    status: "",
  });
  const [filteredTopUp, setFilteredTopUp] = useState([]);
  const [topUpCurrentPage, setTopUpCurrentPage] = useState(1);
  const topUpItemsPerPage = 10;

  // Saldo states
  const [saldoFilters, setSaldoFilters] = useState({
    date: new Date().toISOString().split('T')[0],
    searchAgen: "",
  });
  const [agenBalances, setAgenBalances] = useState([]);
  const [filteredAgenBalances, setFilteredAgenBalances] = useState([]);
  const [configPrice, setConfigPrice] = useState({ min_saldo: 25000, min_topup: 500000 });

  // Biaya bulanan states
  const [monthlyFees, setMonthlyFees] = useState([]);
  const [filteredMonthlyFees, setFilteredMonthlyFees] = useState([]);
  const [biayaFilters, setBiayaFilters] = useState({
    month: new Date().toISOString().slice(0, 7),
    searchAgen: "",
  });

  // Profit states
  const [profitFilters, setProfitFilters] = useState({
    startDate: "",
    endDate: "",
    category: "",
    segment: "",
  });
  const [profitAnalysis, setProfitAnalysis] = useState(null);

  // Helper Functions
  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const uniqueCategories = [...new Set(products.map(p => p.category_name).filter(Boolean))];
  const uniquePaymentMethods = [...new Set(topUpTransactions.map(t => t.payment_method).filter(Boolean))];

  // Fetch config price
  const fetchConfigPrice = async () => {
    try {
      const response = await fetch("https://api.ditokoku.id/api/config-price");
      const result = await response.json();
      if (result.success && result.data) {
        setConfigPrice({
          min_saldo: parseFloat(result.data.min_saldo),
          min_topup: parseFloat(result.data.min_topup)
        });
      }
    } catch (error) {
      console.error("Error fetching config price:", error);
    }
  };

  // Calculate metrics
  const calculateMetrics = (trx, prod) => {
    const productMap = prod.reduce((acc, p) => {
      acc[p.buyer_sku_code] = p;
      return acc;
    }, {});

    const weeklyGrouped = {};
    
    let totalRev = 0;
    let totalMarginKot = 0;
    let totalMarginBers = 0;

    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - diff);
    weekStart.setHours(0, 0, 0, 0);

    const daysOfWeek = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    
    daysOfWeek.forEach(day => {
      weeklyGrouped[day] = { gmv: 0, margin: 0 };
    });

    trx.forEach((t) => {
      const product = productMap[t.buyer_sku_code];
      const price = parseFloat(t.product.price || "0");
      const modal = parseFloat(product?.original_price || "0");
      const profit = price - modal;

      const trxDate = new Date(t.created_at);
      if (trxDate >= weekStart && trxDate <= today) {
        const dayIndex = trxDate.getDay();
        const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1;
        const dayName = daysOfWeek[adjustedIndex];
        
        weeklyGrouped[dayName].gmv += price;
        weeklyGrouped[dayName].margin += profit;
      }

      totalRev += price;
      
      if (["sukses", "success"].includes(t.status.toLowerCase())) {
        totalMarginKot += profit;
        totalMarginBers += profit - (price * 0.05);
      }
    });

    const weekly = daysOfWeek.map((day) => ({
      day,
      gmv: weeklyGrouped[day].gmv,
      margin: weeklyGrouped[day].margin,
    }));

    setWeeklyData(weekly);
    setTotalRevenue(totalRev);
    setTotalMarginKotor(totalMarginKot);
    setTotalMarginBersih(totalMarginBers);
    setTotalTransactions(trx.length);
  };

  // Calculate product stats
  const calculateProductStats = (trx, prod) => {
    if (trx.length === 0 || prod.length === 0) return;

    const map = new Map();

    trx.forEach((t) => {
      const sku = t.buyer_sku_code;
      const product = prod.find((p) => p.buyer_sku_code === sku);
      const priceJual = parseFloat(product?.priceTierTwo || product?.price || "0");
      const priceModal = parseFloat(product?.original_price || "0");

      if (!map.has(sku))
        map.set(sku, { trx: 0, sukses: 0, fail: 0, gmv: 0, profit: 0 });

      const item = map.get(sku);
      item.trx += 1;
      item.gmv += priceJual;
      item.profit += priceJual - priceModal;

      if (["sukses", "success"].includes(t.status.toLowerCase())) item.sukses += 1;
      else if (["gagal", "failed"].includes(t.status.toLowerCase())) item.fail += 1;
    });

    const arr = Array.from(map.entries()).map(([sku, data]) => {
      const product = prod.find((p) => p.buyer_sku_code === sku);
      const avgMargin = data.sukses > 0 ? data.profit / data.sukses : 0;
      const successRate = data.trx > 0 ? (data.sukses / data.trx) * 100 : 0;
      return {
        sku,
        name: product?.product_name || sku,
        category: product?.category_name || "",
        trxSukses: data.sukses,
        gmv: data.gmv,
        totalMargin: data.profit,
        avgMargin,
        successRate,
      };
    });

    const topGMV = [...arr].sort((a, b) => b.gmv - a.gmv)[0];
    const topProfit = [...arr].sort((a, b) => b.totalMargin - a.totalMargin)[0];
    const topTrx = [...arr].sort((a, b) => b.trxSukses - a.trxSukses)[0];
    const topFail = [...arr].sort((a, b) => a.successRate - b.successRate)[0];
    
    setProductStats({ topGMV, topProfit, topTrx, topFail });
    setProductRanks(arr.sort((a, b) => b.gmv - a.gmv));
  };

  // Calculate user analytics
  const calculateUserAnalytics = (trx, users, agen) => {
    if (trx.length === 0) return;

    const allUsers = new Map();
    
    users.forEach(user => {
      allUsers.set(user.id, {
        ...user,
        type: 'retail',
        nama_display: `${user.f_name || ''} ${user.l_name || ''}`.trim() || user.email || user.phone,
        is_active: user.status === 1
      });
    });
    
    agen.forEach(a => {
      allUsers.set(a.user_id, {
        ...a,
        type: 'agen',
        nama_display: a.nama_konter || `${a.f_name || ''} ${a.l_name || ''}`.trim(),
        is_active: a.is_active === 1
      });
    });

    const userTransactionMap = new Map();
    const productMap = products.reduce((acc, p) => {
      acc[p.buyer_sku_code] = p;
      return acc;
    }, {});

    trx.forEach((t) => {
      const userId = t.user?.id;
      if (!userId) return;

      const product = productMap[t.buyer_sku_code];
      const priceJual = parseFloat(t.product.price || "0");
      const priceModal = parseFloat(product?.original_price || "0");
      const margin = priceJual - priceModal;

      if (!userTransactionMap.has(userId)) {
        userTransactionMap.set(userId, {
          transactions: 0,
          successCount: 0,
          totalGMV: 0,
          totalMargin: 0,
          lastTransaction: t.created_at,
        });
      }

      const userStats = userTransactionMap.get(userId);
      userStats.transactions += 1;
      userStats.totalGMV += priceJual;
      
      if (["sukses", "success"].includes(t.status.toLowerCase())) {
        userStats.successCount += 1;
        userStats.totalMargin += margin;
      }

      if (new Date(t.created_at) > new Date(userStats.lastTransaction)) {
        userStats.lastTransaction = t.created_at;
      }
    });

    const analytics = [];

    allUsers.forEach((userData, userId) => {
      const trxStats = userTransactionMap.get(userId);
      
      if (!trxStats) {
        analytics.push({
          user_id: userId.toString(),
          user_name: userData.nama_display,
          user_type: userData.type,
          total_transactions: 0,
          successful_transactions: 0,
          total_gmv: 0,
          total_margin: 0,
          arpu: 0,
          status: userData.is_active ? "Aktif" : "Nonaktif",
          last_transaction: undefined,
        });
      } else {
        const arpu = trxStats.successCount > 0 ? trxStats.totalGMV / trxStats.successCount : 0;
        const daysSinceLastTrx = Math.floor(
          (Date.now() - new Date(trxStats.lastTransaction).getTime()) / (1000 * 60 * 60 * 24)
        );
        const isActiveByTransaction = daysSinceLastTrx <= 30;
        const finalStatus = userData.is_active && isActiveByTransaction ? "Aktif" : "Nonaktif";

        analytics.push({
          user_id: userId.toString(),
          user_name: userData.nama_display,
          user_type: userData.type,
          total_transactions: trxStats.transactions,
          successful_transactions: trxStats.successCount,
          total_gmv: trxStats.totalGMV,
          total_margin: trxStats.totalMargin,
          arpu: arpu,
          status: finalStatus,
          last_transaction: trxStats.lastTransaction,
        });
      }
    });

    setUserAnalytics(analytics.sort((a, b) => b.total_gmv - a.total_gmv));
  };

  // Calculate profit analysis
  const calculateProfitAnalysis = (trx, prod) => {
    if (trx.length === 0) return;

    const productMap = prod.reduce((acc, p) => {
      acc[p.buyer_sku_code] = p;
      return acc;
    }, {});

    let totalRevenue = 0;
    let totalCost = 0;

    trx.forEach((t) => {
      const product = productMap[t.buyer_sku_code];
      const priceJual = parseFloat(t.product.price || "0");
      const priceModal = parseFloat(product?.original_price || "0");

      totalRevenue += priceJual;
      totalCost += priceModal;
    });

    const grossProfit = totalRevenue - totalCost;
    const paymentGateway = totalRevenue * 0.011;
    const refund = totalRevenue * 0.0012;
    const serverInfra = 150000;
    const loyaltyPoints = totalRevenue * 0.0003;
    
    const totalOperationalCosts = paymentGateway + refund + serverInfra + loyaltyPoints;
    const netProfit = grossProfit - totalOperationalCosts;

    setProfitAnalysis({
      totalRevenue,
      totalCost,
      grossProfit,
      operationalCosts: {
        paymentGateway,
        refund,
        serverInfra,
        loyaltyPoints,
      },
      netProfit,
    });
  };

  // Calculate agen balances
  const calculateAgenBalances = (agen, users) => {
    const balances = agen.map((a) => {
      const userData = users.find(u => u.id === a.user_id);
      const walletBalance = userData?.wallet_balance
        ? parseFloat(userData.wallet_balance)
        : 0;

      const saldoMengendap = configPrice.min_saldo || 0;
      const saldoTersedia = Math.max(walletBalance - saldoMengendap, 0);

      return {
        agen_id: `AGT${String(a.user_id).padStart(3, '0')}`,
        nama_agen: a.nama_konter || `${a.f_name || ''} ${a.l_name || ''}`.trim() || 'Unknown',
        status: a.is_active === 1 ? "Aktif" : "Tidak Aktif",
        nominal_saldo: walletBalance,
        saldo_mengendap: saldoMengendap,
        saldo_tersedia: saldoTersedia,
      };
    });

    setAgenBalances(balances);
    setFilteredAgenBalances(balances);
  };

  // Fetch all data
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [trxRes, prodRes, usersRes, agenRes, topUpRes, monthlyFeeRes] = await Promise.all([
        fetch(API_URL),
        fetch(PRODUCTS_API_URL),
        fetch(USERS_API_URL),
        fetch(AGEN_API_URL),
        fetch(TOPUP_API_URL),
        fetch(MONTHLY_FEE_API_URL),
      ]);
      
      const trxData = await trxRes.json();
      const prodData = await prodRes.json();
      const usersResponse = await usersRes.json();
      const agenResponse = await agenRes.json();
      const topUpData = await topUpRes.json();
      const monthlyFeeData = await monthlyFeeRes.json();
      
      const trxList = trxData.success ? trxData.data : trxData;
      const usersList = usersResponse.data || [];
      const agenList = agenResponse.data || [];
      
      setTransactions(trxList);
      setFiltered(trxList);
      setProducts(prodData);
      setUsersData(usersList);
      setAgenData(agenList);
      
      if (topUpData.success) {
        setTopUpTransactions(topUpData.data);
        setTopUpStats(topUpData.statistics);
        setFilteredTopUp(topUpData.data);
      }

      if (monthlyFeeData) {
        setMonthlyFees(monthlyFeeData.data);
        setFilteredMonthlyFees(monthlyFeeData.data);
      }
      
      calculateMetrics(trxList, prodData);
      calculateProductStats(trxList, prodData);
      calculateUserAnalytics(trxList, usersList, agenList);
      calculateProfitAnalysis(trxList, prodData);
      calculateAgenBalances(agenList, usersList);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper functions untuk user analytics
  const getTopPerformers = () => {
    if (filteredUsers.length === 0) return { topAgen: null, topRetail: null };
    
    const agens = filteredUsers.filter(u => u.user_type === "agen");
    const retails = filteredUsers.filter(u => u.user_type === "retail");
    
    const topAgen = agens.length > 0 ? agens.reduce((max, u) => u.total_gmv > max.total_gmv ? u : max) : null;
    const topRetail = retails.length > 0 ? retails.reduce((max, u) => u.successful_transactions > max.successful_transactions ? u : max) : null;
    
    return { topAgen, topRetail };
  };

  const getAverageARPU = () => {
    const agens = filteredUsers.filter(u => u.user_type === "agen");
    if (agens.length === 0) return 0;
    return agens.reduce((sum, u) => sum + u.arpu, 0) / agens.length;
  };

  const getAverageFrequency = () => {
    const retails = filteredUsers.filter(u => u.user_type === "retail");
    if (retails.length === 0) return 0;
    return retails.reduce((sum, u) => sum + u.successful_transactions, 0) / retails.length;
  };

  // UseEffects
  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (activeTab === "saldo") {
      fetchConfigPrice();
    }
  }, [activeTab, saldoFilters.date]);

  // Filter effects untuk transaksi
  useEffect(() => {
    let result = [...transactions];

    if (search) {
      result = result.filter(
        (t) =>
          t.ref_id.toLowerCase().includes(search.toLowerCase()) ||
          t.buyer_sku_code.toLowerCase().includes(search.toLowerCase()) ||
          t.product.name.toLowerCase().includes(search.toLowerCase()) ||
          t.user?.email?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (statusFilter) {
      result = result.filter((t) =>
        t.status.toLowerCase().includes(statusFilter.toLowerCase())
      );
    }

    if (dateFilter) {
      result = result.filter(
        (t) =>
          new Date(t.created_at).toISOString().split("T")[0] === dateFilter
      );
    }

    setFiltered(result);
    setCurrentPage(1);
  }, [search, statusFilter, dateFilter, transactions]);

  // Filter effects untuk produk
  useEffect(() => {
    if (productRanks.length === 0) return;
    
    let filtered = [...productRanks];
    
    if (productFilters.startDate || productFilters.endDate) {
      const start = productFilters.startDate ? new Date(productFilters.startDate) : null;
      const end = productFilters.endDate ? new Date(productFilters.endDate) : null;
      
      const filteredTrx = transactions.filter(t => {
        const trxDate = new Date(t.created_at);
        if (start && trxDate < start) return false;
        if (end && trxDate > end) return false;
        return true;
      });
      
      const map = new Map();
      filteredTrx.forEach((t) => {
        const sku = t.buyer_sku_code;
        const product = products.find((p) => p.buyer_sku_code === sku);
        const priceJual = parseFloat(product?.priceTierTwo || product?.price || "0");
        const priceModal = parseFloat(product?.original_price || "0");

        if (!map.has(sku))
          map.set(sku, { trx: 0, sukses: 0, fail: 0, gmv: 0, profit: 0 });

        const item = map.get(sku);
        item.trx += 1;
        item.gmv += priceJual;
        item.profit += priceJual - priceModal;

        if (["sukses", "success"].includes(t.status.toLowerCase())) item.sukses += 1;
        else if (["gagal", "failed"].includes(t.status.toLowerCase())) item.fail += 1;
      });

      filtered = Array.from(map.entries()).map(([sku, data]) => {
        const product = products.find((p) => p.buyer_sku_code === sku);
        const avgMargin = data.sukses > 0 ? data.profit / data.sukses : 0;
        const successRate = data.trx > 0 ? (data.sukses / data.trx) * 100 : 0;
        return {
          sku,
          name: product?.product_name || sku,
          category: product?.category_name || "",
          trxSukses: data.sukses,
          gmv: data.gmv,
          totalMargin: data.profit,
          avgMargin,
          successRate,
        };
      });
    }
    
    if (productFilters.category) {
      filtered = filtered.filter(p => 
        p.category?.toLowerCase().includes(productFilters.category.toLowerCase())
      );
    }
    
    if (productFilters.segment) {
      filtered = filtered.filter(p => {
        const product = products.find(prod => prod.buyer_sku_code === p.sku);
        if (!product) return true;
        
        const hasRetailPrice = product.price && parseFloat(product.price) > 0;
        const hasAgenPrice = product.priceTierTwo && parseFloat(product.priceTierTwo) > 0;
        
        if (productFilters.segment === "retail") return hasRetailPrice;
        if (productFilters.segment === "agen") return hasAgenPrice;
        return true;
      });
    }
    
    setFilteredProductRanks(filtered.sort((a, b) => b.gmv - a.gmv));
  }, [productFilters, productRanks, transactions, products]);

  useEffect(() => {
    setFilteredProductRanks(productRanks);
  }, [productRanks]);

  // Akan dilanjutkan di response berikutnya dengan filter effects lainnya...
  // Filter effects untuk user
  useEffect(() => {
    if (userAnalytics.length === 0) return;
    
    let filtered = [...userAnalytics];
    
    if (userFilters.startDate || userFilters.endDate) {
      const start = userFilters.startDate ? new Date(userFilters.startDate) : null;
      const end = userFilters.endDate ? new Date(userFilters.endDate) : null;
      
      filtered = filtered.filter(user => {
        if (!user.last_transaction) return false;
        const lastTrx = new Date(user.last_transaction);
        if (start && lastTrx < start) return false;
        if (end && lastTrx > end) return false;
        return true;
      });
    }
    
    if (userFilters.segment) {
      filtered = filtered.filter(u => u.user_type === userFilters.segment);
    }
    
    if (userFilters.status) {
      filtered = filtered.filter(u => 
        u.status.toLowerCase() === userFilters.status.toLowerCase()
      );
    }
    
    setFilteredUsers(filtered);
  }, [userFilters, userAnalytics]);

  useEffect(() => {
    setFilteredUsers(userAnalytics);
  }, [userAnalytics]);

  // Filter effects untuk top-up
  useEffect(() => {
    if (topUpTransactions.length === 0) return;
    
    let filtered = [...topUpTransactions];
    
    if (topUpFilters.startDate || topUpFilters.endDate) {
      const start = topUpFilters.startDate ? new Date(topUpFilters.startDate) : null;
      const end = topUpFilters.endDate ? new Date(topUpFilters.endDate) : null;
      
      filtered = filtered.filter(t => {
        const trxDate = new Date(t.created_at);
        if (start && trxDate < start) return false;
        if (end && trxDate > end) return false;
        return true;
      });
    }
    
    if (topUpFilters.channel) {
      filtered = filtered.filter(t => 
        t.payment_method.toLowerCase() === topUpFilters.channel.toLowerCase()
      );
    }
    
    if (topUpFilters.status) {
      filtered = filtered.filter(t => 
        t.status.toLowerCase() === topUpFilters.status.toLowerCase()
      );
    }
    
    setFilteredTopUp(filtered);
    setTopUpCurrentPage(1);
  }, [topUpFilters, topUpTransactions]);

  useEffect(() => {
    setFilteredTopUp(topUpTransactions);
  }, [topUpTransactions]);

  // Filter effects untuk biaya bulanan
  useEffect(() => {
    if (monthlyFees.length === 0) return;
    
    let filtered = [...monthlyFees];
    
    if (biayaFilters.month) {
      filtered = filtered.filter(fee => {
        const feeDate = new Date(fee.deducted_at);
        const feeMonth = `${feeDate.getFullYear()}-${String(feeDate.getMonth() + 1).padStart(2, '0')}`;
        return feeMonth === biayaFilters.month;
      });
    }
    
    if (biayaFilters.searchAgen) {
      filtered = filtered.filter(fee => 
        fee.user_name.toLowerCase().includes(biayaFilters.searchAgen.toLowerCase()) ||
        `AGT${String(fee.user_id).padStart(3, '0')}`.toLowerCase().includes(biayaFilters.searchAgen.toLowerCase())
      );
    }
    
    setFilteredMonthlyFees(filtered);
  }, [biayaFilters, monthlyFees]);

  // Filter effects untuk saldo
  useEffect(() => {
    if (agenBalances.length === 0) return;
    
    let filtered = [...agenBalances];
    
    if (saldoFilters.searchAgen) {
      filtered = filtered.filter(a => 
        a.agen_id.toLowerCase().includes(saldoFilters.searchAgen.toLowerCase()) ||
        a.nama_agen.toLowerCase().includes(saldoFilters.searchAgen.toLowerCase())
      );
    }
    
    setFilteredAgenBalances(filtered);
  }, [saldoFilters, agenBalances]);

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filtered.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  // Calculate saldo totals
  const totalSaldoMengendap = filteredAgenBalances
    .filter(agen => agen.status === "Aktif")
    .reduce((sum, agen) => sum + Math.max(0, configPrice.min_saldo), 0);

  const totalSaldoTersedia = filteredAgenBalances
    .filter(agen => agen.status === "Aktif")
    .reduce((sum, agen) => sum + (agen.nominal_saldo - configPrice.min_saldo), 0);

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Memuat data laporan...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="card p-8 max-w-md">
          <div className="text-danger text-5xl mb-4 text-center">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2 text-center">Error</h2>
          <p className="text-gray-600 dark:text-gray-400 text-center">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageBreadcrumb 
        title='Laporan' 
        name='Dashboard Laporan PPOB' 
        breadCrumbItems={["Ditokoku", "Laporan", "Dashboard"]} 
      />

      {/* Header */}
      <div className="card bg-gradient-to-r from-primary to-purple-600 mb-6">
        <div className="p-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            📊 Dashboard Laporan PPOB
          </h1>
          <p className="text-blue-100 text-lg">
            Monitoring performa bisnis & analisis transaksi real-time
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="card mb-6">
        <div className="p-2 flex flex-wrap gap-2">
          {[
            { id: "ringkasan", label: "📈 Ringkasan" },
            { id: "transaksi", label: "💳 Transaksi" },
            { id: "produk", label: "📦 Produk" },
            { id: "pengguna", label: "👥 Agen" },
            { id: "topup", label: "💰 Top-Up" },
            { id: "keuntungan", label: "💵 Keuntungan" },
            { id: "saldo", label: "💳 Saldo Mengendap" },
            { id: "biaya", label: "📅 Biaya Bulanan" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[150px] py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-primary to-indigo-600 text-white shadow-md"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content - Ringkasan */}
      {activeTab === "ringkasan" && (
        <div className="space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium opacity-90">Total GMV</h3>
                  <span className="text-2xl">💰</span>
                </div>
                <p className="text-3xl font-bold">{formatRupiah(totalRevenue)}</p>
                <p className="text-sm opacity-75 mt-1">Gross Merchandise Value</p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium opacity-90">Margin Kotor</h3>
                  <span className="text-2xl">📈</span>
                </div>
                <p className="text-3xl font-bold">{formatRupiah(totalMarginKotor)}</p>
                <p className="text-sm opacity-75 mt-1">Total Profit Kotor</p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium opacity-90">Margin Bersih</h3>
                  <span className="text-2xl">💎</span>
                </div>
                <p className="text-3xl font-bold">{formatRupiah(totalMarginBersih)}</p>
                <p className="text-sm opacity-75 mt-1">Setelah Fee 5%</p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium opacity-90">Total Transaksi</h3>
                  <span className="text-2xl">🔄</span>
                </div>
                <p className="text-3xl font-bold">{totalTransactions.toLocaleString("id-ID")}</p>
                <p className="text-sm opacity-75 mt-1">Semua Status</p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                  📊 GMV Mingguan
                </h3>
              </div>
              <div className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="day" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      formatter={(value) => formatRupiah(value)}
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="gmv"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      dot={{ fill: "#3b82f6", r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                  💹 Margin Mingguan
                </h3>
              </div>
              <div className="p-6">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="day" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      formatter={(value) => formatRupiah(value)}
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="margin" fill="#10b981" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Product Stats */}
          {productStats && (
            <div className="card">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                  🏆 Produk Terbaik
                </h3>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="border-l-4 border-blue-500 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-r-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tertinggi GMV</p>
                    <p className="font-bold text-gray-800 dark:text-gray-200 truncate">{productStats.topGMV?.name}</p>
                    <p className="text-blue-600 dark:text-blue-400 font-semibold">{formatRupiah(productStats.topGMV?.gmv)}</p>
                  </div>
                  <div className="border-l-4 border-green-500 bg-green-50 dark:bg-green-900/20 p-4 rounded-r-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tertinggi Profit</p>
                    <p className="font-bold text-gray-800 dark:text-gray-200 truncate">{productStats.topProfit?.name}</p>
                    <p className="text-green-600 dark:text-green-400 font-semibold">{formatRupiah(productStats.topProfit?.totalMargin)}</p>
                  </div>
                  <div className="border-l-4 border-purple-500 bg-purple-50 dark:bg-purple-900/20 p-4 rounded-r-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Terbanyak Transaksi</p>
                    <p className="font-bold text-gray-800 dark:text-gray-200 truncate">{productStats.topTrx?.name}</p>
                    <p className="text-purple-600 dark:text-purple-400 font-semibold">{productStats.topTrx?.trxSukses.toLocaleString("id-ID")} trx</p>
                  </div>
                  <div className="border-l-4 border-red-500 bg-red-50 dark:bg-red-900/20 p-4 rounded-r-lg">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Terendah Success Rate</p>
                    <p className="font-bold text-gray-800 dark:text-gray-200 truncate">{productStats.topFail?.name}</p>
                    <p className="text-red-600 dark:text-red-400 font-semibold">{productStats.topFail?.successRate.toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

 {/* Tab Content - Transaksi */}
      {activeTab === "transaksi" && (
        <div className="space-y-6">
          {/* Filter Section */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">🔍 Filter Transaksi</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <input
                  type="text"
                  placeholder="Cari ref_id, SKU, produk, email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="form-input"
                />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="form-select"
                >
                  <option value="">Semua Status</option>
                  <option value="sukses">Sukses</option>
                  <option value="pending">Pending</option>
                  <option value="gagal">Gagal</option>
                </select>
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="form-input"
                />
              </div>
            </div>
          </div>

          {/* Transaction Table */}
          <div className="card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Ref ID</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Produk</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Customer</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Harga</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {currentItems.map((t, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-200">{t.ref_id}</td>
                      <td className="px-4 py-3 text-sm">
                        <div className="font-medium text-gray-900 dark:text-gray-200">{t.product.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{t.buyer_sku_code}</div>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="text-gray-900 dark:text-gray-200">{t.user?.f_name} {t.user?.l_name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{t.user?.email}</div>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-gray-200">
                        {formatRupiah(parseFloat(t.product.price || "0"))}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            ["sukses", "success"].includes(t.status.toLowerCase())
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : t.status.toLowerCase() === "pending"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(t.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="bg-gray-50 dark:bg-gray-800 px-6 py-4 flex items-center justify-between border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filtered.length)} dari {filtered.length} transaksi
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn btn-sm btn-light disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sebelumnya
                </button>
                <span className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn btn-sm btn-light disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content - Produk */}
      {activeTab === "produk" && (
        <div className="space-y-6">
          {/* Filter Section */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">🔍 Filter Produk</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <input
                  type="date"
                  placeholder="Tanggal Mulai"
                  value={productFilters.startDate}
                  onChange={(e) => setProductFilters({ ...productFilters, startDate: e.target.value })}
                  className="form-input"
                />
                <input
                  type="date"
                  placeholder="Tanggal Akhir"
                  value={productFilters.endDate}
                  onChange={(e) => setProductFilters({ ...productFilters, endDate: e.target.value })}
                  className="form-input"
                />
                <select
                  value={productFilters.category}
                  onChange={(e) => setProductFilters({ ...productFilters, category: e.target.value })}
                  className="form-select"
                >
                  <option value="">Semua Kategori</option>
                  {uniqueCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <select
                  value={productFilters.segment}
                  onChange={(e) => setProductFilters({ ...productFilters, segment: e.target.value })}
                  className="form-select"
                >
                  <option value="">Semua Level</option>
                  <option value="retail">Agen Basic</option>
                  <option value="agen">Agen Platinum</option>
                </select>
              </div>
            </div>
          </div>

          {/* Product Ranking Table */}
          <div className="card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Rank</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Nama Produk</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Kategori</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Trx Sukses</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">GMV</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Total Margin</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Avg Margin</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Success Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredProductRanks.slice(0, 50).map((p, idx) => (
                    <tr key={p.sku} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                          idx === 0 ? "bg-yellow-400 text-yellow-900" :
                          idx === 1 ? "bg-gray-300 text-gray-800" :
                          idx === 2 ? "bg-orange-400 text-orange-900" :
                          "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                        }`}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-gray-200">{p.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{p.sku}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{p.category || '-'}</td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900 dark:text-gray-200">
                        {p.trxSukses.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-blue-600 dark:text-blue-400">
                        {formatRupiah(p.gmv)}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-green-600 dark:text-green-400">
                        {formatRupiah(p.totalMargin)}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-700 dark:text-gray-300">
                        {formatRupiah(p.avgMargin)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          p.successRate >= 90 ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" :
                          p.successRate >= 70 ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400" :
                          "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        }`}>
                          {p.successRate.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredProductRanks.length > 50 && (
              <div className="bg-gray-50 dark:bg-gray-800 px-6 py-4 border-t border-gray-200 dark:border-gray-700 text-center text-sm text-gray-600 dark:text-gray-400">
                Menampilkan 50 produk teratas dari {filteredProductRanks.length} total produk
              </div>
            )}
          </div>
        </div>
      )}

       {/* Tab Content - Pengguna & Agen */}
      {activeTab === "pengguna" && (
        <div className="space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium opacity-90">Total Pengguna</h3>
                  <span className="text-2xl">👥</span>
                </div>
                <p className="text-3xl font-bold">{filteredUsers.length.toLocaleString("id-ID")}</p>
                <p className="text-sm opacity-75 mt-1">
                  {filteredUsers.filter(u => u.user_type === "agen").length} Agen, {filteredUsers.filter(u => u.user_type === "retail").length} Retail
                </p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium opacity-90">Avg ARPU (Agen)</h3>
                  <span className="text-2xl">💰</span>
                </div>
                <p className="text-3xl font-bold">{formatRupiah(getAverageARPU())}</p>
                <p className="text-sm opacity-75 mt-1">Average Revenue Per User</p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium opacity-90">Avg Frequency</h3>
                  <span className="text-2xl">🔄</span>
                </div>
                <p className="text-3xl font-bold">{getAverageFrequency().toFixed(1)}</p>
                <p className="text-sm opacity-75 mt-1">Transaksi per Retail User</p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium opacity-90">Pengguna Aktif</h3>
                  <span className="text-2xl">✅</span>
                </div>
                <p className="text-3xl font-bold">
                  {filteredUsers.filter(u => u.status === "Aktif").length.toLocaleString("id-ID")}
                </p>
                <p className="text-sm opacity-75 mt-1">
                  {((filteredUsers.filter(u => u.status === "Aktif").length / filteredUsers.length) * 100).toFixed(1)}% dari total
                </p>
              </div>
            </div>
          </div>

          {/* Top Performers */}
          {(() => {
            const { topAgen, topRetail } = getTopPerformers();
            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {topAgen && (
                  <div className="card border-l-4 border-blue-500">
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-3">🏆 Top Agen Platinum (GMV)</h3>
                      <div className="space-y-2">
                        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{topAgen.user_name}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Total GMV:</span>
                          <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{formatRupiah(topAgen.total_gmv)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Total Margin:</span>
                          <span className="text-lg font-bold text-green-600 dark:text-green-400">{formatRupiah(topAgen.total_margin)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Transaksi Sukses:</span>
                          <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{topAgen.successful_transactions.toLocaleString("id-ID")}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {topRetail && (
                  <div className="card border-l-4 border-purple-500">
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-3">🏆 Top Agen Basic (Transaksi)</h3>
                      <div className="space-y-2">
                        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{topRetail.user_name}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Transaksi Sukses:</span>
                          <span className="text-lg font-bold text-purple-600 dark:text-purple-400">{topRetail.successful_transactions.toLocaleString("id-ID")}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Total GMV:</span>
                          <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{formatRupiah(topRetail.total_gmv)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 dark:text-gray-400">Total Margin:</span>
                          <span className="text-lg font-bold text-green-600 dark:text-green-400">{formatRupiah(topRetail.total_margin)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Filter Section */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">🔍 Filter Pengguna</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <input
                  type="date"
                  placeholder="Tanggal Mulai"
                  value={userFilters.startDate}
                  onChange={(e) => setUserFilters({ ...userFilters, startDate: e.target.value })}
                  className="form-input"
                />
                <input
                  type="date"
                  placeholder="Tanggal Akhir"
                  value={userFilters.endDate}
                  onChange={(e) => setUserFilters({ ...userFilters, endDate: e.target.value })}
                  className="form-input"
                />
                <select
                  value={userFilters.segment}
                  onChange={(e) => setUserFilters({ ...userFilters, segment: e.target.value })}
                  className="form-select"
                >
                  <option value="">Semua Level</option>
                  <option value="agen">Agen Platinum</option>
                  <option value="retail">Agen Basic</option>
                </select>
                <select
                  value={userFilters.status}
                  onChange={(e) => setUserFilters({ ...userFilters, status: e.target.value })}
                  className="form-select"
                >
                  <option value="">Semua Status</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Nonaktif">Nonaktif</option>
                </select>
              </div>
            </div>
          </div>

          {/* User Table */}
          <div className="card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Agen</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Level</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Total Trx</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Trx Sukses</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Volume (GMV)</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Total Margin</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">ARPU</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Trx Terakhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredUsers.map((u) => (
                    <tr key={u.user_id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-gray-200">{u.user_name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">ID: {u.user_id}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          u.user_type === "agen" 
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400" 
                            : "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400"
                        }`}>
                          {u.user_type === "agen" ? "Platinum" : "Basic"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-700 dark:text-gray-300">
                        {u.total_transactions.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900 dark:text-gray-200">
                        {u.successful_transactions.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-blue-600 dark:text-blue-400">
                        {formatRupiah(u.total_gmv)}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-green-600 dark:text-green-400">
                        {formatRupiah(u.total_margin)}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-700 dark:text-gray-300">
                        {formatRupiah(u.arpu)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          u.status === "Aktif"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                        {u.last_transaction 
                          ? new Date(u.last_transaction).toLocaleDateString("id-ID")
                          : "-"
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredUsers.length === 0 && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <p className="text-lg">Tidak ada data pengguna yang sesuai dengan filter</p>
              </div>
            )}
          </div>

          {/* Distribution Chart */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                📊 Distribusi Agen
              </h3>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  {
                    name: "Agen",
                    aktif: filteredUsers.filter(u => u.user_type === "agen" && u.status === "Aktif").length,
                    nonaktif: filteredUsers.filter(u => u.user_type === "agen" && u.status === "Nonaktif").length,
                  },
                  {
                    name: "Retail",
                    aktif: filteredUsers.filter(u => u.user_type === "retail" && u.status === "Aktif").length,
                    nonaktif: filteredUsers.filter(u => u.user_type === "retail" && u.status === "Nonaktif").length,
                  },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="aktif" fill="#10b981" name="Aktif" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="nonaktif" fill="#ef4444" name="Nonaktif" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

        {/* Tab Content - Top-Up */}
      {activeTab === "topup" && (
        <div className="space-y-6">
          {/* Header */}
          <div className="card">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">Laporan Top-Up & Pembayaran</h2>
              <p className="text-gray-600 dark:text-gray-400">Analisis rekap top-up per channel, biaya, tingkat keberhasilan, dan laporan rekonsiliasi.</p>
            </div>
          </div>

          {/* Filter Section */}
          <div className="card">
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rentang Tanggal</label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={topUpFilters.startDate}
                      onChange={(e) => setTopUpFilters({ ...topUpFilters, startDate: e.target.value })}
                      className="flex-1 form-input text-sm"
                    />
                    <span className="self-center text-gray-500">-</span>
                    <input
                      type="date"
                      value={topUpFilters.endDate}
                      onChange={(e) => setTopUpFilters({ ...topUpFilters, endDate: e.target.value })}
                      className="flex-1 form-input text-sm"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Channel Pembayaran</label>
                  <select
                    value={topUpFilters.channel}
                    onChange={(e) => setTopUpFilters({ ...topUpFilters, channel: e.target.value })}
                    className="form-select w-full"
                  >
                    <option value="">Semua Channel</option>
                    {uniquePaymentMethods.map((method) => (
                      <option key={method} value={method}>{method}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
                  <select
                    value={topUpFilters.status}
                    onChange={(e) => setTopUpFilters({ ...topUpFilters, status: e.target.value })}
                    className="form-select w-full"
                  >
                    <option value="">Semua Status</option>
                    <option value="PAID">Sukses</option>
                    <option value="UNPAID">Belum Dibayar</option>
                    <option value="EXPIRED">Expired</option>
                    <option value="FAILED">Gagal</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={() => {}}
                    className="btn btn-primary w-full"
                  >
                    Terapkan Filter
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics */}
          {topUpStats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="card bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-l-4 border-green-500">
                <div className="p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Top-Up</p>
                  <p className="text-3xl font-bold text-green-700 dark:text-green-400">{formatRupiah(parseFloat(topUpStats.total_paid) + parseFloat(topUpStats.total_unpaid))}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{topUpStats.total_transactions} Transaksi</p>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-l-4 border-red-500">
                <div className="p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Biaya Transaksi</p>
                  <p className="text-3xl font-bold text-red-700 dark:text-red-400">
                    {formatRupiah((parseFloat(topUpStats.total_paid) + parseFloat(topUpStats.total_unpaid)) * 0.01)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Biaya admin & fee</p>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-l-4 border-blue-500">
                <div className="p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tingkat Sukses</p>
                  <p className="text-3xl font-bold text-blue-700 dark:text-blue-400">
                    {topUpStats.total_transactions > 0 
                      ? ((topUpStats.count_paid / topUpStats.total_transactions) * 100).toFixed(1) 
                      : 0}%
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{topUpStats.count_paid} dari {topUpStats.total_transactions} transaksi</p>
                </div>
              </div>

              <div className="card bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-l-4 border-orange-500">
                <div className="p-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Rata-rata Top-up</p>
                  <p className="text-3xl font-bold text-orange-700 dark:text-orange-400">
                    {formatRupiah(topUpStats.count_paid > 0 
                      ? parseFloat(topUpStats.total_paid) / topUpStats.count_paid 
                      : 0)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Per transaksi sukses</p>
                </div>
              </div>
            </div>
          )}

          {/* Transaction Table */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Daftar Top-up & Pembayaran</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">ID Transaksi</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Waktu</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Pengguna</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Channel</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Nominal</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Biaya</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Total</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredTopUp
                    .slice((topUpCurrentPage - 1) * topUpItemsPerPage, topUpCurrentPage * topUpItemsPerPage)
                    .map((t) => {
                      const rawResponse = JSON.parse(t.raw_response || '{}');
                      const totalAmount = parseFloat(rawResponse.amount || "0");
                      const amountReceived = parseFloat(t.amount || "0");
                      const fee = totalAmount - amountReceived;
                      
                      let userTypeBadge = null;
                      if (t.user_id) {
                        const isAgen = agenData.some(a => a.user_id === t.user_id);
                        userTypeBadge = isAgen ? (
                          <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs rounded-full font-semibold">
                            Agen
                          </span>
                        ) : (
                          <span className="ml-2 px-2 py-0.5 bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400 text-xs rounded-full font-semibold">
                            Retail
                          </span>
                        );
                      }

                      return (
                        <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                          <td className="px-4 py-3 text-sm">
                            <div className="font-medium text-gray-900 dark:text-gray-200">{t.merchant_ref}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{t.reference}</div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                            {formatDate(t.created_at)}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <div className="font-medium text-gray-900 dark:text-gray-200 flex items-center">
                              {t.customer_name}
                              {userTypeBadge}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{t.customer_email}</div>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span className="px-3 py-1 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-lg font-medium text-xs">
                              {t.payment_method}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-gray-200">
                            {formatRupiah(amountReceived)}
                          </td>
                          <td className="px-4 py-3 text-right text-sm text-red-600 dark:text-red-400 font-medium">
                            {formatRupiah(fee)}
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-gray-200">
                            {formatRupiah(totalAmount)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                t.status === "PAID"
                                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                  : t.status === "UNPAID"
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                  : t.status === "EXPIRED"
                                  ? "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                                  : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                              }`}
                            >
                              {t.status === "PAID" ? "Sukses" : 
                               t.status === "UNPAID" ? "Belum Dibayar" :
                               t.status === "EXPIRED" ? "Expired" : "Gagal"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            {filteredTopUp.length === 0 && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <div className="text-5xl mb-4">📭</div>
                <p className="text-lg font-medium">Tidak ada data transaksi top-up</p>
                <p className="text-sm">Silakan sesuaikan filter untuk melihat data</p>
              </div>
            )}

            {filteredTopUp.length > 0 && (
              <div className="bg-gray-50 dark:bg-gray-800 px-6 py-4 flex items-center justify-between border-t border-gray-200 dark:border-gray-700">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Menampilkan {((topUpCurrentPage - 1) * topUpItemsPerPage) + 1} - {Math.min(topUpCurrentPage * topUpItemsPerPage, filteredTopUp.length)} dari {filteredTopUp.length} transaksi
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTopUpCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={topUpCurrentPage === 1}
                    className="btn btn-sm btn-light disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Sebelumnya
                  </button>
                  <span className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium">
                    {topUpCurrentPage} / {Math.ceil(filteredTopUp.length / topUpItemsPerPage)}
                  </span>
                  <button
                    onClick={() => setTopUpCurrentPage((p) => Math.min(Math.ceil(filteredTopUp.length / topUpItemsPerPage), p + 1))}
                    disabled={topUpCurrentPage === Math.ceil(filteredTopUp.length / topUpItemsPerPage)}
                    className="btn btn-sm btn-light disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Charts */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                📊 Distribusi Channel Pembayaran
              </h3>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={uniquePaymentMethods.map(method => {
                  const methodTransactions = filteredTopUp.filter(t => t.payment_method === method);
                  const paidTransactions = methodTransactions.filter(t => t.status === "PAID");
                  
                  return {
                    method,
                    count: methodTransactions.length,
                    amount: paidTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0),
                  };
                })}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="method" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "amount") return [formatRupiah(value), "Total Amount"];
                      return [value, "Jumlah Transaksi"];
                    }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="count" fill="#3b82f6" name="Jumlah" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="amount" fill="#10b981" name="Total (Rp)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

       {activeTab === "keuntungan" && (
        <div className="space-y-6">
          {/* Header */}
          <div className="card">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">Laporan Keuntungan</h2>
              <p className="text-gray-600 dark:text-gray-400">Analisis laba rugi dengan rincian pendapatan, modal (HPP), biaya operasional, dan margin bersih.</p>
            </div>
          </div>

          {/* Filter Section */}
          <div className="card">
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rentang Tanggal</label>
                  <input
                    type="text"
                    value={profitFilters.startDate && profitFilters.endDate 
                      ? `${profitFilters.startDate} - ${profitFilters.endDate}`
                      : "01/09/2025 - 30/09/2025"}
                    placeholder="01/09/2025 - 30/09/2025"
                    className="form-input w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Kategori Produk</label>
                  <select
                    value={profitFilters.category}
                    onChange={(e) => setProfitFilters({ ...profitFilters, category: e.target.value })}
                    className="form-select w-full"
                  >
                    <option value="">Semua Kategori</option>
                    {uniqueCategories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Segmen Pengguna</label>
                  <select
                    value={profitFilters.segment}
                    onChange={(e) => setProfitFilters({ ...profitFilters, segment: e.target.value })}
                    className="form-select w-full"
                  >
                    <option value="">Semua Level</option>
                    <option value="agen">Agen Platinum</option>
                    <option value="retail">Agen Basic</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {}}
                  className="btn btn-primary"
                >
                  Terapkan Filter
                </button>
              </div>
            </div>
          </div>

          {/* Profit Analysis */}
          {profitAnalysis && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="card bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-l-4 border-gray-500">
                  <div className="p-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Pendapatan</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{formatRupiah(profitAnalysis.totalRevenue)}</p>
                  </div>
                </div>

                <div className="card bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-l-4 border-green-500">
                  <div className="p-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Margin Kotor</p>
                    <p className="text-3xl font-bold text-green-700 dark:text-green-400">{formatRupiah(profitAnalysis.grossProfit)}</p>
                  </div>
                </div>

                <div className="card bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 border-l-4 border-red-500">
                  <div className="p-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Biaya Ops.</p>
                    <p className="text-3xl font-bold text-red-700 dark:text-red-400">
                      {formatRupiah(
                        profitAnalysis.operationalCosts.paymentGateway +
                        profitAnalysis.operationalCosts.refund +
                        profitAnalysis.operationalCosts.serverInfra +
                        profitAnalysis.operationalCosts.loyaltyPoints
                      )}
                    </p>
                  </div>
                </div>

                <div className="card bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-l-4 border-blue-500">
                  <div className="p-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Keuntungan Bersih</p>
                    <p className="text-3xl font-bold text-blue-700 dark:text-blue-400">{formatRupiah(profitAnalysis.netProfit)}</p>
                  </div>
                </div>
              </div>

              {/* Profit Analysis Details */}
              <div className="card">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">Analisis Laba Rugi</h3>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Laporan Laba Rugi */}
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
                      <h4 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Laporan Laba Rugi</h4>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center pb-2">
                          <span className="text-gray-700 dark:text-gray-300">Total Pendapatan (Penjualan Kotor)</span>
                          <span className="font-bold text-gray-900 dark:text-gray-100">{formatRupiah(profitAnalysis.totalRevenue)}</span>
                        </div>
                        
                        <div className="flex justify-between items-center pb-2 border-b border-gray-300 dark:border-gray-600">
                          <span className="text-gray-700 dark:text-gray-300">(-) Total Modal (HPP)</span>
                          <span className="font-bold text-red-600 dark:text-red-400">({formatRupiah(profitAnalysis.totalCost)})</span>
                        </div>
                        
                        <div className="flex justify-between items-center py-2 bg-green-50 dark:bg-green-900/20 px-3 rounded">
                          <span className="font-bold text-gray-800 dark:text-gray-200">Margin Kotor</span>
                          <span className="font-bold text-green-700 dark:text-green-400">{formatRupiah(profitAnalysis.grossProfit)}</span>
                        </div>
                        
                        <div className="flex justify-between items-center pb-2 border-b border-gray-300 dark:border-gray-600">
                          <span className="text-gray-700 dark:text-gray-300">(-) Total Biaya Operasional</span>
                          <span className="font-bold text-red-600 dark:text-red-400">
                            ({formatRupiah(
                              profitAnalysis.operationalCosts.paymentGateway +
                              profitAnalysis.operationalCosts.refund +
                              profitAnalysis.operationalCosts.serverInfra +
                              profitAnalysis.operationalCosts.loyaltyPoints
                            )})
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center py-3 bg-blue-50 dark:bg-blue-900/20 px-3 rounded mt-2">
                          <span className="font-bold text-lg text-blue-900 dark:text-blue-100">Keuntungan Bersih (Laba Bersih)</span>
                          <span className="font-bold text-xl text-blue-700 dark:text-blue-400">{formatRupiah(profitAnalysis.netProfit)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Distribusi Biaya Operasional */}
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
                      <h4 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-4">Distribusi Biaya Operasional</h4>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between items-center pb-2">
                          <span className="text-gray-700 dark:text-gray-300">Biaya Payment Gateway (Tripay)</span>
                          <span className="font-bold text-red-600 dark:text-red-400">({formatRupiah(profitAnalysis.operationalCosts.paymentGateway)})</span>
                        </div>
                        
                        <div className="flex justify-between items-center pb-2">
                          <span className="text-gray-700 dark:text-gray-300">Biaya Penanganan Refund</span>
                          <span className="font-bold text-red-600 dark:text-red-400">({formatRupiah(profitAnalysis.operationalCosts.refund)})</span>
                        </div>
                        
                        <div className="flex justify-between items-center pb-2">
                          <span className="text-gray-700 dark:text-gray-300">Biaya Server & Infrastruktur</span>
                          <span className="font-bold text-red-600 dark:text-red-400">({formatRupiah(profitAnalysis.operationalCosts.serverInfra)})</span>
                        </div>
                        
                        <div className="flex justify-between items-center pb-2 border-b border-gray-300 dark:border-gray-600">
                          <span className="text-gray-700 dark:text-gray-300">Biaya Poin Loyalitas (Liabilitas)</span>
                          <span className="font-bold text-red-600 dark:text-red-400">({formatRupiah(profitAnalysis.operationalCosts.loyaltyPoints)})</span>
                        </div>
                        
                        <div className="flex justify-between items-center py-2 bg-red-50 dark:bg-red-900/20 px-3 rounded mt-2">
                          <span className="font-bold text-gray-800 dark:text-gray-200">Total Biaya Operasional</span>
                          <span className="font-bold text-red-700 dark:text-red-400">
                            ({formatRupiah(
                              profitAnalysis.operationalCosts.paymentGateway +
                              profitAnalysis.operationalCosts.refund +
                              profitAnalysis.operationalCosts.serverInfra +
                              profitAnalysis.operationalCosts.loyaltyPoints
                            )})
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Profit Margin Analysis */}
                <div className="card">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                      📊 Profit Margin Analysis
                    </h3>
                  </div>
                  <div className="p-6">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={[
                        { name: 'Revenue', value: profitAnalysis.totalRevenue, fill: '#6b7280' },
                        { name: 'Gross Profit', value: profitAnalysis.grossProfit, fill: '#10b981' },
                        { name: 'Net Profit', value: profitAnalysis.netProfit, fill: '#3b82f6' },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="name" stroke="#6b7280" />
                        <YAxis stroke="#6b7280" />
                        <Tooltip
                          formatter={(value) => formatRupiah(value)}
                          contentStyle={{
                            backgroundColor: "#fff",
                            border: "1px solid #e5e7eb",
                            borderRadius: "8px",
                          }}
                        />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Margin Percentage */}
                <div className="card">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                      💰 Margin Percentage
                    </h3>
                  </div>
                  <div className="p-6">
                    <div className="space-y-4 mt-8">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Gross Profit Margin</span>
                          <span className="font-bold text-green-600 dark:text-green-400">
                            {((profitAnalysis.grossProfit / profitAnalysis.totalRevenue) * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                          <div
                            className="bg-green-500 h-3 rounded-full"
                            style={{ width: `${(profitAnalysis.grossProfit / profitAnalysis.totalRevenue) * 100}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Net Profit Margin</span>
                          <span className="font-bold text-blue-600 dark:text-blue-400">
                            {((profitAnalysis.netProfit / profitAnalysis.totalRevenue) * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                          <div
                            className="bg-blue-500 h-3 rounded-full"
                            style={{ width: `${(profitAnalysis.netProfit / profitAnalysis.totalRevenue) * 100}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-medium text-gray-700 dark:text-gray-300">Operational Cost Ratio</span>
                          <span className="font-bold text-red-600 dark:text-red-400">
                            {(((profitAnalysis.operationalCosts.paymentGateway +
                               profitAnalysis.operationalCosts.refund +
                               profitAnalysis.operationalCosts.serverInfra +
                               profitAnalysis.operationalCosts.loyaltyPoints) / 
                               profitAnalysis.totalRevenue) * 100).toFixed(2)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                          <div
                            className="bg-red-500 h-3 rounded-full"
                            style={{ 
                              width: `${((profitAnalysis.operationalCosts.paymentGateway +
                                         profitAnalysis.operationalCosts.refund +
                                         profitAnalysis.operationalCosts.serverInfra +
                                         profitAnalysis.operationalCosts.loyaltyPoints) / 
                                         profitAnalysis.totalRevenue) * 100}%` 
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

       {/* Tab Content - Saldo Mengendap */}
      {activeTab === "saldo" && (
        <div className="space-y-6">
          {/* Filter Section */}
          <div className="flex flex-col md:flex-row gap-4 card">
            <div className="flex-1 p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  📅 Pilih Tanggal
                </label>
                <input
                  type="date"
                  value={saldoFilters.date}
                  onChange={(e) => setSaldoFilters({ ...saldoFilters, date: e.target.value })}
                  className="form-input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  🔍 Cari Agen
                </label>
                <input
                  type="text"
                  placeholder="Cari nama agen..."
                  value={saldoFilters.searchAgen}
                  onChange={(e) => setSaldoFilters({ ...saldoFilters, searchAgen: e.target.value })}
                  className="form-input w-full"
                />
              </div>
            </div>

            <div className="flex-1 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-800/20 rounded-lg p-6 border-2 border-blue-200 dark:border-blue-700">
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">💰 Konfigurasi Saldo Mengendap</p>
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-400 mb-1">
                  {formatRupiah(configPrice.min_saldo)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Saldo minimum yang ditahan per agen
                </p>
              </div>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="card bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-l-4 border-green-500">
              <div className="p-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">💵 Total Saldo Mengendap</p>
                <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                  {formatRupiah(totalSaldoMengendap)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Dari {filteredAgenBalances.filter(a => a.status === "Aktif").length} agen aktif
                </p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-l-4 border-blue-500">
              <div className="p-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">💰 Total Saldo Tersedia</p>
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-400">
                  {formatRupiah(totalSaldoTersedia)}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Keseluruhan saldo agen
                </p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-l-4 border-purple-500">
              <div className="p-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">📊 Persentase Mengendap</p>
                <p className="text-3xl font-bold text-purple-700 dark:text-purple-400">
                  {totalSaldoTersedia > 0 
                    ? ((totalSaldoTersedia / totalSaldoMengendap) * 100).toFixed(1)
                    : "0.0"}%
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Dari total saldo
                </p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-l-4 border-orange-500">
              <div className="p-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">👥 Agen Aktif</p>
                <p className="text-3xl font-bold text-orange-700 dark:text-orange-400">
                  {filteredAgenBalances.filter(a => a.status === "Aktif").length}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Total: {filteredAgenBalances.length} agen
                </p>
              </div>
            </div>
          </div>

          {/* Balance Table */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-primary to-purple-600">
              <h3 className="text-lg font-bold text-white">📋 Detail Saldo Agen</h3>
              <p className="text-sm text-blue-100 mt-1">
                Menampilkan saldo aktual vs saldo mengendap (min: {formatRupiah(configPrice.min_saldo)})
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">ID Agen</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">Nama Agen</th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">Saldo Tersedia</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">Saldo Mengendap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredAgenBalances.map((agen) => {
                    const saldoMengendap = Math.max(0, Math.min(configPrice.min_saldo, agen.nominal_saldo));
                    const saldoBebas = Math.max(0, agen.nominal_saldo - configPrice.min_saldo);
                    
                    return (
                      <tr key={agen.agen_id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                          {agen.agen_id}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 font-medium">
                          {agen.nama_agen}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                            agen.status === "Aktif" 
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" 
                              : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                          }`}>
                            {agen.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-gray-200">
                          {formatRupiah(agen.nominal_saldo - saldoMengendap)}
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-bold text-blue-700 dark:text-blue-400">
                          {formatRupiah(saldoMengendap)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredAgenBalances.length === 0 && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <div className="text-5xl mb-4">📭</div>
                <p className="text-lg font-medium">Tidak ada data saldo agen</p>
                <p className="text-sm">Coba sesuaikan filter pencarian</p>
              </div>
            )}

            {filteredAgenBalances.length > 0 && (
              <div className="bg-gray-50 dark:bg-gray-800 px-6 py-4 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400 flex justify-between items-center">
                <span>Total: {filteredAgenBalances.length} Agen</span>
                <span className="font-semibold">
                  Total Saldo Mengendap: <span className="text-green-700 dark:text-green-400">{formatRupiah(totalSaldoMengendap)}</span>
                </span>
              </div>
            )}
          </div>

          {/* Info Card */}
          <div className="card bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border-l-4 border-yellow-500">
            <div className="p-6">
              <div className="flex items-start gap-3">
                <div className="text-2xl">ℹ️</div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-2">Informasi Saldo Mengendap</h4>
                  <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                    <li>• <strong>Saldo Mengendap:</strong> Saldo minimum sebesar {formatRupiah(configPrice.min_saldo)} yang harus tersisa di setiap agen</li>
                    <li>• <strong>Saldo Bebas:</strong> Saldo yang dapat ditarik atau digunakan untuk transaksi</li>
                    <li>• <strong>Konfigurasi:</strong> Nilai min_saldo dapat diubah melalui endpoint /api/config-price</li>
                    <li>• <strong>Perhitungan:</strong> Saldo Mengendap = min(Saldo Tersedia, {formatRupiah(configPrice.min_saldo)})</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content - Biaya Bulanan */}
      {activeTab === "biaya" && (
        <div className="space-y-6">
          {/* Header */}
          <div className="card">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">Laporan Biaya Bulanan Agen</h2>
              <p className="text-gray-600 dark:text-gray-400">Rekapitulasi pendapatan dari biaya bulanan yang dikenakan kepada agen.</p>
            </div>
          </div>

          {/* Filter Section */}
          <div className="card">
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bulan & Tahun</label>
                  <input
                    type="month"
                    value={biayaFilters.month}
                    onChange={(e) => setBiayaFilters({ ...biayaFilters, month: e.target.value })}
                    className="form-input w-full"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cari Agen</label>
                  <input
                    type="text"
                    placeholder="Nama atau ID Agen..."
                    value={biayaFilters.searchAgen}
                    onChange={(e) => setBiayaFilters({ ...biayaFilters, searchAgen: e.target.value })}
                    className="form-input w-full"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {}}
                  className="btn btn-primary"
                >
                  Terapkan Filter
                </button>
              </div>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-l-4 border-green-500">
              <div className="p-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Pendapatan Biaya</p>
                <p className="text-3xl font-bold text-green-700 dark:text-green-400">
                  {formatRupiah(filteredMonthlyFees.reduce((sum, fee) => sum + parseFloat(fee.amount), 0))}
                </p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-l-4 border-blue-500">
              <div className="p-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Agen Terpotong</p>
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-400">{filteredMonthlyFees.length}</p>
              </div>
            </div>

            <div className="card bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-l-4 border-orange-500">
              <div className="p-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Biaya per Agen</p>
                <p className="text-3xl font-bold text-orange-700 dark:text-orange-400">
                  {formatRupiah(
                    filteredMonthlyFees.length > 0
                      ? filteredMonthlyFees.reduce((sum, fee) => sum + parseFloat(fee.amount), 0) / filteredMonthlyFees.length
                      : 0
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Fee Log Table */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">Log Pemotongan Biaya Bulanan</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b-2 border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">ID Transaksi</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Tanggal Potong</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">ID Agen</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Nama Agen</th>
                    <th className="px-4 py-3 text-right text-xs font-bold text-gray-600 dark:text-gray-400 uppercase tracking-wide">Nominal Biaya</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredMonthlyFees.map((fee) => (
                    <tr key={fee.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                        FEE{String(fee.id).padStart(8, '0')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">
                        {formatDate(fee.deducted_at)}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                        AGT{String(fee.user_id).padStart(3, '0')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 font-medium">
                        {fee.user_name}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-bold text-gray-900 dark:text-gray-200">
                        {formatRupiah(parseFloat(fee.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredMonthlyFees.length === 0 && (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <div className="text-5xl mb-4">📭</div>
                <p className="text-lg font-medium">Tidak ada data pemotongan biaya</p>
                <p className="text-sm">Silakan sesuaikan filter untuk melihat data</p>
              </div>
            )}

            {filteredMonthlyFees.length > 0 && (
              <div className="bg-gray-50 dark:bg-gray-800 px-6 py-4 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400">
                Total: {filteredMonthlyFees.length} Transaksi Pemotongan
              </div>
            )}
          </div>

          {/* Trend Chart */}
          <div className="card">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200">
                📊 Trend Pendapatan Bulanan
              </h3>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={(() => {
                    const monthlyData = monthlyFees.reduce((acc, fee) => {
                      const date = new Date(fee.deducted_at);
                      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                      if (!acc[monthKey]) {
                        acc[monthKey] = { month: monthKey, total: 0, count: 0 };
                      }
                      acc[monthKey].total += parseFloat(fee.amount);
                      acc[monthKey].count += 1;
                      return acc;
                    }, {});

                    return Object.values(monthlyData)
                      .sort((a, b) => a.month.localeCompare(b.month))
                      .slice(-6)
                      .map(data => ({
                        month: new Date(data.month + '-01').toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }),
                        total: data.total,
                        count: data.count,
                      }));
                  })()}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "total") return [formatRupiah(value), "Total Pendapatan"];
                      return [value, "Jumlah Agen"];
                    }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="#10b981"
                    strokeWidth={3}
                    name="Total Pendapatan"
                    dot={{ fill: "#10b981", r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    name="Jumlah Agen"
                    dot={{ fill: "#3b82f6", r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
 
    </>
  );
};

export default LaporanDashboard;