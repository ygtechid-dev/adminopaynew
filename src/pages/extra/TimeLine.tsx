import { useState, useEffect } from 'react'
// components
import { PageBreadcrumb } from '../../components'

const PPOBStatistic = () => {
  const [products, setProducts] = useState([]);

  const categories = {
    internet: { id: 3, name: "Internet & TV", icon: 'mgc_signal_line' },
    ewallet: { id: 4, name: "E-Wallet", icon: 'mgc_wallet_3_line' },
    pdam: { id: 5, name: "PDAM", icon: 'mgc_drop_line' },
    pascabayar: { id: 7, name: "Pascabayar", icon: 'mgc_phone_line' },
    multifinance: { id: 8, name: "Multifinance", icon: 'mgc_bank_card_line' },
    emoney: { id: 9, name: "e-Money", icon: 'mgc_card_line' },
    pajak: { id: 10, name: "Pajak dll", icon: 'mgc_building_2_line' },
    voucher: { id: 11, name: "Voucher", icon: 'mgc_ticket_line' }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("https://api.ditokoku.id/api/newproductsppob");
      
      const data = await response.json();
      setProducts(data || []);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const getCategoryCount = (categoryId) => products.filter(p => p.category_id === categoryId).length;

  const statisticsArray = Object.entries(categories).slice(0, 4).map(([key, cat]) => ({
    icon: cat.icon,
    count: getCategoryCount(cat.id),
    status: cat.name,
    variant: key === 'internet' ? 'bg-primary/25 text-primary' :
             key === 'ewallet' ? 'bg-success/25 text-success' :
             key === 'pdam' ? 'bg-info/25 text-info' :
             'bg-warning/25 text-warning'
  }));

  return (
    <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-6">
      {statisticsArray.map((stat, idx) => {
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

const ManagePPOBProducts = () => {
  const [activeTab, setActiveTab] = useState("internet");
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const categories = {
    internet: { id: 3, name: "Internet & TV", icon: 'mgc_signal_line' },
    ewallet: { id: 4, name: "E-Wallet", icon: 'mgc_wallet_3_line' },
    pdam: { id: 5, name: "PDAM", icon: 'mgc_drop_line' },
    pascabayar: { id: 7, name: "Pascabayar", icon: 'mgc_phone_line' },
    multifinance: { id: 8, name: "Multifinance", icon: 'mgc_bank_card_line' },
    emoney: { id: 9, name: "e-Money", icon: 'mgc_card_line' },
    pajak: { id: 10, name: "Pajak dll", icon: 'mgc_building_2_line' },
    voucher: { id: 11, name: "Voucher", icon: 'mgc_ticket_line' }
  };

  const [formData, setFormData] = useState({
    category_id: 3,
    name: "",
    description: "",
    logo_uri: "",
    buyerSkuCode: "",
    backgroundColor: "#FFFFFF"
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await fetch("https://api.ditokoku.id/api/newproductsppob");
      const data = await response.json();

      setProducts(data || []);
      
      const categoryId = categories[activeTab].id;
      const filtered = (data || []).filter(p => p.category_id === categoryId);
      setFilteredProducts(filtered);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const categoryId = categories[activeTab].id;
    let filtered = products.filter(p => p.category_id === categoryId);
    
    if (searchTerm) {
      filtered = filtered.filter(product => 
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.buyerSkuCode?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredProducts(filtered);
  }, [activeTab, products, searchTerm]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCreate = async () => {
    try {
      const categoryId = categories[activeTab].id;
      
      const response = await fetch("https://api.ditokoku.id/api/newproductsppob", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          category_id: categoryId
        })
      });

      if (!response.ok) throw new Error("Gagal menambah produk");
      
      alert("Produk berhasil ditambahkan!");
      setShowCreateModal(false);
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error("Error creating product:", error);
      alert(error.message);
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`https://api.ditokoku.id/api/newproductsppob/${selectedProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error("Gagal update produk");
      
      alert("Produk berhasil diperbarui!");
      setShowEditModal(false);
      setSelectedProduct(null);
      resetForm();
      fetchProducts();
    } catch (error) {
      console.error("Error updating product:", error);
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus produk ini?")) return;

    try {
      const response = await fetch(`https://api.ditokoku.id/api/newproductsppob/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Gagal menghapus produk");
      
      alert("Produk berhasil dihapus!");
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      alert(error.message);
    }
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setFormData({
      category_id: product.category_id,
      name: product.name || "",
      description: product.description || "",
      logo_uri: product.logo_uri || "",
      buyerSkuCode: product.buyerSkuCode || "",
      backgroundColor: product.backgroundColor || "#FFFFFF"
    });
    setShowEditModal(true);
  };

  const handleDetail = (product) => {
    setSelectedProduct(product);
    setShowDetailModal(true);
  };

  const handleCreateClick = () => {
    resetForm();
    setFormData({
      ...formData,
      category_id: categories[activeTab].id
    });
    setShowCreateModal(true);
  };

  const resetForm = () => {
    setFormData({
      category_id: categories[activeTab].id,
      name: "",
      description: "",
      logo_uri: "",
      buyerSkuCode: "",
      backgroundColor: "#FFFFFF"
    });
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
          <div className="flex gap-2 overflow-x-auto">
            {Object.entries(categories).map(([key, cat]) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-6 py-2 font-medium transition-all rounded-lg whitespace-nowrap ${
                  activeTab === key
                    ? "bg-primary text-white"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <i className={`${cat.icon} me-2`}></i>
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="card">
        <div className="flex flex-wrap justify-between items-center gap-2 p-6">
          <div className="flex gap-2">
            <button 
              onClick={handleCreateClick}
              className="btn bg-primary/20 text-sm font-medium text-primary hover:text-white hover:bg-primary"
            >
              <i className="mgc_add_line me-3"></i> Tambah Produk
            </button>
            <button 
              onClick={fetchProducts}
              className="btn bg-success/25 text-sm font-medium text-success hover:text-white hover:bg-success"
            >
              <i className="mgc_refresh_1_line me-3"></i> Refresh
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Cari nama, deskripsi, atau SKU..."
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
                <th scope="col" className="py-3.5 ps-4 pe-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Logo</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Produk</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">SKU Code</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Kategori</th>
                <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900 dark:text-gray-200">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada produk ditemukan
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="whitespace-nowrap py-4 ps-4 pe-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                        {product.logo_uri ? (
                          <img
                            src={product.logo_uri}
                            alt={product.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 text-gray-400">
                            <i className={`${categories[activeTab].icon} text-2xl`}></i>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-4 pe-3 text-sm">
                      <div className="font-medium text-gray-900 dark:text-gray-200">{product.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{product.description}</div>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm">
                      <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded text-gray-700 dark:text-gray-300">
                        {product.buyerSkuCode}
                      </code>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm">
                      <span className="inline-flex items-center gap-1.5 py-1 px-3 rounded text-xs font-medium bg-primary/25 text-primary">
                        {product.category_name}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-4 px-3 text-center text-sm font-medium">
                      <button 
                        className="me-0.5" 
                        onClick={() => handleEdit(product)}
                        title="Edit"
                      >
                        <i className="mgc_edit_line text-lg"></i>
                      </button>
                      <button 
                        className="mx-0.5"
                        onClick={() => handleDetail(product)}
                        title="Detail"
                      >
                        <i className="mgc_eye_line text-lg"></i>
                      </button>
                      <button 
                        className="ms-0.5 text-danger"
                        onClick={() => handleDelete(product.id)}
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
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-t-lg">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <i className="mgc_add_line"></i> Tambah Produk {categories[activeTab].name}
              </h2>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: IndiHome"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Deskripsi *
                </label>
                <textarea
                  placeholder="Deskripsi produk..."
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Logo URI *
                </label>
                <input
                  type="text"
                  placeholder="https://example.com/logo.png"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                  value={formData.logo_uri}
                  onChange={(e) => setFormData({ ...formData, logo_uri: e.target.value })}
                />
                {formData.logo_uri && (
                  <div className="mt-2">
                    <img
                      src={formData.logo_uri}
                      alt="Preview"
                      className="w-16 h-16 object-cover rounded border border-gray-300 dark:border-gray-700"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Buyer SKU Code *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: indihome"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                  value={formData.buyerSkuCode}
                  onChange={(e) => setFormData({ ...formData, buyerSkuCode: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Background Color
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    className="w-16 h-10 rounded border border-gray-300 dark:border-gray-700 cursor-pointer"
                    value={formData.backgroundColor}
                    onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="#FFFFFF"
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                    value={formData.backgroundColor}
                    onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex justify-end gap-3 rounded-b-lg">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                onClick={() => {
                  setShowCreateModal(false);
                  resetForm();
                }}
              >
                Batal
              </button>
              <button
                className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition-colors"
                onClick={handleCreate}
              >
                <i className="mgc_add_line me-2"></i> Tambah Produk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedProduct && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50">
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-t-lg">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <i className="mgc_edit_line"></i> Edit Produk
              </h2>
              <p className="text-sm text-blue-100 mt-1">ID: {selectedProduct.id}</p>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Deskripsi *
                </label>
                <textarea
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Logo URI *
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                  value={formData.logo_uri}
                  onChange={(e) => setFormData({ ...formData, logo_uri: e.target.value })}
                />
                {formData.logo_uri && (
                  <div className="mt-2">
                    <img
                      src={formData.logo_uri}
                      alt="Preview"
                      className="w-16 h-16 object-cover rounded border border-gray-300 dark:border-gray-700"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Buyer SKU Code *
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                  value={formData.buyerSkuCode}
                  onChange={(e) => setFormData({ ...formData, buyerSkuCode: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Background Color
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    className="w-16 h-10 rounded border border-gray-300 dark:border-gray-700 cursor-pointer"
                    value={formData.backgroundColor}
                    onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                  />
                  <input
                    type="text"
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-700 dark:text-gray-200"
                    value={formData.backgroundColor}
                    onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex justify-end gap-3 rounded-b-lg">
              <button
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedProduct(null);
                  resetForm();
                }}
              >
                Batal
              </button>
              <button
                className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition-colors"
                onClick={handleUpdate}
              >
                <i className="mgc_save_line me-2"></i> Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedProduct && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50">
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl">
            <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-4 rounded-t-lg">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <i className="mgc_eye_line"></i> Detail Produk
              </h2>
            </div>

            <div className="p-6">
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6 mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg overflow-hidden border-2 border-white dark:border-gray-700 shadow-lg">
                    {selectedProduct.logo_uri ? (
                      <img
                        src={selectedProduct.logo_uri}
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-white dark:bg-gray-700">
                        <i className={`${categories[activeTab].icon} text-4xl text-gray-400`}></i>
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-200">{selectedProduct.name}</h3>
                    <p className="text-gray-600 dark:text-gray-400">{selectedProduct.description}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">ID Produk</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedProduct.id}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Category ID</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-200">{selectedProduct.category_id}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">SKU Code</p>
                  <code className="font-semibold text-gray-900 dark:text-gray-200">{selectedProduct.buyerSkuCode}</code>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Kategori</p>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/25 text-primary">
                    {selectedProduct.category_name}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Background Color</p>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-12 h-12 rounded border border-gray-300 dark:border-gray-700"
                      style={{ backgroundColor: selectedProduct.backgroundColor }}
                    ></div>
                    <code className="text-sm text-gray-700 dark:text-gray-300">{selectedProduct.backgroundColor}</code>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Logo URI</p>
                  <code className="text-xs bg-gray-100 dark:bg-gray-700 px-3 py-2 rounded block break-all text-gray-700 dark:text-gray-300">
                    {selectedProduct.logo_uri}
                  </code>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dibuat</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{formatDate(selectedProduct.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Diupdate</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{formatDate(selectedProduct.updated_at)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex justify-end rounded-b-lg">
              <button
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedProduct(null);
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

const PPOBProductsApp = () => {
  return (
    <>
      <PageBreadcrumb 
        title='Produk PPOB' 
        name='PPOB Products' 
        breadCrumbItems={["Ditokoku", "Apps", "PPOB Products"]} 
      />
      <PPOBStatistic />
      <ManagePPOBProducts />
    </>
  )
};

export default PPOBProductsApp