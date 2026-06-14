import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Edit2, Trash2, Package } from "lucide-react";
import toast from "react-hot-toast";
import type { Product } from "../../types";
import productService from "../../services/productService";

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const data = await productService.getMyProducts();
      setProducts(data);
    } catch (error) {
      toast.error("Không thể tải sản phẩm");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Bạn chắc chắn muốn xóa sản phẩm này?")) {
      toast.success("Sản phẩm đã được xóa");
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Sản Phẩm Của Tôi</h1>
          <p className="mt-1 text-slate-600">
            {products.length} sản phẩm đang bán
          </p>
        </div>
        <Link
          to="/seller/add-product"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700"
        >
          <Plus size={20} /> Đăng Sản Phẩm Mới
        </Link>
      </div>

      {isLoading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-500">
          ⏳ Đang tải...
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-12 text-center">
          <Package className="mx-auto mb-4 text-emerald-600" size={48} />
          <h2 className="text-xl font-bold text-slate-900">Chưa có sản phẩm nào</h2>
          <p className="mt-2 text-slate-600">
            Bắt đầu bán hàng bằng cách đăng sản phẩm đầu tiên của bạn!
          </p>
          <Link
            to="/seller/add-product"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
          >
            <Plus size={18} /> Đăng Bài Ngay
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex gap-4 rounded-lg border border-slate-200 bg-white p-4 transition hover:shadow-md"
            >
              {/* Image */}
              <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {product.name}
                    </h3>
                    <p className="text-sm text-slate-600">
                      📦 {product.category} • {product.unit}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-emerald-600">
                      {product.price.toLocaleString("vi-VN")}₫
                    </p>
                    <p className="text-xs text-slate-500">
                      {(product.discount ?? 0) > 0 && (
                        <span className="text-red-600">
                          Giảm {product.discount}%
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-4 text-sm">
                  <span
                    className={`rounded px-2 py-1 font-medium ${
                      product.stock > 0
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {product.stock > 0 ? `${product.stock} trong kho` : "Hết hàng"}
                  </span>
                  {product.rating && (
                    <span className="text-slate-600">
                      ⭐ {product.rating} ({product.reviewCount} reviews)
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2">
                <Link
                  to={`/seller/edit-product/${product.id}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-blue-300 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                >
                  <Edit2 size={16} /> Sửa
                </Link>
                <button
                  onClick={() => handleDelete(product.id)}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                >
                  <Trash2 size={16} /> Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
