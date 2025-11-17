import { useState, useEffect } from 'react'
// components
import { PageBreadcrumb } from '../../../components'

const MarketingStatistic = () => {
  const [stats, setStats] = useState({
    totalMarketing: 0,
    totalAgenReferral: 0,
    avgAgen: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("https://api.ditokoku.id/api/users/marketing");
      const data = await response.json();

      const marketing = data.data || [];
      const totalAgen = marketing.reduce((sum, m) => sum + (m.total_agen || 0), 0);

      setStats({
        totalMarketing: marketing.length,
        totalAgenReferral: totalAgen,
        avgAgen: marketing.length > 0 ? (totalAgen / marketing.length).toFixed(1) : 0
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const statistics = [
    { 
      icon: 'mgc_announcement_line', 
      count: stats.totalMarketing, 
      status: 'Total Marketing', 
      variant: 'bg-primary/25 text-primary' 
    },
    { 
      icon: 'mgc_group_line', 
      count: stats.totalAgenReferral, 
      status: 'Total Agen Direferensikan', 
      variant: 'bg-success/25 text-success' 
    },
    { 
      icon: 'mgc_target_line', 
      count: stats.avgAgen, 
      status: 'Rata-rata Agen/Marketing', 
      variant: 'bg-warning/25 text-warning' 
    },
  ];

  return (
    <div className="grid lg:grid-cols-3 md:grid-cols-2 grid-cols-1 gap-6">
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

const ManageMarketing = () => {
  const [marketing, setMarketing] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Agen data for selected marketing
  const [marketingAgen, setMarketingAgen] = useState([]);
  const [loadingAgen, setLoadingAgen] = useState(false);

  // Users data for dropdown
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [formData, setFormData] = useState({
    agen_id: "",
    nama_marketing: "",
    kode_referal: ""
  });

  const fetchData = async () => {
    try {
      setLoading(true);

      const response = await fetch("https://api.ditokoku.id/api/users/marketing");
      const data = await response.json();

      setMarketing(data.data || []);
      setFilteredData(data.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch users for dropdown (only agen)
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const response = await fetch("https://api.ditokoku.id/api/users/agen");
      const data = await response.json();
      
      if (data.status) {
        setUsers(data.data || []);
        setFilteredUsers(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch agen list for marketing by kode_referal
  const fetchMarketingAgen = async (kodeReferal) => {
    try {
      setLoadingAgen(true);
      const response = await fetch(`https://api.ditokoku.id/api/users/marketing/${kodeReferal}/agen`);
      const data = await response.json();
      
      if (data.status) {
        setMarketingAgen(data.data || []);
      } else {
        setMarketingAgen([]);
      }
    } catch (error) {
      console.error("Error fetching marketing agen:", error);
      setMarketingAgen([]);
    } finally {
      setLoadingAgen(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = marketing.filter(item => {
        return (
          item.nama_marketing?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.kode_referal?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.f_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.phone?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
      setFilteredData(filtered);
    } else {
      setFilteredData(marketing);
    }
  }, [marketing, searchTerm]);

  // Filter users based on search term
  useEffect(() => {
    if (userSearchTerm) {
      const filtered = users.filter(user => {
        const searchLower = userSearchTerm.toLowerCase();
        return (
          user.f_name?.toLowerCase().includes(searchLower) ||
          user.l_name?.toLowerCase().includes(searchLower) ||
          user.email?.toLowerCase().includes(searchLower) ||
          user.phone?.toLowerCase().includes(searchLower) ||
          user.id?.toString().includes(searchLower)
        );
      });
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [userSearchTerm, users]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleUserSearch = (e) => {
    setUserSearchTerm(e.target.value);
    setShowUserDropdown(true);
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    setFormData({ ...formData, agen_id: user.id });
    setUserSearchTerm(`${user.f_name || user.email || 'User'} - ${user.phone || user.email}`);
    setShowUserDropdown(false);
  };

  const handleCreate = async () => {
    try {
      if (!formData.agen_id || !formData.nama_marketing) {
        alert("Agen dan Nama Marketing wajib diisi!");
        return;
      }

      const response = await fetch("https://api.ditokoku.id/api/users/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agen_id: formData.agen_id,
          nama_marketing: formData.nama_marketing,
          kode_referal: formData.kode_referal || undefined
        })
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.message || "Gagal menambah marketing");
      
      alert(`Marketing berhasil ditambahkan!\nKode Referal: ${result.kode_referal}`);
      setShowCreateModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      console.error("Error creating:", error);
      alert(error.message);
    }
  };

  const handleUpdate = async () => {
    try {
      if (!formData.nama_marketing) {
        alert("Nama Marketing wajib diisi!");
        return;
      }

      const response = await fetch(`https://api.ditokoku.id/api/users/marketing/${selectedItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama_marketing: formData.nama_marketing,
          kode_referal: formData.kode_referal
        })
      });

      if (!response.ok) throw new Error("Gagal update marketing");
      
      alert("Marketing berhasil diperbarui!");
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
    if (!window.confirm("Yakin ingin menghapus marketing ini?")) return;

    try {
      const response = await fetch(`https://api.ditokoku.id/api/users/marketing/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Gagal menghapus marketing");
      
      alert("Marketing berhasil dihapus!");
      fetchData();
    } catch (error) {
      console.error("Error deleting:", error);
      alert(error.message);
    }
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setFormData({
      agen_id: "",
      nama_marketing: item.nama_marketing || "",
      kode_referal: item.kode_referal || ""
    });
    setShowEditModal(true);
  };

  const handleDetail = (item) => {
    setSelectedItem(item);
    setShowDetailModal(true);
    
    if (item.kode_referal) {
      fetchMarketingAgen(item.kode_referal);
    }
  };

  const resetForm = () => {
    setFormData({
      agen_id: "",
      nama_marketing: "",
      kode_referal: ""
    });
    setUserSearchTerm("");
    setSelectedUser(null);
    setShowUserDropdown(false);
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
      {/* Main Content */}
      <div className="card">
        <div className="flex flex-wrap justify-between items-center gap-2 p-6">
          <div className="flex gap-2">
            <button 
              onClick={fetchData}
              className="btn bg-primary/20 text-sm font-medium text-primary hover:text-white hover:bg-primary"
            >
              <i className="mgc_refresh_1_line me-3"></i> Refresh
            </button>
            <button
              onClick={() => {
                setShowCreateModal(true);
                fetchUsers();
              }}
              className="btn bg-success/25 text-sm font-medium text-success hover:text-white hover:bg-success"
            >
              <i className="mgc_add_line me-3"></i> Tambah Marketing
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Cari nama marketing, kode referal..."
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
                <th scope="col" className="py-3.5 ps-4 pe-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Marketing</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Kode Referal</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">User Info</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Terdaftar</th>
                <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900 dark:text-gray-200">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada data ditemukan
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="whitespace-nowrap py-4 ps-4 pe-3 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-medium text-lg">
                          <i className="mgc_announcement_line"></i>
                        </div>
                        <div>
                          <div className="font-medium text-gray-900 dark:text-gray-200">
                            {item.nama_marketing}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">ID: {item.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                        {item.kode_referal}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm">
                      <div className="text-gray-900 dark:text-gray-200">
                        {item.f_name || "-"} {item.l_name || ""} {item.nama_toko || ""}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{item.phone || "-"}</div>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm text-gray-900 dark:text-gray-200">
                      {formatDate(item.created_at)}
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

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50">
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-lg w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-200">
                Tambah Marketing
              </h2>
              
              <div className="space-y-4">
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Pilih User Agen *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                      value={userSearchTerm}
                      onChange={handleUserSearch}
                      onFocus={() => setShowUserDropdown(true)}
                      placeholder="Cari user agen (nama, email, phone, ID)..."
                    />
                    {loadingUsers && (
                      <div className="absolute right-3 top-3">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                      </div>
                    )}
                  </div>
                  
                  {/* Dropdown List */}
                  {showUserDropdown && filteredUsers.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-y-auto">
                      {filteredUsers.map((user) => (
                        <div
                          key={user.id}
                          className="px-3 py-2 hover:bg-blue-50 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                          onClick={() => handleSelectUser(user)}
                        >
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium text-xs">
                              {(user.f_name?.[0] || user.email?.[0] || "U").toUpperCase()}
                            </div>
                            <div className="flex-1">
                              <div className="text-sm font-medium text-gray-900 dark:text-gray-200">
                                {user.f_name || user.email || "-"} {user.l_name || ""}
                              </div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                ID: {user.id} • {user.phone || user.email || "-"}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {showUserDropdown && filteredUsers.length === 0 && userSearchTerm && (
                    <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-lg p-3 text-center text-sm text-gray-500 dark:text-gray-400">
                      User agen tidak ditemukan
                    </div>
                  )}
                  
                  {selectedUser && (
                    <div className="mt-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium text-xs">
                            {(selectedUser.f_name?.[0] || selectedUser.email?.[0] || "U").toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-200">
                              {selectedUser.f_name || selectedUser.email} {selectedUser.l_name || ""}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              ID: {selectedUser.id} • {selectedUser.phone || selectedUser.email}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedUser(null);
                            setFormData({ ...formData, agen_id: "" });
                            setUserSearchTerm("");
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )}
                  
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Pilih user agen yang akan dijadikan marketing
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nama Marketing *
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.nama_marketing}
                    onChange={(e) => setFormData({ ...formData, nama_marketing: e.target.value })}
                    placeholder="Masukkan nama marketing"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kode Referal (Opsional)
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.kode_referal}
                    onChange={(e) => setFormData({ ...formData, kode_referal: e.target.value })}
                    placeholder="Kosongkan untuk auto-generate"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Jika dikosongkan, kode akan di-generate otomatis (contoh: MKT001)
                  </p>
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                >
                  Batal
                </button>
                <button
                  className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary/90"
                  onClick={handleCreate}
                >
                  Tambah
                </button>
              </div>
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
                Edit Marketing
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nama Marketing *
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.nama_marketing}
                    onChange={(e) => setFormData({ ...formData, nama_marketing: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kode Referal *
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.kode_referal}
                    onChange={(e) => setFormData({ ...formData, kode_referal: e.target.value })}
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Hati-hati mengubah kode referal, akan mempengaruhi data agen
                  </p>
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

      {/* Detail Modal */}
      {showDetailModal && selectedItem && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-full flex flex-col">
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between rounded-t-lg">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-200">
                Detail Marketing
              </h2>
              <button
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl"
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedItem(null);
                  setMarketingAgen([]);
                }}
              >
                ✕
              </button>
            </div>

            <div className="overflow-y-auto flex-1 p-6">
              {/* Marketing Info */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-6 mb-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl">
                    <i className="mgc_announcement_line"></i>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-200">
                      {selectedItem.nama_marketing}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Kode Referal: <span className="font-semibold text-purple-600">{selectedItem.kode_referal}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">ID Marketing</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedItem.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">User ID</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedItem.user_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Nama User</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">
                      {selectedItem.f_name || "-"} {selectedItem.l_name || ""}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Phone</p>
                    <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedItem.phone || "-"}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-blue-200 dark:border-blue-800">
                  <p className="text-xs text-gray-600 dark:text-gray-400">Terdaftar Sejak</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-200">
                    {formatDate(selectedItem.created_at)}
                  </p>
                </div>
              </div>

              {/* List Agen yang Direferensikan */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-200 mb-4">
                  <i className="mgc_group_line me-2"></i>Agen yang Direferensikan
                </h3>
                
                {loadingAgen ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : marketingAgen.length > 0 ? (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {marketingAgen.map((agen) => (
                      <div key={agen.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center text-white text-lg">
                              <i className="mgc_briefcase_line"></i>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-gray-200">{agen.nama_konter}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{agen.alamat || "-"}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Owner: {agen.f_name} {agen.l_name} • {agen.phone}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              agen.is_active === 1
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                            }`}>
                              {agen.is_active === 1 ? "Aktif" : "Tidak Aktif"}
                            </span>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              ID: {agen.id}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600 text-xs text-gray-500 dark:text-gray-400">
                          Terdaftar: {formatDate(agen.created_at)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="text-4xl mb-2">📭</div>
                    <p className="text-gray-500 dark:text-gray-400">
                      Belum ada agen yang menggunakan kode referal ini
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-end rounded-b-lg">
              <button
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedItem(null);
                  setMarketingAgen([]);
                }}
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

const MarketingApp = () => {
  return (
    <>
      <PageBreadcrumb 
        title='Marketing' 
        name='Marketing Management' 
        breadCrumbItems={["Ditokoku", "Apps", "Marketing"]} 
      />
      <MarketingStatistic />
      <ManageMarketing />
    </>
  )
};

export default MarketingApp