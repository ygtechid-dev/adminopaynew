import { useState, useEffect } from 'react'
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  Edit2, 
  Save, 
  X, 
  RefreshCw, 
  Package, 
  TrendingUp, 
  CheckCircle, 
  AlertCircle 
} from "lucide-react"
import { PageBreadcrumb } from '../../components'

interface PriceConfig {
  tier_two_percent: number;
  tier_three_percent: number;
  tier_two_nominal?: number;
  tier_three_nominal?: number;
  use_nominal?: boolean;
  updated_at?: string;
}

interface AgentConfig {
  id: number;
  min_topup: string;
  min_saldo: string;
  updated_at: string;
}

interface DeductConfig {
  id: number;
  config_name: string;
  amount: string;
  is_active: number;
  created_at: string;
  updated_at: string;
}

interface SNKItem {
  id: number;
  title: string;
  order: number;
  items: string[];
  is_active: number;
}

interface Product {
  buyer_sku_code: string;
  product_name: string;
  category: string;
  brand: string;
  seller_name: string;
  price: number;
  buyer_product_status: boolean;
  seller_product_status: boolean;
}

interface PPOBConfig {
  id: number;
  name: string;
  label: string;
  route: string;
  order_index: number;
  is_active: number;
}

const PPOBPriceConfig = () => {
  const [activeTab, setActiveTab] = useState<"umum" | "markup" | "digiflazz" | "config" | "snk">("umum");
  
  // Markup Config State
  const [config, setConfig] = useState<PriceConfig | null>(null);
  const [tierTwo, setTierTwo] = useState("");
  const [tierThree, setTierThree] = useState("");
  const [tierTwoNominal, setTierTwoNominal] = useState("");
  const [tierThreeNominal, setTierThreeNominal] = useState("");
  const [useNominal, setUseNominal] = useState(false);
  const [markupLoading, setMarkupLoading] = useState(false);
  const [markupSaving, setMarkupSaving] = useState(false);
  const [markupMessage, setMarkupMessage] = useState<string | null>(null);

  // Agent Config State (Tab Umum)
  const [agentConfig, setAgentConfig] = useState<AgentConfig | null>(null);
  const [minTopup, setMinTopup] = useState("");
  const [minSaldo, setMinSaldo] = useState("");
  const [deductConfig, setDeductConfig] = useState<DeductConfig | null>(null);
  const [deductAmount, setDeductAmount] = useState("");
  const [autoUpgrade, setAutoUpgrade] = useState(false);
  const [umumLoading, setUmumLoading] = useState(false);
  const [umumSaving, setUmumSaving] = useState(false);
  const [umumMessage, setUmumMessage] = useState<string | null>(null);

  // SNK State
  const [snkData, setSnkData] = useState<SNKItem[]>([]);
  const [snkLoading, setSnkLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ title: "", items: [""] });

  // Digiflazz Stats State
  const [products, setProducts] = useState<Product[]>([]);
  const [digiflazzLoading, setDigiflazzLoading] = useState(false);
  const [lastSync, setLastSync] = useState<string>("");

  // PPOB Config State
  const [configPpob, setConfigPpob] = useState<PPOBConfig[]>([]);
  const [configLoading, setConfigLoading] = useState(false);

  // API URLs
  const CONFIG_PPOB_API_URL = "https://api.ditokoku.id/api/menu-ppob";
  const MARKUP_API_URL = "https://api.ditokoku.id/api/sync/digiflazz/config";
  const AGENT_API_URL = "https://api.ditokoku.id/api/config-price";
  const DEDUCT_API_URL = "https://api.ditokoku.id/api/deduct-saldo/config";
  const SNK_API_URL = "https://api.ditokoku.id/api/snk-agen";
  const PRODUCTS_API_URL = "https://api.ditokoku.id/api/products";

  // Helper Functions
  const formatCurrency = (value: string | number) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return "Rp 0";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Fetch Functions
  const fetchUmumConfig = async () => {
    try {
      setUmumLoading(true);
      
      // Fetch Agent Config
      const agentRes = await fetch(AGENT_API_URL);
      if (agentRes.ok) {
        const agentData = await agentRes.json();
        if (agentData.success && agentData.data) {
          setAgentConfig(agentData.data);
          setMinTopup(String(agentData.data.min_topup || ""));
          setMinSaldo(String(agentData.data.min_saldo || ""));
        }
      }

      // Fetch Deduct Config
      const deductRes = await fetch(DEDUCT_API_URL);
      if (deductRes.ok) {
        const deductData = await deductRes.json();
        if (deductData.success && deductData.config) {
          setDeductConfig(deductData.config);
          setDeductAmount(String(deductData.config.amount || ""));
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUmumLoading(false);
    }
  };

  const fetchMarkupConfig = async () => {
    try {
      setMarkupLoading(true);
      const res = await fetch(MARKUP_API_URL);
      if (!res.ok) throw new Error("Gagal mengambil konfigurasi harga");
      const data = await res.json();

      setConfig(data);
      setTierTwo(String(data.tier_two_percent || ""));
      setTierThree(String(data.tier_three_percent || ""));
      setTierTwoNominal(String(data.tier_two_nominal || ""));
      setTierThreeNominal(String(data.tier_three_nominal || ""));
      setUseNominal(Boolean(data.use_nominal));
    } catch (err) {
      console.error(err);
    } finally {
      setMarkupLoading(false);
    }
  };

  const fetchSNKData = async () => {
    try {
      setSnkLoading(true);
      const res = await fetch(SNK_API_URL);
      if (!res.ok) throw new Error("Gagal mengambil data SNK");
      const response = await res.json();
      
      if (response.status && response.data) {
        setSnkData(response.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSnkLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      setDigiflazzLoading(true);
      const res = await fetch(PRODUCTS_API_URL);
      if (!res.ok) throw new Error("Gagal mengambil data produk");
      const data = await res.json();
      
      if (Array.isArray(data)) {
        setProducts(data);
        setLastSync(new Date().toLocaleString("id-ID", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDigiflazzLoading(false);
    }
  };

  const fetchConfigPpob = async () => {
    try {
      setConfigLoading(true);
      const res = await fetch(CONFIG_PPOB_API_URL);
      const data = await res.json();
      if (data.status && Array.isArray(data.data)) {
        setConfigPpob(data.data);
      }
    } catch (err) {
      console.error("Error fetching PPOB config:", err);
    } finally {
      setConfigLoading(false);
    }
  };

  // Save Functions
  const handleSaveUmum = async () => {
    try {
      setUmumSaving(true);
      setUmumMessage(null);

      // Update Agent Config
      const agentPayload = {
        min_topup: parseFloat(minTopup),
        min_saldo: parseFloat(minSaldo),
      };

      const agentRes = await fetch(AGENT_API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(agentPayload),
      });

      // Update Deduct Config
      const deductPayload = {
        amount: parseFloat(deductAmount),
      };

      const deductRes = await fetch(DEDUCT_API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deductPayload),
      });

      if (agentRes.ok && deductRes.ok) {
        setUmumMessage("Konfigurasi berhasil diperbarui ✅");
        await fetchUmumConfig();
      } else {
        setUmumMessage("Gagal memperbarui konfigurasi ❌");
      }
    } catch (err) {
      console.error(err);
      setUmumMessage("Gagal memperbarui konfigurasi ❌");
    } finally {
      setUmumSaving(false);
    }
  };

  const handleSaveMarkup = async () => {
    try {
      setMarkupSaving(true);
      setMarkupMessage(null);

      const payload = {
        tier_two_percent: parseFloat(tierTwo) || 0,
        tier_three_percent: parseFloat(tierThree) || 0,
        tier_two_nominal: parseFloat(tierTwoNominal) || 0,
        tier_three_nominal: parseFloat(tierThreeNominal) || 0,
        use_nominal: useNominal,
      };

      const res = await fetch(MARKUP_API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Gagal menyimpan konfigurasi");

      const result = await res.json();
      setMarkupMessage("Konfigurasi berhasil diperbarui ✅");
      setConfig(result);
    } catch (err) {
      console.error(err);
      setMarkupMessage("Gagal memperbarui konfigurasi ❌");
    } finally {
      setMarkupSaving(false);
    }
  };

  const handleToggleConfig = async (id: number, currentStatus: number) => {
    try {
      const res = await fetch(`${CONFIG_PPOB_API_URL}/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: currentStatus === 1 ? 0 : 1 }),
      });
      const result = await res.json();
      if (result.status) {
        await fetchConfigPpob();
      } else {
        alert(result.message || "Gagal ubah status");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat update status");
    }
  };

  // SNK Handlers
  const handleEditSNK = (snk: SNKItem) => {
    setEditingId(snk.id);
    setEditForm({ title: snk.title, items: snk.items });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({ title: "", items: [""] });
  };

  const handleUpdateSNK = async (id: number) => {
    try {
      const res = await fetch(`${SNK_API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section_title: editForm.title,
          section_order: snkData.find(s => s.id === id)?.order || 1,
          items: editForm.items.filter(item => item.trim() !== "")
        }),
      });

      if (!res.ok) throw new Error("Gagal update SNK");

      await fetchSNKData();
      setEditingId(null);
      setEditForm({ title: "", items: [""] });
    } catch (err) {
      console.error(err);
      alert("Gagal update SNK");
    }
  };

  const handleCreateSNK = async () => {
    try {
      const res = await fetch(SNK_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section_title: editForm.title,
          section_order: snkData.length + 1, // Auto increment order
          items: editForm.items.filter(item => item.trim() !== ""),
          is_active: 1 // Default aktif
        }),
      });

      if (!res.ok) throw new Error("Gagal menambah SNK");

      await fetchSNKData();
      setEditingId(null);
      setEditForm({ title: "", items: [""] });
      
      // Optional: Show success message
      alert("SNK berhasil ditambahkan!");
    } catch (err) {
      console.error(err);
      alert("Gagal menambahkan SNK");
    }
  };


  const handleDeleteSNK = async (id: number) => {
    if (!confirm("Yakin ingin menghapus section ini?")) return;

    try {
      const res = await fetch(`${SNK_API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Gagal hapus SNK");

      await fetchSNKData();
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus SNK");
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: number) => {
    try {
      const res = await fetch(`${SNK_API_URL}/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: currentStatus === 1 ? 0 : 1 }),
      });

      if (!res.ok) throw new Error("Gagal update status");

      await fetchSNKData();
    } catch (err) {
      console.error(err);
      alert("Gagal update status");
    }
  };

  const addNewItem = () => {
    setEditForm({ ...editForm, items: [...editForm.items, ""] });
  };

  const removeItem = (index: number) => {
    const newItems = editForm.items.filter((_, i) => i !== index);
    setEditForm({ ...editForm, items: newItems });
  };

  const updateItem = (index: number, value: string) => {
    const newItems = [...editForm.items];
    newItems[index] = value;
    setEditForm({ ...editForm, items: newItems });
  };

  // Calculate stats from products
  const getProductStats = () => {
    const total = products.length;
    const active = products.filter(p => p.buyer_product_status && p.seller_product_status).length;
    const maintenance = products.filter(p => !p.buyer_product_status || !p.seller_product_status).length;
    
    return { total, active, maintenance };
  };

  const stats = getProductStats();

  useEffect(() => {
    if (activeTab === "umum") fetchUmumConfig();
    if (activeTab === "markup") fetchMarkupConfig();
    if (activeTab === "snk") fetchSNKData();
    if (activeTab === "digiflazz") fetchProducts();
    if (activeTab === "config") fetchConfigPpob();
  }, [activeTab]);

  return (
    <>
      <PageBreadcrumb 
        title='Konfigurasi PPOB' 
        name='Konfigurasi Sistem PPOB' 
        breadCrumbItems={["Ditokoku", "PPOB", "Konfigurasi"]} 
      />

      <div className="card">
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          {[
            { id: "umum", label: "Umum" },
            { id: "markup", label: "Markup Harga" },
            { id: "digiflazz", label: "Digiflazz" },
            { id: "snk", label: "Syarat & Ketentuan" },
            { id: "config", label: "Config Menu PPOB" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "text-primary border-b-2 border-primary bg-primary/5"
                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* Tab Umum */}
          {activeTab === "umum" && (
            <div className="max-w-3xl mx-auto">
              {umumLoading ? (
                <div className="text-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
                  <p className="text-gray-600 dark:text-gray-400 mt-3">Memuat konfigurasi...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="card border border-gray-200 dark:border-gray-700">
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                        Konfigurasi Agen
                      </h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Minimum Topup Upgrade Agen (Rp)
                          </label>
                          <input
                            type="number"
                            value={minTopup}
                            onChange={(e) => setMinTopup(e.target.value)}
                            className="form-input"
                            placeholder="Contoh: 100000"
                          />
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Preview: {formatCurrency(minTopup)}
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Saldo Agen Mengendap (Rp)
                          </label>
                          <input
                            type="number"
                            value={minSaldo}
                            onChange={(e) => setMinSaldo(e.target.value)}
                            className="form-input"
                            placeholder="Contoh: 50000"
                          />
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Preview: {formatCurrency(minSaldo)}
                          </p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Potongan Biaya Bulanan Agen (Rp)
                          </label>
                          <input
                            type="number"
                            value={deductAmount}
                            onChange={(e) => setDeductAmount(e.target.value)}
                            className="form-input"
                            placeholder="Contoh: 20000"
                          />
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Preview: {formatCurrency(deductAmount)}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                            Biaya yang akan dipotong setiap bulan dari saldo agen
                          </p>
                          {deductConfig?.is_active === 1 && (
                            <div className="flex items-center gap-1 mt-2">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span className="text-xs text-green-600 font-medium">Status: Aktif</span>
                            </div>
                          )}
                        </div>

                        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <label className="block text-sm font-medium text-gray-900 dark:text-gray-100">
                                Upgrade Agen Otomatis
                              </label>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                Otomatis upgrade ke agen saat topup ≥ minimal
                              </p>
                            </div>
                            <button
                              onClick={() => setAutoUpgrade(!autoUpgrade)}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                autoUpgrade ? "bg-primary" : "bg-gray-300 dark:bg-gray-600"
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  autoUpgrade ? "translate-x-6" : "translate-x-1"
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      </div>

                      {agentConfig?.updated_at && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                          Terakhir diperbarui: {formatDate(agentConfig.updated_at)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      disabled={umumSaving}
                      onClick={handleSaveUmum}
                      className="btn btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save className="w-4 h-4" />
                      {umumSaving ? "Menyimpan..." : "Simpan Perubahan"}
                    </button>
                  </div>

                  {umumMessage && (
                    <div className={`text-center font-medium ${umumMessage.includes("✅") ? "text-green-600" : "text-red-600"}`}>
                      {umumMessage}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab Markup Harga */}
          {activeTab === "markup" && (
            <div className="max-w-2xl mx-auto">
              {markupLoading ? (
                <div className="text-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
                  <p className="text-gray-600 dark:text-gray-400 mt-3">Memuat konfigurasi...</p>
                </div>
              ) : (
                <>
                  {/* Mode toggle */}
                  <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        Mode Perhitungan Markup
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Pilih apakah markup menggunakan persentase (%) atau nominal (Rp)
                      </p>
                    </div>
                    <button
                      onClick={() => setUseNominal(!useNominal)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        useNominal ? "bg-primary" : "bg-gray-300 dark:bg-gray-600"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          useNominal ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Input Fields */}
                  <div className="card border border-gray-200 dark:border-gray-700">
                    <div className="p-6">
                      {!useNominal ? (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Persentase Agen (%) dari Harga Digiflazz
                            </label>
                            <input
                              type="number"
                              value={tierTwo}
                              onChange={(e) => setTierTwo(e.target.value)}
                              className="form-input"
                              placeholder="Contoh: 5"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Persentase Retail (%) dari Harga Digiflazz
                            </label>
                            <input
                              type="number"
                              value={tierThree}
                              onChange={(e) => setTierThree(e.target.value)}
                              className="form-input"
                              placeholder="Contoh: 10"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Nominal Agen (Rp) dari Harga Digiflazz
                            </label>
                            <input
                              type="number"
                              value={tierTwoNominal}
                              onChange={(e) => setTierTwoNominal(e.target.value)}
                              className="form-input"
                              placeholder="Contoh: 300"
                            />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Preview: {formatCurrency(tierTwoNominal)}
                            </p>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Nominal Retail (Rp) dari Harga Digiflazz
                            </label>
                            <input
                              type="number"
                              value={tierThreeNominal}
                              onChange={(e) => setTierThreeNominal(e.target.value)}
                              className="form-input"
                              placeholder="Contoh: 500"
                            />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Preview: {formatCurrency(tierThreeNominal)}
                            </p>
                          </div>
                        </div>
                      )}

                      {config?.updated_at && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                          Terakhir diperbarui: {formatDate(config.updated_at)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      disabled={markupSaving}
                      onClick={handleSaveMarkup}
                      className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {markupSaving ? "Menyimpan..." : "Simpan Perubahan"}
                    </button>
                  </div>

                  {markupMessage && (
                    <div
                      className={`mt-4 text-center font-medium ${
                        markupMessage.includes("✅") ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {markupMessage}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Tab Digiflazz */}
          {activeTab === "digiflazz" && (
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                  Status & Info Digiflazz
                </h2>
                <button
                  onClick={fetchProducts}
                  disabled={digiflazzLoading}
                  className="btn btn-primary flex items-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${digiflazzLoading ? "animate-spin" : ""}`} />
                  Refresh
                </button>
              </div>

              {digiflazzLoading ? (
                <div className="text-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
                  <p className="text-gray-600 dark:text-gray-400 mt-3">Memuat data produk...</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="card bg-gradient-to-r from-primary to-purple-600 text-white">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <CheckCircle className="w-6 h-6" />
                        <div>
                          <h3 className="font-semibold text-lg">Status Koneksi: Aktif</h3>
                          <p className="text-blue-100 text-sm">
                            Sinkronisasi terakhir: {lastSync || "Belum pernah sync"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="card border border-gray-200 dark:border-gray-700">
                      <div className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Total Produk</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                              {stats.total}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="card border border-gray-200 dark:border-gray-700">
                      <div className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                            <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Produk Aktif</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                              {stats.active}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="card border border-gray-200 dark:border-gray-700">
                      <div className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                            <AlertCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Dalam Perbaikan</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                              {stats.maintenance}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="card border border-gray-200 dark:border-gray-700">
                      <div className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                            <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Tingkat Keberhasilan</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">97.5%</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

{/* Tab SNK (Syarat & Ketentuan) */}
       {/* Tab SNK (Syarat & Ketentuan) */}
          {activeTab === "snk" && (
            <div className="max-w-4xl mx-auto">
              {/* Header dengan tombol tambah */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    Syarat & Ketentuan Agen
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Kelola section dan item syarat & ketentuan
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingId(-1); // -1 untuk mode tambah baru
                    setEditForm({ title: "", items: [""] });
                  }}
                  className="btn btn-primary flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Tambah SNK Baru
                </button>
              </div>

              {snkLoading ? (
                <div className="text-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
                  <p className="text-gray-600 dark:text-gray-400 mt-3">Memuat data SNK...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Form Tambah Baru */}
                  {editingId === -1 && (
                    <div className="card border-2 border-primary bg-primary/5">
                      <div className="p-4">
                        <div className="flex items-center gap-2 mb-4">
                          <Plus className="w-5 h-5 text-primary" />
                          <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                            Tambah Section Baru
                          </h3>
                        </div>
                        
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              Judul Section
                            </label>
                            <input
                              type="text"
                              value={editForm.title}
                              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                              className="form-input"
                              placeholder="Contoh: Ketentuan Umum"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Item-item
                            </label>
                            <div className="space-y-2">
                              {editForm.items.map((item, idx) => (
                                <div key={idx} className="flex gap-2">
                                  <input
                                    type="text"
                                    value={item}
                                    onChange={(e) => updateItem(idx, e.target.value)}
                                    className="form-input flex-1"
                                    placeholder={`Item ${idx + 1}`}
                                  />
                                  {editForm.items.length > 1 && (
                                    <button
                                      onClick={() => removeItem(idx)}
                                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          <button
                            onClick={addNewItem}
                            className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 mt-2"
                          >
                            <Plus className="w-4 h-4" /> Tambah Item
                          </button>

                          <div className="flex gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <button
                              onClick={handleCreateSNK}
                              disabled={!editForm.title.trim() || editForm.items.every(i => !i.trim())}
                              className="btn btn-sm bg-green-600 hover:bg-green-700 text-white flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Save className="w-4 h-4" /> Simpan
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="btn btn-sm btn-light flex items-center gap-1"
                            >
                              <X className="w-4 h-4" /> Batal
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* List SNK */}
                  {snkData.length === 0 && editingId !== -1 ? (
                    <div className="text-center py-10">
                      <div className="text-gray-400 dark:text-gray-500 text-5xl mb-4">📋</div>
                      <p className="text-gray-500 dark:text-gray-400 mb-4">
                        Belum ada data syarat & ketentuan
                      </p>
                      <button
                        onClick={() => {
                          setEditingId(-1);
                          setEditForm({ title: "", items: [""] });
                        }}
                        className="btn btn-primary inline-flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Tambah SNK Pertama
                      </button>
                    </div>
                  ) : (
                    snkData.map((snk) => (
                      <div key={snk.id} className="card border border-gray-200 dark:border-gray-700">
                        <div className="p-4">
                          {editingId === snk.id ? (
                            <div className="space-y-3">
                              <input
                                type="text"
                                value={editForm.title}
                                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                className="form-input"
                                placeholder="Judul Section"
                              />
                              
                              <div className="space-y-2">
                                {editForm.items.map((item, idx) => (
                                  <div key={idx} className="flex gap-2">
                                    <input
                                      type="text"
                                      value={item}
                                      onChange={(e) => updateItem(idx, e.target.value)}
                                      className="form-input flex-1"
                                      placeholder={`Item ${idx + 1}`}
                                    />
                                    <button
                                      onClick={() => removeItem(idx)}
                                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>

                              <button
                                onClick={addNewItem}
                                className="text-sm text-primary hover:text-primary/80 flex items-center gap-1"
                              >
                                <Plus className="w-4 h-4" /> Tambah Item
                              </button>

                              <div className="flex gap-2 pt-2">
                                <button
                                  onClick={() => handleUpdateSNK(snk.id)}
                                  className="btn btn-sm bg-green-600 hover:bg-green-700 text-white flex items-center gap-1"
                                >
                                  <Save className="w-4 h-4" /> Simpan
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="btn btn-sm btn-light flex items-center gap-1"
                                >
                                  <X className="w-4 h-4" /> Batal
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                  <GripVertical className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                                  <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                                    {snk.order}. {snk.title}
                                  </h3>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => handleToggleStatus(snk.id, snk.is_active)}
                                    className={`px-3 py-1 text-xs rounded-full font-medium ${
                                      snk.is_active === 1
                                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                        : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                                    }`}
                                  >
                                    {snk.is_active === 1 ? "Aktif" : "Nonaktif"}
                                  </button>
                                  <button
                                    onClick={() => handleEditSNK(snk)}
                                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteSNK(snk.id)}
                                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                              <ul className="space-y-2 pl-7">
                                {snk.items.map((item, idx) => (
                                  <li key={idx} className="text-gray-700 dark:text-gray-300 text-sm list-disc">
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab Config Menu PPOB */}
          {activeTab === "config" && (
            <div className="max-w-4xl mx-auto">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  Config Menu PPOB
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Kelola status aktif/nonaktif untuk setiap menu PPOB
                </p>
              </div>

              {configLoading ? (
                <div className="text-center py-10">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
                  <p className="text-gray-600 dark:text-gray-400 mt-3">Memuat data PPOB...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {configPpob.length === 0 ? (
                    <div className="col-span-full text-center py-10">
                      <div className="text-gray-400 dark:text-gray-500 text-5xl mb-4">📦</div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Belum ada konfigurasi menu PPOB
                      </p>
                    </div>
                  ) : (
                    configPpob.map((item) => (
                      <div 
                        key={item.id} 
                        className="card border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
                      >
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                                {item.label}
                              </h3>
                              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-mono">
                                {item.name}
                              </p>
                            </div>
                            <button
                              onClick={() => handleToggleConfig(item.id, item.is_active)}
                              className={`px-3 py-1 text-xs rounded-full font-medium transition-colors ${
                                item.is_active === 1
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/40"
                                  : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                              }`}
                            >
                              {item.is_active === 1 ? "Aktif" : "Nonaktif"}
                            </button>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                              <span className="font-medium mr-2">Route:</span>
                              <code className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-xs">
                                {item.route}
                              </code>
                            </div>
                            <div className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                              <span className="font-medium mr-2">Urutan:</span>
                              <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded font-semibold">
                                #{item.order_index}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Info Card */}
              {configPpob.length > 0 && (
                <div className="mt-6 card bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="text-blue-600 dark:text-blue-400">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-1">
                          Informasi
                        </h4>
                        <p className="text-sm text-blue-800 dark:text-blue-400">
                          Status "Aktif" akan menampilkan menu ini di aplikasi mobile. 
                          Status "Nonaktif" akan menyembunyikan menu dari pengguna.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Summary Stats */}
              {configPpob.length > 0 && (
                <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="card border border-gray-200 dark:border-gray-700 text-center">
                    <div className="p-4">
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {configPpob.length}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Total Menu</p>
                    </div>
                  </div>
                  <div className="card border border-gray-200 dark:border-gray-700 text-center">
                    <div className="p-4">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {configPpob.filter(c => c.is_active === 1).length}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Menu Aktif</p>
                    </div>
                  </div>
                  <div className="card border border-gray-200 dark:border-gray-700 text-center">
                    <div className="p-4">
                      <p className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                        {configPpob.filter(c => c.is_active === 0).length}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Menu Nonaktif</p>
                    </div>
                  </div>
                  <div className="card border border-gray-200 dark:border-gray-700 text-center">
                    <div className="p-4">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {configPpob.filter(c => c.is_active === 1).length > 0 
                          ? Math.round((configPpob.filter(c => c.is_active === 1).length / configPpob.length) * 100)
                          : 0}%
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Tingkat Aktif</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
     

        </div>
      </div>
    </>
  );
};

export default PPOBPriceConfig;