import { useState, useEffect } from 'react'
import { RefreshCw, Send, Users, CheckSquare, Square, AlertCircle, CheckCircle } from 'lucide-react'
import { PageBreadcrumb } from '../../components'

interface User {
  id: number;
  f_name?: string;
  l_name?: string;
  phone: string;
  email?: string;
  status?: number;
  nama_konter?: string;
}

interface BroadcastResult {
  total: number;
  sent: number;
  failed: number;
  results: Array<{
    phone: string;
    success: boolean;
    message?: string;
  }>;
}

const BroadcastWhatsApp = () => {
  const [targetType, setTargetType] = useState<"user" | "agen">("user");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedPhones, setSelectedPhones] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<BroadcastResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectAll, setSelectAll] = useState(true);

  const apiBase = "https://api.ditokoku.id/api/users";
  const broadcastUrl = "https://apiwa.demoditokoku.my.id/api/broadcast";

  // Fetch Recipients
  const fetchRecipients = async () => {
    try {
      setLoading(true);
      setError(null);
      const url = targetType === "user" ? `${apiBase}` : `${apiBase}/agen`;
      const res = await fetch(url);
      const json = await res.json();

      let data: User[] = [];
      if (targetType === "user") {
        data = Array.isArray(json) ? json : json.data || [];
        data = data.filter(
          (u: any) => u.phone && !u.phone.includes("null") && u.status === 1
        );
      } else {
        data = json.data || [];
      }

      setUsers(data);
      setSelectedPhones(data.map((u) => u.phone));
      setSelectAll(true);
    } catch (err: any) {
      console.error("Fetch recipients error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipients();
  }, [targetType]);

  // Send Broadcast
  const sendBroadcast = async () => {
    if (!message.trim()) {
      alert("Pesan tidak boleh kosong!");
      return;
    }

    if (selectedPhones.length === 0) {
      alert("Tidak ada nomor terpilih untuk broadcast!");
      return;
    }

    try {
      setSending(true);
      setResult(null);
      setError(null);
      
      const res = await fetch(broadcastUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phones: selectedPhones, message }),
      });
      
      const json = await res.json();
      setResult(json);
    } catch (err: any) {
      console.error("Broadcast error:", err);
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  // Toggle Select All
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedPhones([]);
    } else {
      setSelectedPhones(users.map((u) => u.phone));
    }
    setSelectAll(!selectAll);
  };

  // Toggle Individual
  const handleTogglePhone = (phone: string) => {
    if (selectedPhones.includes(phone)) {
      setSelectedPhones((prev) => prev.filter((p) => p !== phone));
      setSelectAll(false);
    } else {
      const newSelected = [...selectedPhones, phone];
      setSelectedPhones(newSelected);
      if (newSelected.length === users.length) {
        setSelectAll(true);
      }
    }
  };

  const getUserName = (user: User) => {
    if (targetType === "user") {
      return `${user.f_name || ""} ${user.l_name || ""}`.trim() || user.email || "-";
    }
    return user.nama_konter || `${user.f_name || ""} ${user.l_name || ""}`.trim() || "-";
  };

  return (
    <>
      <PageBreadcrumb 
        title='Broadcast WhatsApp' 
        name='Kirim Pesan WhatsApp Massal' 
        breadCrumbItems={["Ditokoku", "WhatsApp", "Broadcast"]} 
      />

      <div className="space-y-6">
        {/* Header Card */}
        <div className="card bg-gradient-to-r from-green-500 to-emerald-600 text-white">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-white/20 rounded-lg">
                <Send className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Broadcast WhatsApp</h1>
                <p className="text-green-100">Kirim pesan massal ke pengguna atau agen</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Message Composer */}
          <div className="lg:col-span-2 space-y-6">
            {/* Target Type Selection */}
            <div className="card">
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Pilih Target Penerima
                </label>
                <div className="flex gap-4">
                  <button
                    onClick={() => setTargetType("user")}
                    className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                      targetType === "user"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Users className="w-5 h-5" />
                      <span className="font-semibold">User (Retail)</span>
                    </div>
                  </button>
                  <button
                    onClick={() => setTargetType("agen")}
                    className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                      targetType === "agen"
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Users className="w-5 h-5" />
                      <span className="font-semibold">Agen</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Message Input */}
            <div className="card">
              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Isi Pesan
                </label>
                <textarea
                  className="form-input min-h-[200px]"
                  placeholder="Tulis pesan WhatsApp yang ingin dikirim..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <div className="flex items-center justify-between mt-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {message.length} karakter
                  </p>
                  {message.trim() && (
                    <div className="flex items-center gap-1 text-xs text-green-600">
                      <CheckCircle className="w-3 h-3" />
                      <span>Pesan siap dikirim</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="card">
              <div className="p-6">
                <div className="flex flex-wrap gap-3">
                  <button
                    disabled={sending || loading || selectedPhones.length === 0 || !message.trim()}
                    onClick={sendBroadcast}
                    className="btn btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    {sending ? "Mengirim..." : `Kirim ke ${selectedPhones.length} Nomor`}
                  </button>

                  <button
                    onClick={() => {
                      setSelectedPhones([]);
                      setSelectAll(false);
                    }}
                    disabled={selectedPhones.length === 0}
                    className="btn btn-light disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Hapus Semua Pilihan
                  </button>
                </div>
              </div>
            </div>

            {/* Result Section */}
            {result && (
              <div className="card border-l-4 border-green-500">
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      Hasil Broadcast
                    </h3>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{result.total}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Total</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">{result.sent}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Sukses</p>
                    </div>
                    <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <p className="text-2xl font-bold text-red-600 dark:text-red-400">{result.failed}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Gagal</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-400">Nomor</th>
                          <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 dark:text-gray-400">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {result.results.map((r, i) => (
                          <tr key={i}>
                            <td className="px-4 py-2 text-gray-700 dark:text-gray-300">{r.phone}</td>
                            <td className="px-4 py-2">
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                                r.success
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                  : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                              }`}>
                                {r.success ? (
                                  <>
                                    <CheckCircle className="w-3 h-3" />
                                    Terkirim
                                  </>
                                ) : (
                                  <>
                                    <AlertCircle className="w-3 h-3" />
                                    Gagal
                                  </>
                                )}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Error Alert */}
            {error && (
              <div className="card border-l-4 border-red-500 bg-red-50 dark:bg-red-900/20">
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                    <span className="font-medium text-red-800 dark:text-red-400">
                      {error}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - Recipients List */}
          <div className="lg:col-span-1">
            <div className="card sticky top-6">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Daftar Penerima
                  </h3>
                  <button
                    onClick={fetchRecipients}
                    disabled={loading}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
                    title="Refresh data"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                  </button>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Total Penerima
                    </span>
                    <span className="text-lg font-bold text-primary">{users.length}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Terpilih
                    </span>
                    <span className="text-lg font-bold text-green-600 dark:text-green-400">
                      {selectedPhones.length}
                    </span>
                  </div>

                  <button
                    onClick={handleSelectAll}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                  >
                    {selectAll ? (
                      <>
                        <CheckSquare className="w-4 h-4" />
                        <span className="text-sm font-medium">Batalkan Semua</span>
                      </>
                    ) : (
                      <>
                        <Square className="w-4 h-4" />
                        <span className="text-sm font-medium">Pilih Semua</span>
                      </>
                    )}
                  </button>
                </div>

                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Memuat data...</p>
                  </div>
                ) : (
                  <div className="overflow-y-auto max-h-[500px] space-y-2">
                    {users.map((user) => (
                      <label
                        key={user.id}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                          selectedPhones.includes(user.phone)
                            ? "border-primary bg-primary/5"
                            : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedPhones.includes(user.phone)}
                          onChange={() => handleTogglePhone(user.phone)}
                          className="form-checkbox"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                            {getUserName(user)}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {user.phone}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BroadcastWhatsApp;