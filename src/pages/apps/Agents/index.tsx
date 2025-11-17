import { useState, useEffect } from 'react'
// components
import { PageBreadcrumb } from '../../../components'

const AgenStatistic = () => {
  const [stats, setStats] = useState({
    totalAgen: 0,
    activeAgen: 0,
    inactiveAgen: 0,
    totalTransactions: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("https://api.ditokoku.id/api/users/agen");
      const data = await response.json();

      const agen = data.data || [];

      setStats({
        totalAgen: agen.length,
        activeAgen: agen.filter(a => a.is_active === 1).length,
        inactiveAgen: agen.filter(a => a.is_active === 0).length,
        totalTransactions: 0 // Bisa diupdate jika ada endpoint untuk total transaksi
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const statistics = [
    { 
      icon: 'mgc_briefcase_line', 
      count: stats.totalAgen, 
      status: 'Total Agen Platinum', 
      variant: 'bg-primary/25 text-primary' 
    },
    { 
      icon: 'mgc_check_circle_line', 
      count: stats.activeAgen, 
      status: 'Agen Aktif', 
      variant: 'bg-success/25 text-success' 
    },
    { 
      icon: 'mgc_close_circle_line', 
      count: stats.inactiveAgen, 
      status: 'Agen Tidak Aktif', 
      variant: 'bg-danger/25 text-danger' 
    },
    { 
      icon: 'mgc_bill_line', 
      count: stats.totalTransactions, 
      status: 'Total Transaksi', 
      variant: 'bg-warning/25 text-warning' 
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

const ManageAgenPPOB = () => {
  const [agen, setAgen] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Transaction data
  const [userTransactions, setUserTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [transactionStats, setTransactionStats] = useState({
    total: 0,
    success: 0,
    pending: 0,
    failed: 0,
    totalAmount: 0
  });

  // Balance data
  const [userBalance, setUserBalance] = useState(0);
  const [loadingBalance, setLoadingBalance] = useState(false);

  const [formData, setFormData] = useState({
    nama_konter: "",
    alamat: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch("https://api.ditokoku.id/api/users/agen");
      const data = await response.json();

      setAgen(data.data || []);
      setFilteredData(data.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBalance = async (userId) => {
    try {
      setLoadingBalance(true);
      const response = await fetch(`https://api.ditokoku.id/api/users/${userId}`);
      const data = await response.json();
      
      if (data && data.data) {
        setUserBalance(data.data.wallet_balance || 0);
      }
    } catch (error) {
      console.error("Error fetching balance:", error);
      setUserBalance(0);
    } finally {
      setLoadingBalance(false);
    }
  };

  const fetchUserTransactions = async (userId) => {
    try {
      setLoadingTransactions(true);
      const response = await fetch(`https://api.ditokoku.id/api/order-transaction?limit=1000`);
      const data = await response.json();

      if (data) {
        const userTrx = data.data.filter(trx => trx.user?.id === userId);
        setUserTransactions(userTrx);

        const stats = {
          total: userTrx.length,
          success: userTrx.filter(t => t.status === "Sukses").length,
          pending: userTrx.filter(t => t.status === "Pending").length,
          failed: userTrx.filter(t => t.status === "Gagal").length,
          totalAmount: userTrx
            .filter(t => t.status === "Sukses")
            .reduce((sum, t) => sum + parseFloat(t.product.price || 0), 0)
        };

        setTransactionStats(stats);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoadingTransactions(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = agen.filter(item => 
        item.nama_konter?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.f_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.alamat?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(agen);
    }
  }, [searchTerm, agen]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`https://api.ditokoku.id/api/users/agen/${selectedItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_konter: formData.nama_konter,
          alamat: formData.alamat
        })
      });

      if (!response.ok) throw new Error("Gagal update agen");
      alert("Agen berhasil diperbarui!");

      setShowEditModal(false);
      setSelectedItem(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error("Error updating:", error);
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus agen ini?")) return;

    try {
      const response = await fetch(`https://api.ditokoku.id/api/users/agen/${id}`, { 
        method: "DELETE" 
      });

      if (!response.ok) throw new Error("Gagal menghapus agen");
      
      alert("Agen berhasil dihapus!");
      fetchData();
    } catch (error) {
      console.error("Error deleting:", error);
      alert(error.message);
    }
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setFormData({
      nama_konter: item.nama_konter || "",
      alamat: item.alamat || ""
    });
    setShowEditModal(true);
  };

  const handleDetail = (item) => {
    setSelectedItem(item);
    setShowDetailModal(true);
    
    fetchUserTransactions(item.user_id);
    fetchUserBalance(item.user_id);
  };

  const resetForm = () => {
    setFormData({
      nama_konter: "",
      alamat: ""
    });
  };

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="card">
        <div className="flex flex-wrap justify-between items-center gap-2 p-6">
          <button 
            onClick={fetchData}
            className="btn bg-primary/20 text-sm font-medium text-primary hover:text-white hover:bg-primary"
          >
            <i className="mgc_refresh_1_line me-3"></i> Refresh Data
          </button>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Cari nama konter, phone, alamat..."
              value={searchTerm}
              onChange={handleSearch}
              className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
            />
            <button type="button" className="btn bg-success/25 text-lg font-medium text-success hover:text-white hover:bg-success">
              <i className="mgc_settings_3_line"></i>
            </button>
          </div>
        </div>

        <div className="relative overflow-x-auto">
          <table className="w-full divide-y divide-gray-300 dark:divide-gray-700">
            <thead className="bg-slate-300 bg-opacity-20 border-t dark:bg-slate-800 divide-gray-300 dark:border-gray-700">
              <tr>
                <th scope="col" className="py-3.5 ps-4 pe-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">ID</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Nama Konter</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Owner</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Phone</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Alamat</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Status</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Terdaftar</th>
                <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900 dark:text-gray-200">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada data agen ditemukan
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="whitespace-nowrap py-4 ps-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                      <b>{item.id}</b>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white text-lg">
                          🏢
                        </div>
                        <div className="font-medium text-gray-900 dark:text-gray-200 ms-4">
                          {item.nama_konter}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                      {item.f_name} {item.l_name}
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                      {item.phone || "-"}
                    </td>
                    <td className="py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200 max-w-xs">
                      <div className="line-clamp-2">
                        {item.alamat || "-"}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <div className={`inline-flex items-center gap-1.5 py-1 px-3 rounded text-xs font-medium ${
                        item.is_active === 1 ? "bg-success/25 text-success" : "bg-danger/25 text-danger"
                      }`}>
                        {item.is_active === 1 ? "Aktif" : "Tidak Aktif"}
                      </div>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                      {new Date(item.created_at).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="whitespace-nowrap py-4 px-3 text-center text-sm font-medium">
                      <button 
                        className="me-0.5" 
                        onClick={() => handleEdit(item)}
                        title="Edit"
                      >
                        <i className="mgc_edit_line text-lg"></i>
                      </button>
                      <button 
                        className="mx-0.5"
                        onClick={() => handleDetail(item)}
                        title="Detail"
                      >
                        <i className="mgc_eye_line text-lg"></i>
                      </button>
                      <button 
                        className="ms-0.5 text-danger"
                        onClick={() => handleDelete(item.id)}
                        title="Delete"
                      >
                        <i className="mgc_delete_line text-xl"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {showDetailModal && selectedItem && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-full flex flex-col">
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between rounded-t-lg">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-200">
                Detail Agen Platinum
              </h2>
              <button
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl"
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedItem(null);
                  setUserTransactions([]);
                  setTransactionStats({ total: 0, success: 0, pending: 0, failed: 0, totalAmount: 0 });
                  setUserBalance(0);
                }}
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6">
              {/* Agen Info */}
              <div className="bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg p-6 mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white text-3xl">
                    🏢
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-200">
                      {selectedItem.nama_konter}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {selectedItem.alamat || "-"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">ID Agen</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedItem.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">User ID</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedItem.user_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Owner</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">
                      {selectedItem.f_name} {selectedItem.l_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Phone</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedItem.phone || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Status</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      selectedItem.is_active === 1
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                    }`}>
                      {selectedItem.is_active === 1 ? "Aktif" : "Tidak Aktif"}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Terdaftar</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">
                      {new Date(selectedItem.created_at).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Balance and Transaction Stats */}
              {loadingTransactions || loadingBalance ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <>
                  {/* Saldo */}
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-200 mb-4">💰 Saldo Agen</h3>
                    <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg p-6 text-white shadow-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-green-100 mb-1">Saldo Tersedia</p>
                          <p className="text-3xl font-bold">{formatRupiah(userBalance)}</p>
                        </div>
                        <div className="text-5xl opacity-50">💵</div>
                      </div>
                    </div>
                  </div>

                  {/* Transaction Stats */}
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-200 mb-4">📊 Statistik Transaksi</h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                        <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Transaksi</p>
                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{transactionStats.total}</p>
                      </div>
                      <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                        <p className="text-sm text-green-600 dark:text-green-400 font-medium">Berhasil</p>
                        <p className="text-2xl font-bold text-green-700 dark:text-green-300">{transactionStats.success}</p>
                      </div>
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 border border-yellow-200 dark:border-yellow-800">
                        <p className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">Pending</p>
                        <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{transactionStats.pending}</p>
                      </div>
                      <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
                        <p className="text-sm text-red-600 dark:text-red-400 font-medium">Gagal</p>
                        <p className="text-2xl font-bold text-red-700 dark:text-red-300">{transactionStats.failed}</p>
                      </div>
                      <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                        <p className="text-sm text-purple-600 dark:text-purple-400 font-medium">Total Nominal</p>
                        <p className="text-lg font-bold text-purple-700 dark:text-purple-300">
                          {formatRupiah(transactionStats.totalAmount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Recent Transactions */}
                  {userTransactions.length > 0 && (
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-200 mb-4">📝 Riwayat Transaksi Terakhir</h3>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {userTransactions.slice(0, 10).map((trx) => (
                          <div key={trx.ref_id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-semibold text-gray-900 dark:text-gray-200">{trx.product.name}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Ref: {trx.ref_id}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Customer: {trx.customer_no}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-gray-900 dark:text-gray-200">{formatRupiah(trx.product.price)}</p>
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                                  trx.status === "Sukses" 
                                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                    : trx.status === "Pending"
                                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                    : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                }`}>
                                  {trx.status}
                                </span>
                              </div>
                            </div>
                            <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
                              <span>{trx.product.category} - {trx.product.brand}</span>
                              <span>{formatDate(trx.created_at)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      {userTransactions.length > 10 && (
                        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
                          Menampilkan 10 dari {userTransactions.length} transaksi
                        </p>
                      )}
                    </div>
                  )}

                  {userTransactions.length === 0 && !loadingTransactions && (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-2">📭</div>
                      <p className="text-gray-500 dark:text-gray-400">Belum ada transaksi</p>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-end rounded-b-lg">
              <button
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedItem(null);
                  setUserTransactions([]);
                  setTransactionStats({ total: 0, success: 0, pending: 0, failed: 0, totalAmount: 0 });
                  setUserBalance(0);
                }}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedItem && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50">
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-lg w-96 max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-200">
                Edit Agen Platinum
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Konter</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.nama_konter}
                    onChange={(e) => setFormData({ ...formData, nama_konter: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alamat</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.alamat}
                    onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedItem(null);
                    resetForm();
                  }}
                >
                  Batal
                </button>
                <button
                  className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary/90"
                  onClick={handleUpdate}
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const AgenPPOBApp = () => {
  return (
    <>
      <PageBreadcrumb 
        title='Agen PPOB' 
        name='Agen Platinum' 
        breadCrumbItems={["Ditokoku", "Apps", "Agen PPOB"]} 
      />
      <AgenStatistic />
      <ManageAgenPPOB />
    </>
  )
};

export default AgenPPOBApp