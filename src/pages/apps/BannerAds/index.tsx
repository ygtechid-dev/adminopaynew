import { useState, useEffect } from 'react'
// components
import { PageBreadcrumb } from '../../../components'

const API_URL = "https://api.ditokoku.id/api/banners";
const UPLOAD_URL = "https://api.demoditokoku.my.id/upload";
const IMAGE_BASE_URL_LARAVEL = "https://dash.ditokoku.id/storage/app/public/banner/";
const IMAGE_BASE_URL_EXPRESS = "https://api.ditokoku.id/uploads/banners/";
const API_DITOKOKU_FEATURED = `${API_URL}/ditokoku/featured`;
const API_DITOKOKU_UPDATE = `${API_URL}/ditokoku`;

const BannerStatistic = () => {
  const [stats, setStats] = useState({
    totalPPOB: 0,
    activePPOB: 0,
    totalDitokoku: 0,
    featuredDitokoku: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [ppobRes, ditoRes] = await Promise.all([
        fetch(API_URL),
        fetch(API_DITOKOKU_FEATURED)
      ]);

      const ppobData = await ppobRes.json();
      const ditoData = await ditoRes.json();

      const ppobBanners = ppobData.status ? ppobData.data || [] : [];
      const ditoBanners = ditoData.status ? ditoData.data || [] : [];

      setStats({
        totalPPOB: ppobBanners.length,
        activePPOB: ppobBanners.filter(b => b.is_active === 1).length,
        totalDitokoku: ditoBanners.length,
        featuredDitokoku: ditoBanners.filter(b => b.featured === 1).length
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const statistics = [
    { 
      icon: 'mgc_pic_2_line', 
      count: stats.totalPPOB, 
      status: 'Banner PPOB', 
      variant: 'bg-primary/25 text-primary' 
    },
    { 
      icon: 'mgc_check_circle_line', 
      count: stats.activePPOB, 
      status: 'PPOB Aktif', 
      variant: 'bg-success/25 text-success' 
    },
    { 
      icon: 'mgc_pic_line', 
      count: stats.totalDitokoku, 
      status: 'Banner Ditokoku', 
      variant: 'bg-warning/25 text-warning' 
    },
    { 
      icon: 'mgc_star_line', 
      count: stats.featuredDitokoku, 
      status: 'Featured', 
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

const ManageBanners = () => {
  const [activeTab, setActiveTab] = useState("ppob");
  
  // PPOB States
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState(null);
  const [formNamaBanner, setFormNamaBanner] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formImage, setFormImage] = useState(null);
  const [formActive, setFormActive] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [formTarget, setFormTarget] = useState("ppob");

  // Ditokoku States
  const [bannersDito, setBannersDito] = useState([]);
  const [loadingDito, setLoadingDito] = useState(false);
  const [showModalDito, setShowModalDito] = useState(false);
  const [selectedBannerDito, setSelectedBannerDito] = useState(null);
  const [formDitoTitle, setFormDitoTitle] = useState("");
  const [formDitoImage, setFormDitoImage] = useState(null);
  const [formDitoStatus, setFormDitoStatus] = useState(1);
  const [formDitoFeatured, setFormDitoFeatured] = useState(0);
  const [formDitoLink, setFormDitoLink] = useState("");
  const [formDitoType, setFormDitoType] = useState("default");
  const [previewUrlDito, setPreviewUrlDito] = useState("");

  const getImageUrl = (imageFilename) => {
    if (imageFilename.startsWith('http://') || imageFilename.startsWith('https://')) {
      return imageFilename;
    }
    
    if (/^\d{10,15}-[a-z0-9]+\.[a-z]{2,4}$/i.test(imageFilename)) {
      return `${IMAGE_BASE_URL_EXPRESS}${imageFilename}`;
    }
    
    return `${IMAGE_BASE_URL_LARAVEL}${imageFilename}`;
  };

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error("Failed to fetch banners");
      const data = await res.json();
      setBanners(data.status ? data.data || [] : []);
    } catch (err) {
      console.error(err);
      setBanners([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchBannersDito = async () => {
    try {
      setLoadingDito(true);
      const res = await fetch(API_DITOKOKU_FEATURED);
      if (!res.ok) throw new Error("Gagal memuat data banner Ditokoku");
      const data = await res.json();
      if (data.status) {
        setBannersDito(data.data || []);
      } else {
        setBannersDito([]);
      }
    } catch (err) {
      console.error(err);
      setBannersDito([]);
    } finally {
      setLoadingDito(false);
    }
  };

  useEffect(() => {
    if (activeTab === "ppob") fetchBanners();
    else fetchBannersDito();
  }, [activeTab]);

  const handleOpenModal = (banner) => {
    if (banner) {
      setSelectedBanner(banner);
      setFormNamaBanner(banner.nama_banner);
      setFormUrl(banner.url);
      setFormActive(banner.is_active);
      setFormImage(null);
      setPreviewUrl(banner.url);
      setFormTarget("ppob");
    } else {
      setSelectedBanner(null);
      setFormNamaBanner("");
      setFormUrl("");
      setFormImage(null);
      setFormActive(1);
      setPreviewUrl("");
      setFormTarget("ppob");
      setFormDitoFeatured(0);
      setFormDitoType("default");
    }
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file) => {
    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("photo", file);
      const res = await fetch(UPLOAD_URL, { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload gagal");
      const data = await res.json();
      return data.fileUrl || null;
    } catch (err) {
      console.error("Upload error:", err);
      alert("Gagal upload gambar");
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedBanner && !formImage) {
      alert("Gambar banner wajib diupload untuk banner baru!");
      return;
    }

    try {
      setSaving(true);
      
      if (selectedBanner) {
        let imageUrl = formUrl;
        
        if (formImage) {
          const uploadedUrl = await uploadImage(formImage);
          if (!uploadedUrl) {
            setSaving(false);
            return;
          }
          imageUrl = uploadedUrl;
        }

        const payload = {
          nama_banner: formNamaBanner,
          url: imageUrl,
          is_active: formActive,
          created_by: 1,
        };
        
        const res = await fetch(`${API_URL}/${selectedBanner.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        
        if (!res.ok) throw new Error("Gagal update banner PPOB");

        alert("Banner PPOB berhasil diupdate!");
        setShowModal(false);
        fetchBanners();
        return;
      }

      const results = [];
      
      if (formTarget === "ppob" || formTarget === "both") {
        try {
          const imageUrl = await uploadImage(formImage);
          if (!imageUrl) throw new Error("Upload gagal");

          const payloadPPOB = {
            nama_banner: formNamaBanner,
            url: imageUrl,
            is_active: formActive,
            created_by: 1,
          };
          
          const resPPOB = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payloadPPOB),
          });
          
          if (resPPOB.ok) {
            results.push("PPOB");
          }
        } catch (err) {
          console.error("Error creating PPOB banner:", err);
        }
      }

      if (formTarget === "ditokoku" || formTarget === "both") {
        try {
          const formData = new FormData();
          formData.append("title", formNamaBanner);
          formData.append("image", formImage);
          formData.append("type", formDitoType);
          formData.append("status", formActive.toString());
          formData.append("featured", formDitoFeatured.toString());
          formData.append("zone_id", "6");
          formData.append("module_id", "6");
          formData.append("created_by", "admin");
          formData.append("data", "{}");
          
          const resDito = await fetch(`${API_URL}/ditokoku`, {
            method: "POST",
            body: formData,
          });
          
          if (resDito.ok) {
            results.push("Ditokoku");
          }
        } catch (err) {
          console.error("Error creating Ditokoku banner:", err);
        }
      }

      if (results.length > 0) {
        alert(`Banner berhasil dibuat untuk: ${results.join(" & ")}`);
        setShowModal(false);
        fetchBanners();
        fetchBannersDito();
      } else {
        alert("Gagal membuat banner");
      }

    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan banner");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (banner) => {
    try {
      const newStatus = banner.is_active === 1 ? 0 : 1;
      const res = await fetch(`${API_URL}/${banner.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: newStatus }),
      });
      if (!res.ok) throw new Error("Gagal update status");
      const data = await res.json();
      if (data.status) {
        alert("Status banner berhasil diupdate!");
        fetchBanners();
      } else {
        alert(data.message || "Gagal update status");
      }
    } catch (err) {
      console.error(err);
      alert("Gagal update status banner");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Yakin hapus banner ini?")) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal hapus banner");
      const data = await res.json();
      if (data.status) {
        alert("Banner berhasil dihapus!");
        fetchBanners();
      } else {
        alert(data.message || "Gagal hapus banner");
      }
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus banner");
    }
  };

  // Ditokoku Handlers
  const handleOpenModalDito = (banner) => {
    setSelectedBannerDito(banner);
    setFormDitoTitle(banner.title);
    setFormDitoStatus(banner.status);
    setFormDitoFeatured(banner.featured);
    setFormDitoLink(banner.default_link || "");
    setFormDitoType(banner.type);
    setFormDitoImage(null);
    
    const imageUrl = getImageUrl(banner.image);
    setPreviewUrlDito(imageUrl);
    setShowModalDito(true);
  };

  const handleImageChangeDito = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormDitoImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrlDito(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitDito = async (e) => {
    e.preventDefault();
    
    if (!selectedBannerDito) return;

    try {
      setSaving(true);
      
      const formData = new FormData();
      formData.append("title", formDitoTitle);
      formData.append("status", formDitoStatus.toString());
      formData.append("featured", formDitoFeatured.toString());
      
      if (formDitoLink) {
        formData.append("default_link", formDitoLink);
      }
      
      if (formDitoImage) {
        formData.append("image", formDitoImage);
      }

      const res = await fetch(`${API_DITOKOKU_UPDATE}/${selectedBannerDito.id}`, {
        method: "PUT",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      
      if (data.status) {
        alert("Banner Ditokoku berhasil diupdate!");
        setShowModalDito(false);
        fetchBannersDito();
      } else {
        alert(data.message || "Gagal update banner");
      }
    } catch (err) {
      console.error("Error updating banner:", err);
      alert(`Gagal update banner: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeaturedDito = async (banner) => {
    try {
      const newFeatured = banner.featured === 1 ? 0 : 1;
      const res = await fetch(`${API_DITOKOKU_UPDATE}/${banner.id}/featured`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featured: newFeatured }),
      });
      
      if (!res.ok) throw new Error("Gagal update featured");
      
      const data = await res.json();
      if (data.status) {
        alert(data.message);
        fetchBannersDito();
      } else {
        alert(data.message || "Gagal update featured");
      }
    } catch (err) {
      console.error(err);
      alert("Gagal update featured status");
    }
  };

  const handleToggleStatusDito = async (banner) => {
    try {
      const newStatus = banner.status === 1 ? 0 : 1;
      const res = await fetch(`${API_DITOKOKU_UPDATE}/${banner.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      
      if (!res.ok) throw new Error("Gagal update status");
      
      const data = await res.json();
      if (data.status) {
        alert(data.message);
        fetchBannersDito();
      } else {
        alert(data.message || "Gagal update status");
      }
    } catch (err) {
      console.error(err);
      alert("Gagal update status banner");
    }
  };

  const handleDeleteDito = async (id) => {
    if (!window.confirm("Yakin hapus banner Ditokoku ini?")) return;
    try {
      const res = await fetch(`${API_DITOKOKU_UPDATE}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal hapus banner");
      const data = await res.json();
      if (data.status) {
        alert("Banner Ditokoku berhasil dihapus!");
        fetchBannersDito();
      } else {
        alert(data.message || "Gagal hapus banner");
      }
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus banner");
    }
  };

  if (loading && activeTab === "ppob") {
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
              onClick={() => setActiveTab("ppob")}
              className={`px-6 py-2 font-medium transition-all rounded-lg ${
                activeTab === "ppob"
                  ? "bg-primary text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <i className="mgc_pic_2_line me-2"></i>
              Banner PPOB
            </button>
            <button
              onClick={() => setActiveTab("ditokoku")}
              className={`px-6 py-2 font-medium transition-all rounded-lg ${
                activeTab === "ditokoku"
                  ? "bg-primary text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <i className="mgc_pic_line me-2"></i>
              Banner Ditokoku (Featured)
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="card">
        <div className="flex flex-wrap justify-between items-center gap-2 p-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-200">
              {activeTab === "ppob" ? "Banner PPOB" : "Banner Ditokoku (Featured)"}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {activeTab === "ppob" ? "Kelola banner untuk aplikasi PPOB" : "Kelola banner featured yang tampil di aplikasi Ditokoku"}
            </p>
          </div>
          <div className="flex gap-2">
            {activeTab === "ppob" ? (
              <button
                onClick={() => handleOpenModal()}
                className="btn bg-primary/20 text-sm font-medium text-primary hover:text-white hover:bg-primary"
              >
                <i className="mgc_add_line me-2"></i>
                Tambah Banner
              </button>
            ) : (
              <button
                onClick={fetchBannersDito}
                className="btn bg-success/25 text-sm font-medium text-success hover:text-white hover:bg-success"
              >
                <i className="mgc_refresh_1_line me-2"></i>
                Refresh
              </button>
            )}
          </div>
        </div>

        <div className="p-6">
          {activeTab === "ppob" ? (
            // Banner PPOB
            banners.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                Belum ada banner. Klik "Tambah Banner" untuk membuat banner baru.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {banners.map((b) => (
                  <div key={b.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden hover:shadow-lg transition">
                    <div className="relative h-48">
                      <img src={b.url} alt={b.nama_banner} className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2">
                        <button
                          onClick={() => handleToggleStatus(b)}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            b.is_active === 1 ? "bg-success text-white" : "bg-gray-500 text-white"
                          }`}
                        >
                          {b.is_active === 1 ? "Aktif" : "Nonaktif"}
                        </button>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-200 mb-2">{b.nama_banner}</h3>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">ID: #{b.id}</div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModal(b)}
                          className="flex-1 px-3 py-2 text-sm font-medium text-primary bg-primary/10 rounded-md hover:bg-primary/20 transition-colors"
                        >
                          <i className="mgc_edit_line me-1"></i>
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(b.id)}
                          className="flex-1 px-3 py-2 text-sm font-medium text-danger bg-danger/10 rounded-md hover:bg-danger/20 transition-colors"
                        >
                          <i className="mgc_delete_line me-1"></i>
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            // Banner Ditokoku
            loadingDito ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400 mt-3">Memuat banner Ditokoku...</p>
              </div>
            ) : bannersDito.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                Tidak ada banner featured ditemukan
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bannersDito.map((b) => (
                  <div key={b.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden hover:shadow-lg transition">
                    <div className="relative h-48">
                      <img
                        src={getImageUrl(b.image)}
                        alt={b.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://via.placeholder.com/900x300?text=Image+Not+Found';
                        }}
                      />
                      <div className="absolute top-2 right-2 flex gap-2">
                        <button
                          onClick={() => handleToggleStatusDito(b)}
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            b.status === 1 ? "bg-success text-white" : "bg-gray-500 text-white"
                          }`}
                        >
                          {b.status === 1 ? "Aktif" : "Nonaktif"}
                        </button>
                        <button
                          onClick={() => handleToggleFeaturedDito(b)}
                          className={`p-1.5 rounded-full ${
                            b.featured === 1 ? "bg-warning text-white" : "bg-gray-300 text-gray-600"
                          }`}
                        >
                          <i className="mgc_star_line"></i>
                        </button>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-200 mb-1">{b.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-3">
                        <span>Type: {b.type}</span>
                        <span>•</span>
                        <span>ID: #{b.id}</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModalDito(b)}
                          className="flex-1 px-3 py-2 text-sm font-medium text-primary bg-primary/10 rounded-md hover:bg-primary/20 transition-colors"
                        >
                          <i className="mgc_edit_line me-1"></i>
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteDito(b.id)}
                          className="flex-1 px-3 py-2 text-sm font-medium text-danger bg-danger/10 rounded-md hover:bg-danger/20 transition-colors"
                        >
                          <i className="mgc_delete_line me-1"></i>
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {/* Modal Create/Edit PPOB Banner */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-200">
                  {selectedBanner ? "Edit Banner PPOB" : "Tambah Banner Baru"}
                </h2>
                <button 
                  onClick={() => setShowModal(false)} 
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <i className="mgc_close_line text-2xl"></i>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Nama/Title Banner
                  </label>
                  <input
                    type="text"
                    value={formNamaBanner}
                    onChange={(e) => setFormNamaBanner(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    placeholder="Masukkan nama banner"
                    required
                  />
                </div>

                {/* Target Selection - only for CREATE mode */}
                {!selectedBanner && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Target Banner
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center p-3 border border-gray-300 dark:border-gray-700 rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                        <input
                          type="radio"
                          value="ppob"
                          checked={formTarget === "ppob"}
                          onChange={(e) => setFormTarget(e.target.value)}
                          className="mr-3"
                        />
                        <div>
                          <div className="font-medium text-sm text-gray-900 dark:text-gray-200">Banner PPOB Saja</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">Banner hanya untuk aplikasi PPOB</div>
                        </div>
                      </label>
                      <label className="flex items-center p-3 border border-gray-300 dark:border-gray-700 rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                        <input
                          type="radio"
                          value="ditokoku"
                          checked={formTarget === "ditokoku"}
                          onChange={(e) => setFormTarget(e.target.value)}
                          className="mr-3"
                        />
                        <div>
                          <div className="font-medium text-sm text-gray-900 dark:text-gray-200">Banner Ditokoku Saja</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">Banner hanya untuk aplikasi Ditokoku</div>
                        </div>
                      </label>
                      <label className="flex items-center p-3 border border-gray-300 dark:border-gray-700 rounded-md cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
                        <input
                          type="radio"
                          value="both"
                          checked={formTarget === "both"}
                          onChange={(e) => setFormTarget(e.target.value)}
                          className="mr-3"
                        />
                        <div>
                          <div className="font-medium text-sm text-gray-900 dark:text-gray-200">PPOB & Ditokoku</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">Banner untuk kedua aplikasi sekaligus</div>
                        </div>
                      </label>
                    </div>
                  </div>
                )}

                {/* Ditokoku Options - only show when creating Ditokoku banner */}
                {!selectedBanner && (formTarget === "ditokoku" || formTarget === "both") && (
                  <div className="space-y-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                    <div className="font-medium text-sm text-blue-900 dark:text-blue-300">Pengaturan Banner Ditokoku</div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Type Banner
                      </label>
                      <select
                        value={formDitoType}
                        onChange={(e) => setFormDitoType(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                      >
                        <option value="default">Default</option>
                        <option value="store_wise">Store Wise</option>
                        <option value="item_wise">Item Wise</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Set as Featured?
                      </label>
                      <div className="flex items-center gap-4">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            checked={formDitoFeatured === 1}
                            onChange={() => setFormDitoFeatured(1)}
                            className="mr-2"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">Ya</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            checked={formDitoFeatured === 0}
                            onChange={() => setFormDitoFeatured(0)}
                            className="mr-2"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">Tidak</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Gambar Banner {selectedBanner ? "(Optional - kosongkan jika tidak ingin ganti)" : "(Required)"}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    required={!selectedBanner}
                  />
                  {previewUrl && (
                    <div className="mt-3">
                      <img src={previewUrl} alt="Preview" className="w-full h-48 object-cover rounded-md border border-gray-300 dark:border-gray-700" />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        checked={formActive === 1}
                        onChange={() => setFormActive(1)}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Aktif</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        checked={formActive === 0}
                        onChange={() => setFormActive(0)}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Nonaktif</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="flex-1 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving || uploading ? "Menyimpan..." : selectedBanner ? "Update Banner" : "Simpan Banner"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Ditokoku Banner */}
      {showModalDito && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-200">
                  Edit Banner Ditokoku
                </h2>
                <button 
                  onClick={() => setShowModalDito(false)} 
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  <i className="mgc_close_line text-2xl"></i>
                </button>
              </div>

              <form onSubmit={handleSubmitDito} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Title Banner
                  </label>
                  <input
                    type="text"
                    value={formDitoTitle}
                    onChange={(e) => setFormDitoTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    placeholder="Masukkan title banner"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Default Link (Optional)
                  </label>
                  <input
                    type="text"
                    value={formDitoLink}
                    onChange={(e) => setFormDitoLink(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Gambar Banner (Optional - kosongkan jika tidak ingin ganti)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChangeDito}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary dark:bg-gray-700 dark:text-gray-200"
                  />
                  {previewUrlDito && (
                    <div className="mt-3">
                      <img src={previewUrlDito} alt="Preview" className="w-full h-48 object-cover rounded-md border border-gray-300 dark:border-gray-700" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          checked={formDitoStatus === 1}
                          onChange={() => setFormDitoStatus(1)}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Aktif</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          checked={formDitoStatus === 0}
                          onChange={() => setFormDitoStatus(0)}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Nonaktif</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Featured</label>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          checked={formDitoFeatured === 1}
                          onChange={() => setFormDitoFeatured(1)}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Ya</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          checked={formDitoFeatured === 0}
                          onChange={() => setFormDitoFeatured(0)}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Tidak</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md p-3 text-sm text-blue-700 dark:text-blue-300">
                  <strong>Info:</strong> Banner ID: #{selectedBannerDito?.id} | Type: {selectedBannerDito?.type}
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModalDito(false)}
                    className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? "Menyimpan..." : "Update Banner"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const BannersApp = () => {
  return (
    <>
      <PageBreadcrumb 
        title='Banner' 
        name='Banner Management' 
        breadCrumbItems={["Ditokoku", "Apps", "Banners"]} 
      />
      <BannerStatistic />
      <ManageBanners />
    </>
  )
};

export default BannersApp