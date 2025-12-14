import { useState, useEffect } from "react";
import { api } from "../api/api";
import {
  Save,
  PlusCircle,
  Edit2,
  X,
  Package,
  Tag,
  IndianRupee,
  Hash,
  Loader2,
  CheckCircle,
  AlertCircle
} from "lucide-react";

interface SweetFormProps {
  refresh: () => void;
  sweet?: any;
  onClose?: () => void;
}

interface FormData {
  name: string;
  category: string;
  price: string;
  quantity: string;
}

export default function SweetForm({ refresh, sweet, onClose }: SweetFormProps) {
  const [form, setForm] = useState<FormData>({
    name: sweet?.name || "",
    category: sweet?.category || "",
    price: sweet?.price?.toString() || "",
    quantity: sweet?.quantity?.toString() || ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formErrors, setFormErrors] = useState<Partial<FormData>>({});

  const isEdit = Boolean(sweet);

  // Predefined categories for dropdown
  const categories = [
    "Indian",
    "Bengali",
    "South Indian",
    "North Indian",
    "Western",
    "Festive Special",
    "Seasonal"
  ];

  useEffect(() => {
    if (sweet) {
      setForm({
        name: sweet.name || "",
        category: sweet.category || "",
        price: sweet.price?.toString() || "",
        quantity: sweet.quantity?.toString() || ""
      });
    }
  }, [sweet]);

  const validateForm = (): boolean => {
    const errors: Partial<FormData> = {};

    if (!form.name.trim()) {
      errors.name = "Name is required";
    } else if (form.name.length < 2) {
      errors.name = "Name must be at least 2 characters";
    }

    if (!form.category.trim()) {
      errors.category = "Category is required";
    }

    if (!form.price.trim()) {
      errors.price = "Price is required";
    } else {
      const priceNum = parseFloat(form.price);
      if (isNaN(priceNum) || priceNum <= 0) {
        errors.price = "Price must be a positive number";
      } else if (priceNum > 10000) {
        errors.price = "Price seems too high";
      }
    }

    if (!form.quantity.trim()) {
      errors.quantity = "Quantity is required";
    } else {
      const quantityNum = parseInt(form.quantity);
      if (isNaN(quantityNum) || quantityNum < 0) {
        errors.quantity = "Quantity must be a non-negative number";
      } else if (quantityNum > 1000) {
        errors.quantity = "Quantity seems too high";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        quantity: parseInt(form.quantity)
      };

      if (isEdit) {
        await api.put(`/api/sweets/${sweet.id}`, payload);
        setSuccess(true);
        setTimeout(() => {
          refresh();
          if (onClose) onClose();
        }, 1500);
      } else {
        await api.post("/api/sweets", payload);
        setSuccess(true);
        setForm({ name: "", category: "", price: "", quantity: "" });
        setTimeout(() => {
          refresh();
          if (onClose) onClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error("Form submission error:", err);
      
      if (err.response?.status === 400) {
        setError("Invalid data. Please check your inputs.");
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        setError("You don't have permission to perform this action.");
      } else if (!err.response) {
        setError("Network error. Please check your connection.");
      } else {
        setError("Failed to save sweet. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    
    // Clear field-specific error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleReset = () => {
    if (isEdit && sweet) {
      setForm({
        name: sweet.name || "",
        category: sweet.category || "",
        price: sweet.price?.toString() || "",
        quantity: sweet.quantity?.toString() || ""
      });
    } else {
      setForm({ name: "", category: "", price: "", quantity: "" });
    }
    setError(null);
    setFormErrors({});
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-linear-to-r from-purple-600 to-pink-500 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
              {isEdit ? (
                <Edit2 className="w-6 h-6 text-white" />
              ) : (
                <PlusCircle className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                {isEdit ? "Update Sweet" : "Add New Sweet"}
              </h2>
              <p className="text-white/90 text-sm">
                {isEdit ? "Edit existing sweet details" : "Add a new sweet to the shop"}
              </p>
            </div>
          </div>
          
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Close form"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          )}
        </div>
      </div>

      <div className="p-6">
        {/* Success Message */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 animate-fadeIn">
            <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
            <div>
              <p className="text-green-700 font-medium">
                {isEdit ? "Sweet updated successfully!" : "Sweet added successfully!"}
              </p>
              <p className="text-green-600 text-sm mt-1">
                {isEdit ? "Changes have been saved." : "New sweet is now available in the shop."}
              </p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Field */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Sweet Name *
            </label>
            <div className="relative">
              <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="name"
                type="text"
                value={form.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Enter sweet name (e.g., Gulab Jamun, Rasgulla)"
                className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                  formErrors.name
                    ? "border-red-300 bg-red-50"
                    : "border-gray-200 hover:border-purple-300"
                }`}
                disabled={loading}
                maxLength={50}
              />
            </div>
            {formErrors.name && (
              <p className="mt-2 text-sm text-red-600 animate-fadeIn">{formErrors.name}</p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              Give your sweet a descriptive and appealing name
            </p>
          </div>

          {/* Category Field */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <select
                id="category"
                value={form.category}
                onChange={(e) => handleInputChange("category", e.target.value)}
                className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none ${
                  formErrors.category
                    ? "border-red-300 bg-red-50"
                    : "border-gray-200 hover:border-purple-300"
                }`}
                disabled={loading}
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="other">Other (please specify)</option>
              </select>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            
            {/* Custom category input */}
            {form.category === "other" && (
              <div className="mt-3">
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => handleInputChange("category", e.target.value)}
                  placeholder="Enter custom category"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            )}
            
            {formErrors.category && (
              <p className="mt-2 text-sm text-red-600 animate-fadeIn">{formErrors.category}</p>
            )}
          </div>

          {/* Price Field */}
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
              Price (₹) *
            </label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="price"
                type="number"
                step="0.01"
                min="0"
                max="10000"
                value={form.price}
                onChange={(e) => handleInputChange("price", e.target.value)}
                placeholder="0.00"
                className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                  formErrors.price
                    ? "border-red-300 bg-red-50"
                    : "border-gray-200 hover:border-purple-300"
                }`}
                disabled={loading}
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                INR
              </div>
            </div>
            {formErrors.price && (
              <p className="mt-2 text-sm text-red-600 animate-fadeIn">{formErrors.price}</p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              Enter price per piece in Indian Rupees
            </p>
          </div>

          {/* Quantity Field */}
          <div>
            <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
              Quantity *
            </label>
            <div className="relative">
              <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                id="quantity"
                type="number"
                min="0"
                max="1000"
                value={form.quantity}
                onChange={(e) => handleInputChange("quantity", e.target.value)}
                placeholder="0"
                className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all ${
                  formErrors.quantity
                    ? "border-red-300 bg-red-50"
                    : "border-gray-200 hover:border-purple-300"
                }`}
                disabled={loading}
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                pieces
              </div>
            </div>
            {formErrors.quantity && (
              <p className="mt-2 text-sm text-red-600 animate-fadeIn">{formErrors.quantity}</p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              Available stock quantity (0 means out of stock)
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 px-4 bg-linear-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {isEdit ? "Updating..." : "Adding..."}
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {isEdit ? "Update Sweet" : "Add Sweet"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="py-3 px-6 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              Reset
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="py-3 px-6 border-2 border-purple-600 text-purple-600 hover:bg-purple-50 font-semibold rounded-xl transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
            )}
          </div>

          {/* Form Info */}
          <div className="pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500">
              <span className="font-medium">Note:</span> Fields marked with * are required.
              {isEdit && " Updating will immediately reflect changes in the shop."}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}