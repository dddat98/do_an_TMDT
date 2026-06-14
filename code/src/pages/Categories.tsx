import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter } from "lucide-react";
import ProductCard from "../components/product/ProductCard";
import type { Product } from "../types";
import productService from "../services/productService";

function Categories() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("cat") || "";

  useEffect(() => {
    productService.getProducts().then(setProducts);
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (!selectedCategory) return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const handleCategoryChange = (category: string) => {
    if (category) {
      setSearchParams({ cat: category });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-800">Danh mục sản phẩm</h1>
        <p className="mt-1 text-slate-500">Khám phá các sản phẩm theo danh mục</p>
      </div>

      <div className="rounded-2xl border border-emerald-100 bg-white p-6">
        <div className="flex items-center gap-3 mb-4">
          <Filter size={20} className="text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-800">Bộ lọc</h2>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <button
            onClick={() => handleCategoryChange("")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              !selectedCategory
                ? "bg-emerald-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
            }`}
          >
            Tất cả
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                selectedCategory === category
                  ? "bg-emerald-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">
            {selectedCategory ? `${selectedCategory}` : "Tất cả sản phẩm"}
          </h2>
          <p className="text-sm text-slate-500">{filteredProducts.length} sản phẩm</p>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-12 text-center">
            <h3 className="text-lg font-bold text-slate-800">Không tìm thấy sản phẩm</h3>
            <p className="mt-2 text-slate-600">Danh mục này hiện chưa có sản phẩm</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Categories;
