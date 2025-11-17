import { useState, useEffect } from 'react'
// components
import { PageBreadcrumb } from '../../../components'

const UserStatistic = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAgen: 0,
    totalRetail: 0,
    activeUsers: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersRes, agenRes] = await Promise.all([
        fetch("https://api.ditokoku.id/api/users"),
        fetch("https://api.ditokoku.id/api/users/agen")
      ]);

      const usersData = await usersRes.json();
      const agenData = await agenRes.json();

      const users = usersData.data || [];
      const agen = agenData.data || [];

      setStats({
        totalUsers: users.length,
        totalAgen: agen.length,
        totalRetail: users.length - agen.length,
        activeUsers: users.filter(u => u.status === 1).length
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const statistics = [
    { 
      icon: 'mgc_user_3_line', 
      count: stats.totalRetail, 
      status: 'Agen Basic', 
      variant: 'bg-primary/25 text-primary' 
    },
    { 
      icon: 'mgc_briefcase_line', 
      count: stats.totalAgen, 
      status: 'Agen Platinum', 
      variant: 'bg-success/25 text-success' 
    },
    { 
      icon: 'mgc_group_line', 
      count: stats.totalUsers, 
      status: 'Total Semua', 
      variant: 'bg-warning/25 text-warning' 
    },
    { 
      icon: 'mgc_user_star_line', 
      count: stats.activeUsers, 
      status: 'Aktif', 
      variant: 'bg-info/25 text-info' 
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

const ManageUsers = () => {
  const [activeTab, setActiveTab] = useState("retail");
  const [users, setUsers] = useState([]);
  const [agen, setAgen] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Upgrade states
  const [upgradeData, setUpgradeData] = useState({
    reference: "",
    kode_marketing: ""
  });
  const [upgradeLoading, setUpgradeLoading] = useState(false);
  const [upgradeError, setUpgradeError] = useState("");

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
    f_name: "",
    l_name: "",
    phone: "",
    email: "",
    password: "",
    nama_konter: "",
    alamat: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, agenRes] = await Promise.all([
        fetch("https://api.ditokoku.id/api/users"),
        fetch("https://api.ditokoku.id/api/users/agen")
      ]);

      const usersData = await usersRes.json();
      const agenData = await agenRes.json();

      setUsers(usersData.data || []);
      setAgen(agenData.data || []);
      
      if (activeTab === "retail") {
        const agenUserIds = (agenData.data || []).map(a => a.user_id);
        setFilteredData((usersData.data || []).filter(user => !agenUserIds.includes(user.id)));
      } else {
        setFilteredData(agenData.data || []);
      }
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
    const agenUserIds = agen.map(a => a.user_id);
    const retailUsers = activeTab === "retail" 
      ? users.filter(user => !agenUserIds.includes(user.id))
      : agen;
    
    const dataSource = activeTab === "retail" ? retailUsers : agen;
    
    if (searchTerm) {
      const filtered = dataSource.filter(item => {
        if (activeTab === "retail") {
          return (
            item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.f_name?.toLowerCase().includes(searchTerm.toLowerCase())
          );
        } else {
          return (
            item.nama_konter?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.phone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.f_name?.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }
      });
      setFilteredData(filtered);
    } else {
      setFilteredData(dataSource);
    }
  }, [activeTab, users, agen, searchTerm]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleUpdate = async () => {
    try {
      if (activeTab === "retail") {
        const response = await fetch(`https://api.ditokoku.id/api/users/${selectedItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            f_name: formData.f_name,
            l_name: formData.l_name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password || undefined
          })
        });

        if (!response.ok) throw new Error("Gagal update user");
        alert("User berhasil diperbarui!");
      } else {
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
      }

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
    if (!window.confirm("Yakin ingin menghapus data ini?")) return;

    try {
      const endpoint = activeTab === "retail" 
        ? `https://api.ditokoku.id/api/users/${id}`
        : `https://api.ditokoku.id/api/users/agen/${id}`;

      const response = await fetch(endpoint, { method: "DELETE" });

      if (!response.ok) throw new Error("Gagal menghapus data");
      
      alert("Data berhasil dihapus!");
      fetchData();
    } catch (error) {
      console.error("Error deleting:", error);
      alert(error.message);
    }
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    if (activeTab === "retail") {
      setFormData({
        f_name: item.f_name || "",
        l_name: item.l_name || "",
        phone: item.phone || "",
        email: item.email || "",
        password: ""
      });
    } else {
      setFormData({
        nama_konter: item.nama_konter || "",
        alamat: item.alamat || ""
      });
    }
    setShowEditModal(true);
  };

  const handleDetail = (item) => {
    setSelectedItem(item);
    setShowDetailModal(true);
    
    const userId = activeTab === "retail" ? item.id : item.user_id;
    fetchUserTransactions(userId);
    fetchUserBalance(userId);
  };

  const handleUpgradeClick = (user) => {
    setSelectedItem(user);
    setUpgradeData({ reference: "", kode_marketing: "" });
    setUpgradeError("");
    setShowUpgradeModal(true);
  };

  const handleUpgradeSubmit = async () => {
    try {
      setUpgradeLoading(true);
      setUpgradeError("");

      const paymentResponse = await fetch(
        `https://api.ditokoku.id/api/tripay/status/${upgradeData.reference}`
      );
      const paymentData = await paymentResponse.json();

      if (!paymentData.success) {
        setUpgradeError("Reference pembayaran tidak ditemukan");
        setUpgradeLoading(false);
        return;
      }

      if (paymentData.data.status !== "PAID") {
        setUpgradeError(`Pembayaran belum lunas. Status: ${paymentData.data.status}`);
        setUpgradeLoading(false);
        return;
      }

      const marketingResponse = await fetch(
        `https://api.ditokoku.id/api/users/marketing/check/${upgradeData.kode_marketing}`
      );
      const marketingData = await marketingResponse.json();

      if (!marketingData.status) {
        setUpgradeError("Kode marketing tidak valid");
        setUpgradeLoading(false);
        return;
      }

      const agenResponse = await fetch("https://api.ditokoku.id/api/users/agen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: selectedItem.id,
          nama_konter: `${selectedItem.f_name} ${selectedItem.l_name}`.trim() || "Konter Default",
          alamat: "-",
          kode_referal: upgradeData.kode_marketing
        })
      });

      const agenData = await agenResponse.json();

      if (!agenData.status) {
        throw new Error(agenData.message || "Gagal membuat agen");
      }

      alert(`✅ Berhasil upgrade ke Agen Platinum!\nMarketing: ${marketingData.data.nama_marketing}`);
      setShowUpgradeModal(false);
      setSelectedItem(null);
      fetchData();

    } catch (error) {
      console.error("Error upgrade:", error);
      setUpgradeError(error.message || "Terjadi kesalahan saat upgrade");
    } finally {
      setUpgradeLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      f_name: "",
      l_name: "",
      phone: "",
      email: "",
      password: "",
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
      {/* Tab Navigation */}
      <div className="card mb-6">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab("retail")}
              className={`px-6 py-2 font-medium transition-all rounded-lg ${
                activeTab === "retail"
                  ? "bg-primary text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <i className="mgc_user_3_line me-2"></i>
              Agen Basic
            </button>
            <button
              onClick={() => setActiveTab("agen")}
              className={`px-6 py-2 font-medium transition-all rounded-lg ${
                activeTab === "agen"
                  ? "bg-primary text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <i className="mgc_briefcase_line me-2"></i>
              Agen Platinum
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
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
              placeholder={`Cari ${activeTab === "retail" ? "email, phone, nama" : "nama konter, phone"}...`}
              value={searchTerm}
              onChange={handleSearch}
              className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
            />
          </div>
        </div>

        <div className="relative overflow-x-auto">
          <table className="w-full divide-y divide-gray-300 dark:divide-gray-700">
            <thead className="bg-slate-300 bg-opacity-20 border-t dark:bg-slate-800 divide-gray-300 dark:border-gray-700">
              <tr>
                {activeTab === "retail" ? (
                  <>
                    <th scope="col" className="py-3.5 ps-4 pe-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">ID</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">User</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Email</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Phone</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Status</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Terdaftar</th>
                    <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900 dark:text-gray-200">Action</th>
                  </>
                ) : (
                  <>
                    <th scope="col" className="py-3.5 ps-4 pe-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">ID</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Nama Konter</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Alamat</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Phone</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Owner</th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Status</th>
                    <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900 dark:text-gray-200">Action</th>
                  </>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada data ditemukan
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    {activeTab === "retail" ? (
                      <>
                        <td className="whitespace-nowrap py-4 ps-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                          <b>{item.id}</b>
                        </td>
                        <td className="whitespace-nowrap py-4 pe-3 text-sm">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium">
                              {(item.f_name?.[0] || item.email?.[0] || "U").toUpperCase()}
                            </div>
                            <div className="font-medium text-gray-900 dark:text-gray-200 ms-4">
                              {item.f_name || item.email || "-"}
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                          {item.email || "-"}
                        </td>
                        <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                          {item.phone || "-"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          <div className={`inline-flex items-center gap-1.5 py-1 px-3 rounded text-xs font-medium ${
                            item.status === 1 ? "bg-success/25 text-success" : "bg-danger/25 text-danger"
                          }`}>
                            {item.status === 1 ? "Aktif" : "Tidak Aktif"}
                          </div>
                        </td>
                        <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                          {new Date(item.created_at).toLocaleDateString('id-ID')}
                        </td>
                      </>
                    ) : (
                      <>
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
                          {item.alamat || "-"}
                        </td>
                        <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                          {item.phone || "-"}
                        </td>
                        <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                          {item.f_name} {item.l_name}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          <div className={`inline-flex items-center gap-1.5 py-1 px-3 rounded text-xs font-medium ${
                            item.is_active === 1 ? "bg-success/25 text-success" : "bg-danger/25 text-danger"
                          }`}>
                            {item.is_active === 1 ? "Aktif" : "Tidak Aktif"}
                          </div>
                        </td>
                      </>
                    )}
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
                      {activeTab === "retail" && (
                        <button 
                          className="mx-0.5 text-purple-600"
                          onClick={() => handleUpgradeClick(item)}
                          title="Upgrade to Agen"
                        >
                          <i className="mgc_arrow_up_line text-lg"></i>
                        </button>
                      )}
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

      {/* Upgrade Modal */}
      {showUpgradeModal && selectedItem && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50">
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4 rounded-t-lg">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <i className="mgc_arrow_up_line"></i> Upgrade ke Agen Platinum
              </h2>
              <p className="text-sm text-purple-100 mt-1">
                {selectedItem.f_name} {selectedItem.l_name}
              </p>
            </div>

            <div className="p-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  <strong>ℹ️ Informasi:</strong>
                  <br />
                  Pastikan Anda sudah melakukan pembayaran upgrade dan memiliki kode marketing yang valid.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Reference Pembayaran *
                  </label>
                  <input
                    type="text"
                    placeholder="Masukkan reference pembayaran..."
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                    value={upgradeData.reference}
                    onChange={(e) => setUpgradeData({ ...upgradeData, reference: e.target.value })}
                    disabled={upgradeLoading}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Contoh: T1234567890ABCDE
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Kode Marketing
                  </label>
                  <input
                    type="text"
                    placeholder="Masukkan kode marketing..."
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                    value={upgradeData.kode_marketing}
                    onChange={(e) => setUpgradeData({ ...upgradeData, kode_marketing: e.target.value.toUpperCase() })}
                    disabled={upgradeLoading}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Contoh: MKT001
                  </p>
                </div>

                {upgradeError && (
                  <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    <p className="text-sm text-red-800 dark:text-red-200 flex items-center gap-2">
                      <span>⚠️</span>
                      {upgradeError}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                  onClick={() => {
                    setShowUpgradeModal(false);
                    setSelectedItem(null);
                    setUpgradeData({ reference: "", kode_marketing: "" });
                    setUpgradeError("");
                  }}
                  disabled={upgradeLoading}
                >
                  Batal
                </button>
                <button
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  onClick={handleUpgradeSubmit}
                  disabled={upgradeLoading}
                >
                  {upgradeLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                      Memproses...
                    </>
                  ) : (
                    <>
                      <i className="mgc_arrow_up_line"></i> Upgrade Sekarang
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedItem && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-full flex flex-col">
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between rounded-t-lg">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-200">
                Detail {activeTab === "retail" ? "Agen Basic" : "Agen Platinum"}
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
              {/* User Info */}
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6 mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-2xl">
                    {activeTab === "retail" 
                      ? (selectedItem.f_name?.[0] || selectedItem.email?.[0] || "U").toUpperCase()
                      : "🏢"
                    }
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-200">
                      {activeTab === "retail" 
                        ? (selectedItem.f_name + " " + selectedItem.l_name).trim() || selectedItem.email
                        : selectedItem.nama_konter
                      }
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {activeTab === "retail" ? selectedItem.email : selectedItem.alamat}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">ID</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedItem.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Phone</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedItem.phone || "-"}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Status</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      (activeTab === "retail" ? selectedItem.status : selectedItem.is_active) === 1
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                    }`}>
                      {(activeTab === "retail" ? selectedItem.status : selectedItem.is_active) === 1 ? "Aktif" : "Tidak Aktif"}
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
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-200 mb-4">💰 Saldo</h3>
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

              {/* Agen specific info */}
              {activeTab === "agen" && (
                <div className="space-y-4 mt-6 border-t border-gray-200 dark:border-gray-700 pt-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-200 mb-4">ℹ️ Informasi Tambahan</h3>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">User ID</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedItem.user_id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Owner</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">
                      {selectedItem.f_name} {selectedItem.l_name}
                    </p>
                  </div>
                </div>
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
                Edit {activeTab === "retail" ? "User" : "Agen"}
              </h2>
              
              <div className="space-y-4">
                {activeTab === "retail" ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Depan</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                        value={formData.f_name}
                        onChange={(e) => setFormData({ ...formData, f_name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Belakang</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                        value={formData.l_name}
                        onChange={(e) => setFormData({ ...formData, l_name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                      <input
                        type="email"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                      <input
                        type="tel"
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </>
                ) : (
                  <>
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
                  </>
                )}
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

const UsersApp = () => {
  return (
    <>
      <PageBreadcrumb title='User & Agen' name='User Management' breadCrumbItems={["Ditokoku", "Apps", "Users"]} />
      <UserStatistic />
      <ManageUsers />
    </>
  )
};

export default UsersApp