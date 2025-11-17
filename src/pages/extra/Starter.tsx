import { useState, useEffect } from 'react'
// components
import { PageBreadcrumb } from '../../components'

const API_BASE_URL = "https://api.ditokoku.id/api";

const ProductStatistic = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    inactiveProducts: 0,
    avgPrice: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      const data = await response.json();

      const products = data || [];
      const active = products.filter(p => p.buyer_product_status === 1 && p.seller_product_status === 1).length;
      const avgPrice = products.length > 0 
        ? products.reduce((sum, p) => sum + parseFloat(p.price || 0), 0) / products.length 
        : 0;

      setStats({
        totalProducts: products.length,
        activeProducts: active,
        inactiveProducts: products.length - active,
        avgPrice: avgPrice
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(amount);
  };

  const statistics = [
    { 
      icon: 'mgc_box_3_line', 
      count: stats.totalProducts, 
      status: 'Total Produk', 
      variant: 'bg-primary/25 text-primary' 
    },
    { 
      icon: 'mgc_check_circle_line', 
      count: stats.activeProducts, 
      status: 'Produk Aktif', 
      variant: 'bg-success/25 text-success' 
    },
    { 
      icon: 'mgc_close_circle_line', 
      count: stats.inactiveProducts, 
      status: 'Produk Nonaktif', 
      variant: 'bg-danger/25 text-danger' 
    },
    { 
      icon: 'mgc_currency_dollar_2_line', 
      count: formatRupiah(stats.avgPrice), 
      status: 'Harga Rata-rata', 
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
                  <h3 className="text-gray-700 mt-1 text-2xl font-bold mb-5 dark:text-gray-300">
                    {typeof stat.count === 'number' ? stat.count : stat.count}
                  </h3>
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

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [types, setTypes] = useState([]);
  const [sellers, setSellers] = useState([]);
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncType, setSyncType] = useState(null);

  const [formData, setFormData] = useState({
    product_name: "",
    category_id: "",
    brand_id: "",
    type_id: "",
    seller_id: "",
    price: "",
    priceTierTwo: "",
    priceTierThree: "",
    buyer_sku_code: "",
    buyer_product_status: true,
    seller_product_status: true,
    unlimited_stock: true,
    stock: 0,
    multi: true,
    start_cut_off: "",
    end_cut_off: "",
    description: "",
    nominal_point: 0
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, searchTerm, categoryFilter, brandFilter, statusFilter]);

  const fetchAllData = async () => {
    try {
      setLoading(true);

      const [productsRes, categoriesRes, brandsRes, typesRes, sellersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/products`),
        fetch(`${API_BASE_URL}/categories`),
        fetch(`${API_BASE_URL}/brands`),
        fetch(`${API_BASE_URL}/product-types`),
        fetch(`${API_BASE_URL}/sellers`)
      ]);

      const productsData = await productsRes.json();
      const categoriesData = await categoriesRes.json();
      const brandsData = await brandsRes.json();
      const typesData = await typesRes.json();
      const sellersData = await sellersRes.json();

      setProducts(productsData || []);
      setFilteredProducts(productsData || []);
      setCategories(categoriesData || []);
      setBrands(brandsData || []);
      setTypes(typesData || []);
      setSellers(sellersData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.product_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.buyer_sku_code?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter) {
      filtered = filtered.filter(product => product.category_id === parseInt(categoryFilter));
    }

    if (brandFilter) {
      filtered = filtered.filter(product => product.brand_id === parseInt(brandFilter));
    }

    if (statusFilter === "active") {
      filtered = filtered.filter(product => product.buyer_product_status === 1 && product.seller_product_status === 1);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter(product => product.buyer_product_status === 0 || product.seller_product_status === 0);
    }

    setFilteredProducts(filtered);
  };

  const handleCreate = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error("Gagal menambah produk");

      alert("Produk berhasil ditambahkan!");
      setShowCreateModal(false);
      resetForm();
      fetchAllData();
    } catch (error) {
      console.error("Error creating product:", error);
      alert(error.message);
    }
  };

  const handleUpdate = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${selectedProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error("Gagal update produk");

      alert("Produk berhasil diperbarui!");
      setShowEditModal(false);
      setSelectedProduct(null);
      resetForm();
      fetchAllData();
    } catch (error) {
      console.error("Error updating product:", error);
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin ingin menghapus produk ini?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Gagal menghapus produk");

      alert("Produk berhasil dihapus!");
      fetchAllData();
    } catch (error) {
      console.error("Error deleting product:", error);
      alert(error.message);
    }
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setFormData({
      product_name: product.product_name || "",
      category_id: product.category_id || "",
      brand_id: product.brand_id || "",
      type_id: product.type_id || "",
      seller_id: product.seller_id || "",
      price: product.price || "",
      priceTierTwo: product.priceTierTwo || "",
      priceTierThree: product.priceTierThree || "",
      buyer_sku_code: product.buyer_sku_code || "",
      buyer_product_status: product.buyer_product_status === 1,
      seller_product_status: product.seller_product_status === 1,
      unlimited_stock: product.unlimited_stock === 1,
      stock: product.stock || 0,
      multi: product.multi === 1,
      start_cut_off: product.start_cut_off || "",
      end_cut_off: product.end_cut_off || "",
      description: product.description || "",
      nominal_point: product.nominal_point || 0
    });
    setShowEditModal(true);
  };

  const handleDetail = (product) => {
    setSelectedProduct(product);
    setShowDetailModal(true);
  };

  const resetForm = () => {
    setFormData({
      product_name: "",
      category_id: "",
      brand_id: "",
      type_id: "",
      seller_id: "",
      price: "",
      priceTierTwo: "",
      priceTierThree: "",
      buyer_sku_code: "",
      buyer_product_status: true,
      seller_product_status: true,
      unlimited_stock: true,
      stock: 0,
      multi: true,
      start_cut_off: "",
      end_cut_off: "",
      description: "",
      nominal_point: 0
    });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setCategoryFilter("");
    setBrandFilter("");
    setStatusFilter("");
  };

  const handleSyncPrabayar = async () => {
    if (!window.confirm("Yakin ingin sync data produk prabayar? Proses ini mungkin memakan waktu beberapa menit.")) return;

    try {
      setSyncing(true);
      setSyncType('prabayar');
      
      const response = await fetch(`${API_BASE_URL}/sync/digiflazzprabayar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });

      if (!response.ok) throw new Error("Gagal sync prabayar");

      const result = await response.json();
      alert(`Sync prabayar berhasil! Inserted: ${result.totalInserted}, Updated: ${result.totalUpdated}, Skipped: ${result.totalSkipped}`);
      
      fetchAllData();
    } catch (error) {
      console.error("Error syncing prabayar:", error);
      alert(error.message || "Gagal sync produk prabayar");
    } finally {
      setSyncing(false);
      setSyncType(null);
    }
  };

  const handleSyncPascabayar = async () => {
    if (!window.confirm("Yakin ingin sync data produk pascabayar? Proses ini mungkin memakan waktu beberapa menit.")) return;

    try {
      setSyncing(true);
      setSyncType('pascabayar');
      
      const response = await fetch(`${API_BASE_URL}/sync/digiflazzpasca`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });

      if (!response.ok) throw new Error("Gagal sync pascabayar");

      const result = await response.json();
      alert(`Sync pascabayar berhasil! Inserted: ${result.totalInserted}, Updated: ${result.totalUpdated}, Skipped: ${result.totalSkipped}`);
      
      fetchAllData();
    } catch (error) {
      console.error("Error syncing pascabayar:", error);
      alert(error.message || "Gagal sync produk pascabayar");
    } finally {
      setSyncing(false);
      setSyncType(null);
    }
  };

  const formatRupiah = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0
    }).format(amount);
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
      {/* Sync Buttons */}
      <div className="card mb-6">
        <div className="p-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-200">Sinkronisasi Produk</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Sync produk dari Digiflazz</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSyncPrabayar}
                disabled={syncing}
                className="btn bg-primary/20 text-sm font-medium text-primary hover:text-white hover:bg-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {syncing && syncType === 'prabayar' ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent inline-block me-2"></div>
                    Syncing...
                  </>
                ) : (
                  <>
                    <i className="mgc_refresh_1_line me-2"></i>
                    Sync Prabayar
                  </>
                )}
              </button>
              
              <button
                onClick={handleSyncPascabayar}
                disabled={syncing}
                className="btn bg-success/20 text-sm font-medium text-success hover:text-white hover:bg-success disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {syncing && syncType === 'pascabayar' ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent inline-block me-2"></div>
                    Syncing...
                  </>
                ) : (
                  <>
                    <i className="mgc_refresh_1_line me-2"></i>
                    Sync Pascabayar
                  </>
                )}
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
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cari Produk</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nama produk atau SKU..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kategori</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
              >
                <option value="">Semua Kategori</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand</label>
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
              >
                <option value="">Semua Brand</option>
                {brands.map(brand => (
                  <option key={brand.id} value={brand.id}>{brand.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-gray-800 dark:text-gray-200"
              >
                <option value="">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                <i className="mgc_refresh_1_line me-2"></i>Clear
              </button>
              <button
                onClick={() => {
                  resetForm();
                  setShowCreateModal(true);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90"
              >
                <i className="mgc_add_line me-2"></i>Tambah
              </button>
            </div>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-400 mt-4">
            Menampilkan {filteredProducts.length} dari {products.length} produk
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="card">
        <div className="flex flex-wrap justify-between items-center gap-2 p-6">
          <button 
            onClick={fetchAllData}
            className="btn bg-primary/20 text-sm font-medium text-primary hover:text-white hover:bg-primary"
          >
            <i className="mgc_refresh_1_line me-3"></i> Refresh Data
          </button>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn bg-success/25 text-lg font-medium text-success hover:text-white hover:bg-success">
              <i className="mgc_settings_3_line"></i>
            </button>
            <button type="button" className="btn bg-dark/25 text-sm font-medium text-slate-900 dark:text-slate-200/70 hover:text-white hover:bg-dark/90">
              <i className="mgc_download_2_line me-2"></i>Export
            </button>
          </div>
        </div>

        <div className="relative overflow-x-auto">
          <table className="w-full divide-y divide-gray-300 dark:divide-gray-700">
            <thead className="bg-slate-300 bg-opacity-20 border-t dark:bg-slate-800 divide-gray-300 dark:border-gray-700">
              <tr>
                <th scope="col" className="py-3.5 ps-4 pe-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">SKU</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Produk</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Kategori</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Brand</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Harga</th>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">Status</th>
                <th scope="col" className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900 dark:text-gray-200">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                    Tidak ada produk ditemukan
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                    <td className="whitespace-nowrap py-4 ps-4 pe-3 text-sm font-mono text-gray-900 dark:text-gray-200">
                      {product.buyer_sku_code}
                    </td>
                    <td className="py-4 pe-3 text-sm">
                      <div className="font-medium text-gray-900 dark:text-gray-200">{product.product_name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{product.seller_name || '-'}</div>
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                      {product.category_name || '-'}
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                      {product.brand_name || '-'}
                    </td>
                    <td className="whitespace-nowrap py-4 pe-3 text-sm">
                      <div className="font-medium text-gray-900 dark:text-gray-200">{formatRupiah(product.price)}</div>
                      {product.priceTierTwo && (
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Tier 2: {formatRupiah(product.priceTierTwo)}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <div className={`inline-flex items-center gap-1.5 py-1 px-3 rounded text-xs font-medium ${
                        product.buyer_product_status === 1 && product.seller_product_status === 1
                          ? "bg-success/25 text-success"
                          : "bg-danger/25 text-danger"
                      }`}>
                        {product.buyer_product_status === 1 && product.seller_product_status === 1 ? "Aktif" : "Nonaktif"}
                      </div>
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

      {/* Create/Edit Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50">
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-200">
                {showCreateModal ? "Tambah Produk" : "Edit Produk"}
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Produk *</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.product_name}
                    onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SKU Code *</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.buyer_sku_code}
                    onChange={(e) => setFormData({ ...formData, buyer_sku_code: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kategori *</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                  >
                    <option value="">Pilih Kategori</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand *</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.brand_id}
                    onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                  >
                    <option value="">Pilih Brand</option>
                    {brands.map(brand => (
                      <option key={brand.id} value={brand.id}>{brand.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipe *</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.type_id}
                    onChange={(e) => setFormData({ ...formData, type_id: e.target.value })}
                  >
                    <option value="">Pilih Tipe</option>
                    {types.map(type => (
                      <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Seller *</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.seller_id}
                    onChange={(e) => setFormData({ ...formData, seller_id: e.target.value })}
                  >
                    <option value="">Pilih Seller</option>
                    {sellers.map(seller => (
                      <option key={seller.id} value={seller.id}>{seller.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Harga Agen Platinum *</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Harga Agen Basic</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.priceTierTwo}
                    onChange={(e) => setFormData({ ...formData, priceTierTwo: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price Tier 3</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.priceTierThree}
                    onChange={(e) => setFormData({ ...formData, priceTierThree: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nominal Point</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.nominal_point}
                    onChange={(e) => setFormData({ ...formData, nominal_point: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    disabled={formData.unlimited_stock}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Cut Off</label>
                  <input
                    type="time"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.start_cut_off}
                    onChange={(e) => setFormData({ ...formData, start_cut_off: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Cut Off</label>
                  <input
                    type="time"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    value={formData.end_cut_off}
                    onChange={(e) => setFormData({ ...formData, end_cut_off: e.target.value })}
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deskripsi</label>
                  <textarea
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="col-span-2 grid grid-cols-4 gap-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="mr-2 rounded border-gray-300 text-primary focus:ring-primary"
                      checked={formData.buyer_product_status}
                      onChange={(e) => setFormData({ ...formData, buyer_product_status: e.target.checked })}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Buyer Active</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="mr-2 rounded border-gray-300 text-primary focus:ring-primary"
                      checked={formData.seller_product_status}
                      onChange={(e) => setFormData({ ...formData, seller_product_status: e.target.checked })}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Seller Active</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="mr-2 rounded border-gray-300 text-primary focus:ring-primary"
                      checked={formData.unlimited_stock}
                      onChange={(e) => setFormData({ ...formData, unlimited_stock: e.target.checked })}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Unlimited Stock</span>
                  </label>

                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      className="mr-2 rounded border-gray-300 text-primary focus:ring-primary"
                      checked={formData.multi}
                      onChange={(e) => setFormData({ ...formData, multi: e.target.checked })}
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Multi</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"
                  onClick={() => {
                    setShowCreateModal(false);
                    setShowEditModal(false);
                    resetForm();
                  }}
                >
                  Batal
                </button>
                <button
                  className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-md hover:bg-primary/90"
                  onClick={showCreateModal ? handleCreate : handleUpdate}
                >
                  {showCreateModal ? "Tambah" : "Update"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedProduct && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4 bg-gray-900 bg-opacity-50">
          <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-lg font-bold mb-4 text-gray-900 dark:text-gray-200">Detail Produk</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">ID:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.id}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">SKU Code:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200 font-mono">{selectedProduct.buyer_sku_code}</p>
                </div>

                <div className="col-span-2">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Nama Produk:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.product_name}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Kategori:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.category_name || '-'}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Brand:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.brand_name || '-'}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Tipe:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.type_name || '-'}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Seller:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.seller_name || '-'}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Harga Agen Platinum:</span>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-200">{formatRupiah(selectedProduct.price)}</p>
                </div>

                {selectedProduct.priceTierTwo && (
                  <div>
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Harga Agen Basic:</span>
                    <p className="text-sm text-gray-900 dark:text-gray-200">{formatRupiah(selectedProduct.priceTierTwo)}</p>
                  </div>
                )}

                {selectedProduct.priceTierThree && (
                  <div>
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Price Tier 3:</span>
                    <p className="text-sm text-gray-900 dark:text-gray-200">{formatRupiah(selectedProduct.priceTierThree)}</p>
                  </div>
                )}

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Stock:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">
                    {selectedProduct.unlimited_stock ? "Unlimited" : selectedProduct.stock}
                  </p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Nominal Point:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.nominal_point || 0}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Start Cut Off:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.start_cut_off || "-"}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">End Cut Off:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.end_cut_off || "-"}</p>
                </div>

                <div className="col-span-2">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Deskripsi:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">{selectedProduct.description || "-"}</p>
                </div>

                <div className="col-span-2">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Status:</span>
                  <div className="flex gap-2 mt-1">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      selectedProduct.buyer_product_status === 1
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                    }`}>
                      Buyer: {selectedProduct.buyer_product_status === 1 ? "Aktif" : "Nonaktif"}
                    </span>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      selectedProduct.seller_product_status === 1
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                    }`}>
                      Seller: {selectedProduct.seller_product_status === 1 ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Dibuat:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">
                    {new Date(selectedProduct.created_at).toLocaleString("id-ID")}
                  </p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Diupdate:</span>
                  <p className="text-sm text-gray-900 dark:text-gray-200">
                    {new Date(selectedProduct.updated_at).toLocaleString("id-ID")}
                  </p>
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <button
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"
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
        </div>
      )}
    </div>
  )
}

const ProductsApp = () => {
  return (
    <>
      <PageBreadcrumb 
        title='Produk PPOB' 
        name='Manajemen Produk' 
        breadCrumbItems={["Ditokoku", "Apps", "Products"]} 
      />
      <ProductStatistic />
      <ManageProducts />
    </>
  )
};

export default ProductsApp