import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UploadCloud, X, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import productService from "../../services/productService";

type ImagePreview = {
  id: string;
  url: string;
  file?: File;
};

const CATEGORIES = [
  "Táo",
  "Chuối",
  "Dâu tây",
  "Xoài",
  "Lê",
  "Nho",
  "Cam",
  "Chanh",
  "Dừa",
  "Ổi",
];

const UNITS = [
  { value: "kg", label: "Kilogram (kg)" },
  { value: "hop", label: "Hộp (box)" },
  { value: "qua", label: "Quả (piece)" },
  { value: "chum", label: "Chùm (bunch)" },
  { value: "to", label: "Tô (dozen)" },
];

export default function EditProduct() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const productId = id ? Number(id) : null;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Táo");
  const [price, setPrice] = useState(0);
  const [unit, setUnit] = useState("kg");
  const [stock, setStock] = useState(0);
  const [description, setDescription] = useState("");
  const [origin, setOrigin] = useState("Việt Nam");
  const [harvestDate, setHarvestDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [discount, setDiscount] = useState(0);
  const [images, setImages] = useState<ImagePreview[]>([]);

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const loadProduct = async () => {
    if (!productId) {
      toast.error("ID sản phẩm không hợp lệ");
      navigate("/seller/products");
      return;
    }

    setIsLoading(true);
    try {
      const product = await productService.getProductById(productId);
      if (!product) {
        toast.error("Không tìm thấy sản phẩm");
        navigate("/seller/products");
        return;
      }

      setName(product.name);
      setCategory(product.category);
      setPrice(product.price);
      setUnit(product.unit);
      setStock(product.stock);
      setDescription(product.description);
      setOrigin(product.origin || "Việt Nam");
      setHarvestDate(product.harvestDate || new Date().toISOString().split("T")[0]);
      setDiscount(product.discount || 0);

      // Load existing images
      const existingImages = (product.images || []).map((url, idx) => ({
        id: `existing-${idx}`,
        url,
      }));
      setImages(existingImages);
    } catch (error) {
      toast.error("Không thể tải thông tin sản phẩm");
      navigate("/seller/products");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files).slice(0, 8 - images.length);
    const newPreviews = arr.map((f) => ({
      id: `${Date.now()}-${f.name}`,
      file: f,
      url: URL.createObjectURL(f),
    }));
    setImages((s) => [...s, ...newPreviews]);
  };

  const removeImage = (id: string) => {
    setImages((s) => {
      const removed = s.find((x) => x.id === id);
      if (removed?.file && removed.url) URL.revokeObjectURL(removed.url);
      return s.filter((x) => x.id !== id);
    });
  };

  const validate = () => {
    if (!name.trim()) {
      toast.error("Tên sản phẩm là bắt buộc");
      return false;
    }
    if (!category.trim()) {
      toast.error("Danh mục là bắt buộc");
      return false;
    }
    if (!(price > 0)) {
      toast.error("Giá phải lớn hơn 0");
      return false;
    }
    if (!(stock >= 0)) {
      toast.error("Stock phải là số >= 0");
      return false;
    }
    if (discount < 0 || discount > 100) {
      toast.error("Discount phải từ 0-100%");
      return false;
    }
    if (images.length === 0) {
      toast.error("Vui lòng có ít nhất 1 ảnh");
      return false;
    }
    return true;
  };

  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!validate() || !productId) return;

    setIsSaving(true);
    try {
      await productService.updateProduct(productId, {
        category,
        name,
        price,
        unit,
        stock,
        description,
        origin,
        harvestDate,
        discount,
        image: images[0]?.url || "",
        images: images.map((img) => img.url),
      });

      toast.success("✅ Sản phẩm đã được cập nhật thành công!");
      setTimeout(() => {
        navigate("/seller/products");
      }, 800);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể lưu sản phẩm"
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-500">
        ⏳ Đang tải thông tin sản phẩm...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 py-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">✏️ Chỉnh Sửa Sản Phẩm</h1>
        <p className="mt-2 text-slate-600">
          Cập nhật thông tin sản phẩm để đồng bộ với hệ thống bán hàng.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Hình Ảnh Section */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <UploadCloud className="text-emerald-600" size={20} />
            <h2 className="text-lg font-bold text-slate-900">Hình Ảnh Sản Phẩm</h2>
          </div>
          <p className="mb-4 text-sm text-slate-600">
            Tải lên tối đa 8 ảnh. Ảnh đầu tiên sẽ là ảnh đại diện.
          </p>

          <div className="rounded-xl border-2 border-dashed border-slate-300 p-6">
            <div className="mb-4 flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                <UploadCloud size={18} />
                <span>Chọn Ảnh</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFiles(e.target.files)}
                  className="hidden"
                  disabled={isSaving}
                />
              </label>
              <span className="text-sm text-slate-500">
                hoặc kéo thả (JPG, PNG ≤ 5MB)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.length === 0 ? (
                <div className="col-span-2 rounded-lg border border-slate-200 bg-slate-50 py-8 text-center text-slate-400 sm:col-span-4">
                  Chưa có ảnh nào được tải
                </div>
              ) : (
                images.map((img) => (
                  <div key={img.id} className="group relative overflow-hidden rounded-lg border-2 border-emerald-200">
                    <img
                      src={img.url}
                      alt="preview"
                      className="h-32 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100"
                    >
                      <X className="text-white" size={24} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Thông Tin Cơ Bản */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Thông Tin Cơ Bản</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Tên Sản Phẩm *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Nho xanh không hạt"
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                disabled={isSaving}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Danh Mục *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                disabled={isSaving}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Giá (₫) *
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                placeholder="0"
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                disabled={isSaving}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Đơn Vị *
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                disabled={isSaving}
              >
                {UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Số Lượng Kho (Stock) *
              </label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(Math.max(0, Number(e.target.value)))}
                placeholder="0"
                min="0"
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                disabled={isSaving}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Discount (%)
              </label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                placeholder="0"
                min="0"
                max="100"
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                disabled={isSaving}
              />
            </div>
          </div>
        </div>

        {/* Mô Tả Chi Tiết */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Mô Tả Chi Tiết</h2>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả chi tiết về sản phẩm: xuất xứ, chất lượng, tính năng, cách bảo quản, v.v..."
            rows={5}
            className="w-full rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            disabled={isSaving}
          />
        </div>

        {/* Thông Tin Bổ Sung */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-900">Thông Tin Bổ Sung</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Nguồn Gốc
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="VD: Việt Nam, Đà Lạt"
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                disabled={isSaving}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Ngày Thu Hoạch
              </label>
              <input
                type="date"
                value={harvestDate}
                onChange={(e) => setHarvestDate(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-2 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                disabled={isSaving}
              />
            </div>
          </div>
        </div>

        {/* Alert */}
        <div className="flex gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
          <AlertCircle className="mt-0.5 flex-shrink-0 text-blue-600" size={20} />
          <div className="text-sm text-blue-800">
            <p className="font-semibold">💡 Mẹo:</p>
            <p className="mt-1">
              Cập nhật thông tin đầy đủ sẽ giúp khách hàng hiểu rõ sản phẩm
              hơn, tăng khả năng mua hàng.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="flex-1 rounded-lg bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:bg-slate-400"
          >
            {isSaving ? "⏳ Đang lưu..." : "✅ Cập Nhật Sản Phẩm"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/seller/products")}
            disabled={isSaving}
            className="rounded-lg border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:bg-slate-100"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  );
}
