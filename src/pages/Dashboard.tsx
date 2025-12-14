import { useEffect, useState } from "react";
import { api, setAuthToken } from "../api/api";
import SweetCard from "../components/SweetCard";
import SweetForm from "../components/SweetForm";
import {
  Search,
  Filter,
  Loader2,
  RefreshCw,
  PlusCircle,
  ShoppingBag,
  LogOut,
  User,
  Shield,
  X,
  Edit,
  Trash2
} from "lucide-react";

interface Sweet {
  id: number;
  name: string;
  category: string;
  price: number | string;
  quantity: number;
}

export default function Dashboard() {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [filteredSweets, setFilteredSweets] = useState<Sweet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const [showSweetForm, setShowSweetForm] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  
  const isAdmin = localStorage.getItem("is_admin") === "true" || userRole === "admin";

  const categories = [
    "all",
    "Indian",
    "Bengali",
    "South Indian",
    "North Indian",
    "Western",
    "Festive Special",
    "Seasonal"
  ];

  const fetchSweets = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      if (token) setAuthToken(token);

      const res = await api.get("/api/sweets");
      setSweets(res.data);
      setFilteredSweets(res.data);
    } catch (err) {
      setError("Failed to load sweets. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);

    const filtered = sweets.filter((sweet) => {
      const nameMatch = sweet.name
        ?.toLowerCase()
        .includes(term.toLowerCase());

      const categoryMatch = sweet.category
        ?.toLowerCase()
        .includes(term.toLowerCase());

      return nameMatch || categoryMatch;
    });

    if (categoryFilter !== "all") {
      setFilteredSweets(
        filtered.filter(
          (sweet) =>
            sweet.category?.toLowerCase() === categoryFilter.toLowerCase()
        )
      );
    } else {
      setFilteredSweets(filtered);
    }
  };

  const handleCategoryFilter = (category: string) => {
    setCategoryFilter(category);

    let filtered = sweets;

    if (searchTerm) {
      filtered = filtered.filter(
        (sweet) =>
          sweet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          sweet.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (category !== "all") {
      filtered = filtered.filter(
        (sweet) => sweet.category.toLowerCase() === category.toLowerCase()
      );
    }

    setFilteredSweets(filtered);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchSweets();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("is_admin");
    window.location.href = "/login";
  };

  const toggleSweetForm = () => {
    setShowSweetForm(!showSweetForm);
    setEditingSweet(null);
  };

  const handleEditSweet = (sweet: Sweet) => {
    setEditingSweet(sweet);
    setShowSweetForm(true);
  };

  const handleDeleteSweet = async (id: number) => {
    try {
      await api.delete(`/api/sweets/${id}`);
      fetchSweets(); // Refresh the list
    } catch (err) {
      console.error("Failed to delete sweet:", err);
      setError("Failed to delete sweet. Please try again.");
    }
  };

  const handleSweetFormSuccess = () => {
    setShowSweetForm(false);
    setEditingSweet(null);
    fetchSweets();
  };

  // Fetch user role on component mount
  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const token = localStorage.getItem("token");
        if (token) {
          // For now, check localStorage
          const adminStatus = localStorage.getItem("is_admin");
          if (adminStatus) {
            setUserRole(adminStatus === "true" ? "admin" : "user");
          }
        }
      } catch (err) {
        console.error("Failed to fetch user role:", err);
      }
    };

    fetchSweets();
    fetchUserRole();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-pink-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading sweet treats...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-pink-50 to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-pink-100">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-linear-to-br from-pink-500 to-purple-600 rounded-xl">
                <ShoppingBag className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">🍬 Sweet Shop</h1>
                <p className="text-sm text-gray-500">Delicious treats for every mood</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* User Role Badge */}
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${isAdmin ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                {isAdmin ? (
                  <>
                    <Shield className="w-4 h-4" />
                    <span className="text-sm font-medium">Admin</span>
                  </>
                ) : (
                  <>
                    <User className="w-4 h-4" />
                    <span className="text-sm font-medium">User</span>
                  </>
                )}
              </div>

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="p-2 hover:bg-pink-50 rounded-lg transition-colors disabled:opacity-50"
                aria-label="Refresh"
              >
                <RefreshCw className={`w-5 h-5 text-purple-600 ${refreshing ? 'animate-spin' : ''}`} />
              </button>

              {/* Add Sweet Button (Admin Only) */}
              {isAdmin && (
                <button
                  onClick={toggleSweetForm}
                  className="flex items-center gap-2 px-4 py-2 bg-linear-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-300"
                >
                  <PlusCircle className="w-5 h-5" />
                  <span className="hidden sm:inline">
                    {editingSweet ? "Editing..." : "Add Sweet"}
                  </span>
                </button>
              )}

              {/* Logout Button */}
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all duration-300"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Sweet Form Modal (Admin Only) */}
        {isAdmin && showSweetForm && (
          <div className="mb-8 animate-fadeIn">
              <SweetForm 
                refresh={handleSweetFormSuccess} 
                sweet={editingSweet}
                onClose={toggleSweetForm}
              />
          </div>
        )}

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-pink-100">
            <p className="text-sm text-gray-500">Total Sweets</p>
            <p className="text-2xl font-bold text-gray-800">{sweets.length}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-pink-100">
            <p className="text-sm text-gray-500">Showing</p>
            <p className="text-2xl font-bold text-purple-600">{filteredSweets.length}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-pink-100">
            <p className="text-sm text-gray-500">Categories</p>
            <p className="text-2xl font-bold text-pink-600">{categories.length - 1}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-pink-100">
            <p className="text-sm text-gray-500">Last Updated</p>
            <p className="text-lg font-semibold text-gray-800">Just now</p>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-pink-100 p-4 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search sweets by name or category..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
              <Filter className="w-5 h-5 text-gray-400 shrink-0" />
              <div className="flex gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => handleCategoryFilter(category)}
                    className={`px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
                      categoryFilter === category
                        ? "bg-linear-to-r from-pink-500 to-purple-600 text-white shadow-md"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-600">{error}</p>
            <button
              onClick={fetchSweets}
              className="mt-2 text-red-600 hover:text-red-700 font-medium"
            >
              Try again
            </button>
          </div>
        )}

        {/* Admin Instructions */}
        {isAdmin && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-blue-700 font-medium">Admin Controls:</p>
            <p className="text-blue-600 text-sm mt-1">
              Click the <Edit className="inline w-3 h-3 text-blue-600" /> icon to edit sweets or <Trash2 className="inline w-3 h-3 text-red-600" /> to delete them.
            </p>
          </div>
        )}

        {/* Sweets Grid */}
        {filteredSweets.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredSweets.map((sweet) => (
              <SweetCard 
                key={sweet.id} 
                sweet={sweet} 
                refresh={fetchSweets}
                isAdmin={isAdmin}
                onEdit={handleEditSweet}
                onDelete={handleDeleteSweet}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-linear-to-br from-pink-100 to-purple-100 flex items-center justify-center">
                <Search className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-700 mb-2">No sweets found</h3>
              <p className="text-gray-500 mb-6">
                {searchTerm || categoryFilter !== "all"
                  ? "Try adjusting your search or filter to find what you're looking for."
                  : "No sweets available at the moment. Check back soon!"}
              </p>
              {(searchTerm || categoryFilter !== "all") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setCategoryFilter("all");
                    setFilteredSweets(sweets);
                  }}
                  className="px-6 py-3 bg-linear-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        )}

        {/* Floating Add Button for Mobile (Admin Only) */}
        {isAdmin && (
          <button
            onClick={toggleSweetForm}
            className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-linear-to-r from-pink-500 to-purple-600 text-white rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-all z-20"
          >
            {editingSweet ? (
              <Edit className="w-6 h-6" />
            ) : (
              <PlusCircle className="w-6 h-6" />
            )}
          </button>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-pink-100">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-500">
            🍭 Sweet Shop Dashboard • {new Date().getFullYear()}
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Showing {filteredSweets.length} of {sweets.length} sweet treats
          </p>
          <div className="mt-2 text-xs text-gray-400">
            Logged in as: <span className="font-medium">{isAdmin ? "Administrator" : "Regular User"}</span>
            {isAdmin && " • You can edit and delete sweets"}
          </div>
        </div>
      </footer>

      {/* Animation Keyframes */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}