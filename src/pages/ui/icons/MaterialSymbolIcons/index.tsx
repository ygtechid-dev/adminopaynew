import { useState, useEffect, useRef } from 'react'
// components
import { PageBreadcrumb } from '../../../../components'

const API_URL = "https://api.ditokoku.id/api/order-transaction";

const TransactionStatistic = () => {
  const [stats, setStats] = useState({
    total: 0,
    success: 0,
    pending: 0,
    failed: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_URL}?limit=100&offset=0`);
      const data = await res.json();
      
      const transactions = data.success && data.data ? data.data : Array.isArray(data) ? data : [];
      
      setStats({
        total: transactions.length,
        success: transactions.filter(t => t.status === "Sukses" || t.status === "SUCCESS").length,
        pending: transactions.filter(t => t.status === "Pending" || t.status === "PENDING").length,
        failed: transactions.filter(t => t.status === "Gagal" || t.status === "FAILED").length
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const statistics = [
    { 
      icon: 'mgc_chart_line', 
      count: stats.total, 
      status: 'Total Transaksi', 
      variant: 'bg-primary/25 text-primary' 
    },
    { 
      icon: 'mgc_check_circle_line', 
      count: stats.success, 
      status: 'Berhasil', 
      variant: 'bg-success/25 text-success' 
    },
    { 
      icon: 'mgc_time_line', 
      count: stats.pending, 
      status: 'Pending', 
      variant: 'bg-warning/25 text-warning' 
    },
    { 
      icon: 'mgc_close_circle_line', 
      count: stats.failed, 
      status: 'Gagal', 
      variant: 'bg-danger/25 text-danger' 
    },
  ];

  return (
    <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-6">
      {statistics.map((stat, idx) => {
        return (
          <div className="card" key={idx}>
            <div className="p-5">
              <div className="flex justify-between">
                <div className={`w-20 h-20 rounded-full inline-flex items-center justify-center ${stat.variant}`}>
                  <i className={`${stat.icon} text-4xl`}></i>
                </div>
                <div className="text-right">
                  <h3 className="text-gray-700 mt-1 text-2xl font-bold mb-5 dark:text-gray-300">{stat.count}</h3>
                  <p className="text-gray-500 mb-1 truncate dark:text-gray-400">{stat.status}</p>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

const ManageTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [lastUpdate, setLastUpdate] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [customerFilter, setCustomerFilter] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);

  const refreshTimerRef = useRef(null);

  // Fetch transactions
  const fetchTransactions = async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }
      
      const res = await fetch(`${API_URL}?limit=100&offset=0`);
      
      if (!res.ok) throw new Error("Failed to fetch transactions");
      
      const data = await res.json();
      
      if (data.success && data.data) {
        setTransactions(data.data);
        setLastUpdate(new Date().toLocaleTimeString("id-ID"));
      } else if (Array.isArray(data)) {
        setTransactions(data);
        setLastUpdate(new Date().toLocaleTimeString("id-ID"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  // Apply filters
  const applyFilters = () => {
    let filtered = [...transactions];

    if (searchTerm) {
      filtered = filtered.filter(
        (t) =>
          t.ref_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.customer_no.includes(searchTerm) ||
          t.buyer_sku_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.product.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter((t) => {
        const status = t.status?.toLowerCase();
        if (statusFilter === "SUCCESS") return status === "sukses" || status === "success";
        if (statusFilter === "PENDING") return status === "pending";
        if (statusFilter === "FAILED") return status === "gagal" || status === "failed";
        return true;
      });
    }

    if (customerFilter) {
      filtered = filtered.filter((t) => t.customer_no.includes(customerFilter));
    }

    if (dateFilter) {
      const filterDate = new Date(dateFilter).toDateString();
      filtered = filtered.filter((t) => {
        const transDate = new Date(t.created_at).toDateString();
        return transDate === filterDate;
      });
    }

    setFilteredTransactions(filtered);
    setCurrentPage(1);
  };

  // Initial load
  useEffect(() => {
    fetchTransactions(false);
  }, []);

  // Auto refresh every 5 seconds
  useEffect(() => {
    refreshTimerRef.current = setInterval(() => {
      fetchTransactions(true);
    }, 5000);

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
      }
    };
  }, []);

  // Apply filters when dependencies change
  useEffect(() => {
    applyFilters();
  }, [searchTerm, statusFilter, customerFilter, dateFilter, transactions]);

  const handleViewDetail = (transaction) => {
    setSelectedTransaction(transaction);
    setShowDetailModal(true);
  };

  const handleManualRefresh = () => {
    fetchTransactions(false);
  };

  const formatRupiah = (amount) => {
    if (!amount) return "-";
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusColor = (status) => {
    const statusUpper = status?.toUpperCase();
    if (statusUpper === "SUCCESS" || status === "Sukses") return "bg-success/25 text-success";
    if (statusUpper === "PENDING" || status === "Pending") return "bg-warning/25 text-warning";
    if (statusUpper === "FAILED" || status === "Gagal") return "bg-danger/25 text-danger";
    return "bg-dark/25 text-slate-900 dark:text-slate-200/90";
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("");
    setCustomerFilter("");
    setDateFilter("");
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredTransactions.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {/* Auto Refresh Indicator */}
      <div className="card mb-6">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-200">Live Monitoring</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Auto refresh setiap 5 detik</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <div className={`w-2 h-2 rounded-full ${isRefreshing ? 'bg-success animate-pulse' : 'bg-gray-400'}`}></div>
                <span>Last update: {lastUpdate}</span>
              </div>
              <button
                onClick={handleManualRefresh}
                className="btn bg-primary/20 text-sm font-medium text-primary hover:text-white hover:bg-primary"
              >
                <i className="mgc_refresh_1_line me-2"></i>
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cari</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Ref ID, No HP, SKU..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
              >
                <option value="">Semua Status</option>
                <option value="SUCCESS">Success</option>
                <option value="PENDING">Pending</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">No. Customer</label>
              <input
                type="text"
                value={customerFilter}
                onChange={(e) => setCustomerFilter(e.target.value)}
                placeholder="08xxx"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tanggal</label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
              />
            </div>

            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="w-full px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                <i className="mgc_delete_2_line me-2"></i>
                Clear Filters
              </button>
            </div>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-400 mt-4">
            Menampilkan {filteredTransactions.length} dari {transactions.length} transaksi
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="card">
        <div className="relative overflow-x-auto">
          <table className="w-full divide-y divide-gray-300 dark:divide-gray-700">
            <thead className="bg-slate-300 bg-opacity-20 border-t dark:bg-slate-800 divide-gray-300 dark:border-gray-700">
              <tr>
                <th scope="col" className="py-3.5 ps-4 pe-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Ref ID</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Customer</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Produk</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Harga</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Status</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Tanggal</th>
                <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900 dark:text-gray-200">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada transaksi ditemukan
                  </td>
                </tr>
              ) : (
                currentItems.map((transaction) => (
                  <tr key={transaction.ref_id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="whitespace-nowrap py-4 ps-4 pe-3 text-sm">
                      <div className="font-medium text-gray-900 dark:text-gray-200">{transaction.ref_id}</div>
                      {transaction.user && (
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          User: {transaction.user.email}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm">
                      <div className="text-gray-900 dark:text-gray-200">{transaction.customer_no}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{transaction.buyer_sku_code}</div>
                    </td>
                    <td className="py-4 pe-3 text-sm">
                      <div className="font-medium text-gray-900 dark:text-gray-200">{transaction.product.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {transaction.product.brand} - {transaction.product.category}
                      </div>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                      {formatRupiah(transaction.product.price)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm">
                      <div className={`inline-flex items-center gap-1.5 py-1 px-3 rounded text-xs font-medium ${getStatusColor(transaction.status)}`}>
                        {transaction.status}
                      </div>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm text-gray-900 dark:text-gray-200">
                      {formatDate(transaction.created_at)}
                    </td>
                    <td className="whitespace-nowrap py-4 px-3 text-center text-sm font-medium">
                      <button 
                        onClick={() => handleViewDetail(transaction)}
                        title="Detail"
                      >
                        <i className="mgc_eye_line text-lg"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Menampilkan {indexOfFirstItem + 1} - {Math.min(indexOfLastItem, filteredTransactions.length)} dari{" "}
                {filteredTransactions.length} transaksi
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-700 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300"
                >
                  <i className="mgc_left_line"></i>
                </button>
                {[...Array(Math.min(5, totalPages))].map((_, index) => {
                  let pageNumber = index + 1;
                  if (totalPages > 5) {
                    if (currentPage <= 3) {
                      pageNumber = index + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNumber = totalPages - 4 + index;
                    } else {
                      pageNumber = currentPage - 2 + index;
                    }
                  }
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => paginate(pageNumber)}
                      className={`px-3 py-1 border rounded-md text-sm ${
                        currentPage === pageNumber
                          ? "bg-primary text-white border-primary"
                          : "border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-700 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300"
                >
                  <i className="mgc_right_line"></i>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedTransaction && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-800 z-10">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-200">Detail Transaksi</h2>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedTransaction(null);
                }}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-200 mb-3">Informasi Transaksi</h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Reference ID</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.ref_id}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Status Transaksi</span>
                    <p>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(selectedTransaction.status)}`}>
                        {selectedTransaction.status}
                      </span>
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Tanggal Transaksi</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{formatDate(selectedTransaction.created_at)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Terakhir Update</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{formatDate(selectedTransaction.updated_at)}</p>
                  </div>
                </div>
              </div>

              {selectedTransaction.user && (
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-200 mb-3">Informasi User</h3>
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                    <div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">Nama User</span>
                      <p className="font-medium text-gray-900 dark:text-gray-200">
                        {selectedTransaction.user.f_name} {selectedTransaction.user.l_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">Email</span>
                      <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.user.email}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">Phone</span>
                      <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.user.phone || "-"}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">User ID</span>
                      <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.user.id}</p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-200 mb-3">Informasi Customer</h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Nomor Customer</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.customer_no}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">SKU Code</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.buyer_sku_code}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-200 mb-3">Informasi Produk</h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Nama Produk</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.product.name}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Harga</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{formatRupiah(selectedTransaction.product.price)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Brand</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.product.brand || "-"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Kategori</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.product.category || "-"}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-200 mb-3">Detail PPOB</h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <div className="col-span-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Message</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">
                      {selectedTransaction.ppob_details?.message || "Tidak ada pesan"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Response Code</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.ppob_details?.rc || "-"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Serial Number</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200 break-all">
                      {selectedTransaction.ppob_details?.serial_number || "-"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Saldo Terakhir</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">
                      {selectedTransaction.ppob_details?.buyer_last_saldo
                        ? formatRupiah(selectedTransaction.ppob_details.buyer_last_saldo)
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Harga PPOB</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">
                      {selectedTransaction.ppob_details?.price
                        ? formatRupiah(selectedTransaction.ppob_details.price)
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Telegram</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.ppob_details?.telegram || "-"}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">WhatsApp</span>
                    <p className="font-medium text-gray-900 dark:text-gray-200">{selectedTransaction.ppob_details?.whatsapp || "-"}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-end sticky bottom-0 bg-white dark:bg-gray-800">
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedTransaction(null);
                }}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const TransactionsApp = () => {
  return (
    <>
      <PageBreadcrumb 
        title='Transaksi' 
        name='Transaction Management' 
        breadCrumbItems={["Ditokoku", "Apps", "Transactions"]} 
      />
      <TransactionStatistic />
      <ManageTransactions />
    </>
  )
};

export default TransactionsApp