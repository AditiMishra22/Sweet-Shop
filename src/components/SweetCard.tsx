import { useState } from "react";
import { api } from "../api/api";
import {
    ShoppingCart,
    Package,
    Tag,
    IndianRupee,
    Loader2,
    CheckCircle,
    AlertCircle,
    Star,
    Heart,
    Share2,
    TrendingUp,
    Edit,
    Trash2
} from "lucide-react";

interface Sweet {
    id: number;
    name: string;
    category: string;
    price: number | string;
    quantity: number;
    description?: string;
    imageUrl?: string;
    rating?: number;
    popularity?: number;
}

interface SweetCardProps {
    sweet: Sweet;
    refresh: () => void;
    onEdit?: (sweet: Sweet) => void;
    onDelete?: (id: number) => void;
    isAdmin: boolean;
}

export default function SweetCard({ sweet, refresh, onEdit, onDelete }: SweetCardProps) {
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [showDetails, setShowDetails] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const isAdmin = localStorage.getItem("is_admin") === "true";

    const categoryColors: Record<string, string> = {
        chocolate: "bg-amber-900 text-amber-50",
        candy: "bg-pink-600 text-pink-50",
        gummies: "bg-purple-600 text-purple-50",
        lollipop: "bg-red-500 text-red-50",
        baked: "bg-orange-600 text-orange-50",
        indian: "bg-amber-900 text-amber-50",
        bengali: "bg-pink-600 text-pink-50",
        "south indian": "bg-purple-600 text-purple-50",
        "north indian": "bg-red-500 text-red-50",
        western: "bg-blue-500 text-blue-50",
        "festive special": "bg-orange-600 text-orange-50",
        seasonal: "bg-green-600 text-green-50",
        default: "bg-gray-600 text-gray-50"
    };

    const getCategoryColor = (category: string) => {
        return categoryColors[category.toLowerCase()] || categoryColors.default;
    };

    const purchase = async () => {
        if (quantity > sweet.quantity) {
            setError(`Only ${sweet.quantity} items available`);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await api.post(`/api/sweets/${sweet.id}/purchase`, { quantity });
            setSuccess(true);

            // Show success message briefly before refreshing
            setTimeout(() => {
                setSuccess(false);
                refresh();
            }, 1500);
        } catch (err: any) {
            console.error("Purchase error:", err);

            if (err.response?.status === 400) {
                setError("Insufficient stock available");
            } else if (err.response?.status === 401) {
                setError("Please login to purchase");
            } else if (!err.response) {
                setError("Network error. Please try again");
            } else {
                setError("Purchase failed. Please try again");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete "${sweet.name}"? This action cannot be undone.`)) {
            return;
        }

        setDeleting(true);
        setError(null);
        
        try {
            await api.delete(`/api/sweets/${sweet.id}`);
            
            // Call parent handler if provided
            if (onDelete) {
                onDelete(sweet.id);
            } else {
                // Otherwise refresh the list
                refresh();
            }
        } catch (err: any) {
            console.error("Delete error:", err);
            
            if (err.response?.status === 403) {
                setError("You don't have permission to delete sweets");
            } else if (err.response?.status === 401) {
                setError("Please login to perform this action");
            } else if (!err.response) {
                setError("Network error. Please try again");
            } else {
                setError("Failed to delete sweet. Please try again");
            }
        } finally {
            setDeleting(false);
        }
    };

    const handleQuantityChange = (change: number) => {
        const newQuantity = quantity + change;
        if (newQuantity >= 1 && newQuantity <= sweet.quantity) {
            setQuantity(newQuantity);
        }
    };

    const getStockStatus = () => {
        if (sweet.quantity === 0) return "Out of Stock";
        if (sweet.quantity <= 5) return "Low Stock";
        if (sweet.quantity <= 10) return "Limited Stock";
        return "In Stock";
    };

    const getStockColor = () => {
        if (sweet.quantity === 0) return "text-red-600 bg-red-50";
        if (sweet.quantity <= 5) return "text-orange-600 bg-orange-50";
        if (sweet.quantity <= 10) return "text-yellow-600 bg-yellow-50";
        return "text-green-600 bg-green-50";
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 transform hover:-translate-y-1">
            {/* Product Image */}
            <div className="relative h-48 bg-linear-to-br from-pink-100 to-purple-100 overflow-hidden">
                {sweet.imageUrl ? (
                    <img
                        src={sweet.imageUrl}
                        alt={sweet.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="text-4xl">🍬</div>
                    </div>
                )}

                {/* Category Badge */}
                <div className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(sweet.category)}`}>
                    {sweet.category}
                </div>

                {/* Admin Actions */}
                {isAdmin && (
                    <div className="absolute top-4 right-4 flex flex-col gap-2">
                        <button
                            onClick={() => onEdit && onEdit(sweet)}
                            className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-sm"
                            aria-label="Edit sweet"
                            title="Edit Sweet"
                        >
                            <Edit className="w-4 h-4 text-blue-600" />
                        </button>
                        
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-sm disabled:opacity-50"
                            aria-label="Delete sweet"
                            title="Delete Sweet"
                        >
                            {deleting ? (
                                <Loader2 className="w-4 h-4 text-red-600 animate-spin" />
                            ) : (
                                <Trash2 className="w-4 h-4 text-red-600" />
                            )}
                        </button>
                    </div>
                )}

                {/* Favorite Button (for non-admin users) */}
                {!isAdmin && (
                    <button
                        onClick={() => setIsFavorite(!isFavorite)}
                        className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-sm"
                        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                    >
                        <Heart
                            className={`w-5 h-5 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-400"}`}
                        />
                    </button>
                )}

                {/* Stock Badge */}
                <div className={`absolute bottom-4 right-4 px-3 py-1 rounded-full text-xs font-semibold ${getStockColor()}`}>
                    {getStockStatus()}
                </div>
            </div>

            {/* Product Info */}
            <div className="p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800 line-clamp-1">{sweet.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                            {sweet.rating && (
                                <div className="flex items-center gap-1">
                                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                    <span className="text-sm text-gray-600">{sweet.rating.toFixed(1)}</span>
                                </div>
                            )}
                            {sweet.popularity && (
                                <div className="flex items-center gap-1">
                                    <TrendingUp className="w-4 h-4 text-green-500" />
                                    <span className="text-sm text-gray-500">{sweet.popularity} sold</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Price */}
                    <div className="text-right">
                        <div className="flex items-baseline gap-1">
                            <IndianRupee className="w-4 h-4 text-gray-600" />
                            <span className="text-2xl font-bold text-gray-900">{Number(sweet.price).toFixed(2)}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">per piece</p>
                    </div>
                </div>

                {/* Description */}
                {sweet.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{sweet.description}</p>
                )}

                {/* Stock Info */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">
                            {sweet.quantity > 0 ? `${sweet.quantity} pieces left` : "Sold out"}
                        </span>
                    </div>

                    {/* Share Button (only for non-admin) */}
                    {!isAdmin && (
                        <button
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            aria-label="Share"
                        >
                            <Share2 className="w-4 h-4 text-gray-500" />
                        </button>
                    )}
                </div>

                {/* Progress Bar for Stock */}
                {sweet.quantity > 0 && (
                    <div className="mb-4">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-500 ${
                                    sweet.quantity > 10 ? "bg-green-500" : 
                                    sweet.quantity > 5 ? "bg-yellow-500" : "bg-red-500"
                                }`}
                                style={{ width: `${Math.min((sweet.quantity / 20) * 100, 100)}%` }}
                            ></div>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                            <span>Stock level</span>
                            <span>{Math.round((sweet.quantity / 20) * 100)}%</span>
                        </div>
                    </div>
                )}

                {/* Quantity Selector (only for users) */}
                {sweet.quantity > 0 && !isAdmin && (
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Quantity
                        </label>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => handleQuantityChange(-1)}
                                disabled={quantity <= 1}
                                className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <span className="text-lg font-bold">−</span>
                            </button>

                            <div className="flex-1 text-center">
                                <span className="text-xl font-bold text-gray-800">{quantity}</span>
                                <p className="text-xs text-gray-500 mt-1">
                                    Total: ₹{(Number(sweet.price) * quantity).toFixed(2)}
                                </p>
                            </div>

                            <button
                                onClick={() => handleQuantityChange(1)}
                                disabled={quantity >= sweet.quantity}
                                className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <span className="text-lg font-bold">+</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* Success/Error Messages */}
                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 animate-fadeIn">
                        <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                        <p className="text-red-700 text-sm">{error}</p>
                    </div>
                )}

                {success && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-2 animate-fadeIn">
                        <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                        <p className="text-green-700 text-sm">
                            Successfully purchased {quantity} {sweet.name}!
                        </p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2">
                    {sweet.quantity > 0 ? (
                        <>
                            {/* Purchase Button (for users) */}
                            {!isAdmin && (
                                <button
                                    onClick={purchase}
                                    disabled={loading}
                                    className="flex-1 py-3 px-4 bg-linear-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold rounded-xl shadow hover:shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingCart className="w-5 h-5" />
                                            Purchase
                                        </>
                                    )}
                                </button>
                            )}

                            {/* Edit Details Button */}
                            <button
                                onClick={() => setShowDetails(!showDetails)}
                                className="px-4 py-3 border-2 border-purple-600 text-purple-600 hover:bg-purple-50 font-semibold rounded-xl transition-colors"
                            >
                                {showDetails ? "Hide Details" : "Details"}
                            </button>
                        </>
                    ) : (
                        <div className="w-full py-3 px-4 bg-gray-100 text-gray-500 font-semibold rounded-xl text-center">
                            Out of Stock
                            {isAdmin && " - Click edit button to restock"}
                        </div>
                    )}
                </div>

                {/* Additional Details */}
                {showDetails && (
                    <div className="mt-4 pt-4 border-t border-gray-100 animate-fadeIn">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2">
                                <Tag className="w-4 h-4 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">Category</p>
                                    <p className="text-sm font-medium">{sweet.category}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Package className="w-4 h-4 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">ID</p>
                                    <p className="text-sm font-medium">SWT-{sweet.id.toString().padStart(4, '0')}</p>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-3">
                            <div>
                                <p className="text-xs text-gray-500">Price per piece</p>
                                <p className="text-sm font-medium">₹{Number(sweet.price).toFixed(2)}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Current Stock</p>
                                <p className="text-sm font-medium">{sweet.quantity} pieces</p>
                            </div>
                        </div>
                        
                        {/* Admin Info */}
                        {isAdmin && (
                            <div className="mt-3 p-2 bg-blue-50 rounded-lg">
                                <p className="text-xs text-blue-600 text-center font-medium">
                                    Admin: Click edit button above to modify this sweet
                                </p>
                            </div>
                        )}
                        
                        {!isAdmin && (
                            <p className="text-xs text-gray-500 mt-3 text-center">
                                Free shipping on orders above ₹500
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}