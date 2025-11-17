import { useState, useEffect } from 'react'
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Save, 
  X, 
  Upload, 
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react'
import { PageBreadcrumb } from '../../components'

interface OnboardingScreen {
  id: number;
  title: string;
  description: string;
  image: string | null;
  order_index: number;
  is_active: number;
  created_at: string;
  updated_at: string;
}

const OnboardingManagement = () => {
  const [screens, setScreens] = useState<OnboardingScreen[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    order_index: 1,
    image: null as File | null,
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const API_URL = 'https://api.ditokoku.id/api/onboarding';
  const IMAGE_BASE_URL = 'https://api.ditokoku.id/uploads/onboarding';

  // Fetch all onboarding screens
  const fetchScreens = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(API_URL);
      const data = await res.json();
      
      if (data.status) {
        setScreens(data.data);
      } else {
        setError(data.message);
      }
    } catch (err: any) {
      console.error('Error fetching screens:', err);
      setError('Gagal mengambil data onboarding');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScreens();
  }, []);

  // Handle image upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Ukuran file maksimal 5MB');
        return;
      }

      setFormData({ ...formData, image: file });
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      order_index: 1,
      image: null,
    });
    setImagePreview(null);
    setIsEditing(false);
    setEditingId(null);
  };

  // Handle create/update
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('Title wajib diisi');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('order_index', String(formData.order_index));
      
      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }

      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        body: formDataToSend,
      });

      const data = await res.json();

      if (data.status) {
        setSuccess(data.message);
        resetForm();
        fetchScreens();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.message);
      }
    } catch (err: any) {
      console.error('Error saving screen:', err);
      setError('Gagal menyimpan data');
    } finally {
      setSaving(false);
    }
  };

  // Handle edit
  const handleEdit = (screen: OnboardingScreen) => {
    setFormData({
      title: screen.title,
      description: screen.description,
      order_index: screen.order_index,
      image: null,
    });
    
    if (screen.image) {
      setImagePreview(`${IMAGE_BASE_URL}/${screen.image}`);
    }
    
    setEditingId(screen.id);
    setIsEditing(true);
    
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus onboarding screen ini?')) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (data.status) {
        setSuccess(data.message);
        fetchScreens();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.message);
      }
    } catch (err: any) {
      console.error('Error deleting screen:', err);
      setError('Gagal menghapus data');
    }
  };

  // Handle toggle status
  const handleToggleStatus = async (id: number, currentStatus: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: currentStatus === 1 ? 0 : 1 }),
      });

      const data = await res.json();

      if (data.status) {
        setSuccess(data.message);
        fetchScreens();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        setError(data.message);
      }
    } catch (err: any) {
      console.error('Error toggling status:', err);
      setError('Gagal mengubah status');
    }
  };

  // Get available order indexes
  const getAvailableOrders = () => {
    const usedOrders = screens
      .filter(s => editingId ? s.id !== editingId : true)
      .map(s => s.order_index);
    return [1, 2, 3].filter(order => !usedOrders.includes(order));
  };

  const availableOrders = getAvailableOrders();

  return (
    <>
      <PageBreadcrumb 
        title='Onboarding Management' 
        name='Kelola Onboarding Screen App' 
        breadCrumbItems={["Ditokoku", "App", "Onboarding"]} 
      />

      <div className="space-y-6">
        {/* Alert Messages */}
        {error && (
          <div className="card border-l-4 border-red-500 bg-red-50 dark:bg-red-900/20">
            <div className="p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span className="font-medium text-red-800 dark:text-red-400">{error}</span>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto text-red-600 hover:text-red-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="card border-l-4 border-green-500 bg-green-50 dark:bg-green-900/20">
            <div className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span className="font-medium text-green-800 dark:text-green-400">{success}</span>
                <button
                  onClick={() => setSuccess(null)}
                  className="ml-auto text-green-600 hover:text-green-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Info Card */}
        <div className="card bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold mb-2">Onboarding Screens</h1>
                <p className="text-blue-100">
                  Kelola maksimal 3 screen onboarding untuk aplikasi mobile
                </p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold">{screens.length}/3</div>
                <div className="text-sm text-blue-100">Screen</div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Section */}
        <div className="card">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {isEditing ? 'Edit Onboarding Screen' : 'Tambah Onboarding Screen'}
              </h2>
              {isEditing && (
                <button
                  onClick={resetForm}
                  className="btn btn-light btn-sm flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Batal Edit
                </button>
              )}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Urutan Screen <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.order_index}
                    onChange={(e) => setFormData({ ...formData, order_index: parseInt(e.target.value) })}
                    className="form-select"
                    required
                    disabled={availableOrders.length === 0 && !isEditing}
                  >
                    {isEditing && (
                      <option value={formData.order_index}>Screen {formData.order_index}</option>
                    )}
                    {availableOrders.map(order => (
                      <option key={order} value={order}>Screen {order}</option>
                    ))}
                  </select>
                  {availableOrders.length === 0 && !isEditing && (
                    <p className="text-xs text-red-500 mt-1">
                      Semua urutan sudah terpakai. Hapus screen yang ada untuk menambah baru.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Judul <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="form-input"
                    placeholder="Contoh: Selamat Datang"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Deskripsi
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="form-input min-h-[120px]"
                    placeholder="Deskripsi singkat untuk screen ini..."
                  />
                </div>
              </div>

              {/* Right Column - Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Gambar Ilustrasi
                </label>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                  {imagePreview ? (
                    <div className="space-y-3">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="mx-auto max-h-[200px] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImagePreview(null);
                          setFormData({ ...formData, image: null });
                        }}
                        className="btn btn-sm btn-light"
                      >
                        Hapus Gambar
                      </button>
                    </div>
                  ) : (
                    <div>
                      <ImageIcon className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                      <label className="cursor-pointer">
                        <span className="btn btn-sm btn-primary">
                          <Upload className="w-4 h-4 mr-2" />
                          Upload Gambar
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleImageChange}
                        />
                      </label>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                        PNG, JPG, GIF, WEBP (Max 5MB)
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-6 flex justify-end gap-3">
              {isEditing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="btn btn-light"
                >
                  Batal
                </button>
              )}
              <button
                type="submit"
                disabled={saving || (availableOrders.length === 0 && !isEditing)}
                className="btn btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : isEditing ? 'Update Screen' : 'Tambah Screen'}
              </button>
            </div>
          </form>
        </div>

        {/* List Screens */}
        <div className="card">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              Daftar Onboarding Screens
            </h2>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-3"></div>
              <p className="text-gray-600 dark:text-gray-400">Memuat data...</p>
            </div>
          ) : screens.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 dark:text-gray-500 text-5xl mb-4">📱</div>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Belum ada onboarding screen
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                Tambahkan screen pertama untuk memulai
              </p>
            </div>
          ) : (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {screens.sort((a, b) => a.order_index - b.order_index).map((screen) => (
                  <div
                    key={screen.id}
                    className="card border border-gray-200 dark:border-gray-700 overflow-hidden"
                  >
                    {/* Image */}
                    <div className="relative bg-gray-100 dark:bg-gray-800 h-[200px]">
                      {screen.image ? (
                        <img
                          src={`${IMAGE_BASE_URL}/${screen.image}`}
                          alt={screen.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-16 h-16 text-gray-400" />
                        </div>
                      )}
                      
                      {/* Order Badge */}
                      <div className="absolute top-3 left-3 bg-primary text-white px-3 py-1 rounded-full text-sm font-bold">
                        Screen {screen.order_index}
                      </div>

                      {/* Status Badge */}
                      <div className="absolute top-3 right-3">
                        <button
                          onClick={() => handleToggleStatus(screen.id, screen.is_active)}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            screen.is_active === 1
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {screen.is_active === 1 ? (
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              Aktif
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <EyeOff className="w-3 h-3" />
                              Nonaktif
                            </span>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-2">
                        {screen.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                        {screen.description || 'Tidak ada deskripsi'}
                      </p>
                      
                      {/* Actions */}
                      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => handleEdit(screen)}
                          className="flex-1 btn btn-sm btn-light flex items-center justify-center gap-2"
                        >
                          <Edit2 className="w-4 h-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(screen.id)}
                          className="flex-1 btn btn-sm bg-red-600 hover:bg-red-700 text-white flex items-center justify-center gap-2"
                        >
                          <Trash2 className="w-4 h-4" />
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default OnboardingManagement;