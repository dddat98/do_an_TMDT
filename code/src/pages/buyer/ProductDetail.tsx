import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Star,
  ShoppingCart,
  Heart,
  Share2,
  Minus,
  Plus,
  Truck,
  RefreshCw,
  Check,
  MapPin,
  Calendar,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import orderService from "../../services/orderService";
import toast from "react-hot-toast";
import type { Product } from "../../types";
import ProductCard from "../../components/product/ProductCard";
import ReviewForm from "../../components/review/ReviewForm";
import ReviewList from "../../components/review/ReviewList";
import type { Review } from "../../types";
import productService from "../../services/productService";

const relatedProducts: Product[] = [];

type TabType = "description" | "reviews" | "shipping";

const mockReviewsByProduct: Record<number, Review[]> = {
  1: [
    {
      id: "rv_1_1",
      productId: 1,
      userId: 201,
      userName: "Nguyễn Minh Anh",
      rating: 5,
      comment: "Táo rất tươi, giòn và giao hàng nhanh hơn dự kiến.",
      images: ["https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=500"],
      createdAt: new Date("2026-05-10T10:20:00"),
    },
    {
      id: "rv_1_2",
      productId: 1,
      userId: 202,
      userName: "Trần Quang Huy",
      rating: 4,
      comment: "Chất lượng tốt, đúng mô tả. Sẽ mua lại.",
      createdAt: new Date("2026-05-11T14:35:00"),
    },
  ],
  2: [
    {
      id: "rv_2_1",
      productId: 2,
      userId: 203,
      userName: "Lê Thảo Nguyên",
      rating: 5,
      comment: "Chuối rất ngon, chín vừa phải, đóng gói cẩn thận.",
      createdAt: new Date("2026-05-12T09:15:00"),
    },
  ],
  3: [
    {
      id: "rv_3_1",
      productId: 3,
      userId: 204,
      userName: "Phạm Gia Bảo",
      rating: 5,
      comment: "Dâu tươi đẹp, vị ngọt và thơm. Rất đáng tiền.",
      images: ["https://images.unsplash.com/photo-1464454709131-ffd692591ee5?w=500"],
      createdAt: new Date("2026-05-09T18:00:00"),
    },
    {
      id: "rv_3_2",
      productId: 3,
      userId: 205,
      userName: "Hoàng Yến Nhi",
      rating: 4,
      comment: "Mẫu mã đẹp, giao nhanh, sẽ giới thiệu cho bạn bè.",
      createdAt: new Date("2026-05-10T11:45:00"),
    },
  ],
};

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<TabType>("description");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [canReview, setCanReview] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    productService.getProductById(Number(id)).then((found) => {
      if (cancelled || !found) return;

      setProduct(found);
      setReviews(mockReviewsByProduct[found.id] ?? []);
      setCanReview(false);
      setActiveTab("description");
    });

    if (!user) return;

    orderService
      .getMyOrders()
      .then((orders) => {
        if (cancelled) return;

        const userId = Number(user.id);
        const purchased = orders.some(
          (order) =>
            String(order.userId) === String(userId) &&
            order.items.some((item) => item.productId === Number(id))
        );
        setCanReview(purchased);
      })
      .catch(() => {
        if (!cancelled) setCanReview(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, user]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return product?.rating ?? 0;
    return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  }, [product?.rating, reviews]);

  const reviewCount = reviews.length;

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20">
        <p className="text-xl text-slate-600">Sản phẩm không tìm thấy</p>
        <button
          onClick={() => navigate("/")}
          className="rounded-lg bg-emerald-500 px-6 py-2 font-semibold text-white transition hover:bg-emerald-600"
        >
          Quay lại trang chủ
        </button>
      </div>
    );
  }

  const images = product.images || [product.image];
  const currentImage = images[selectedImageIndex];
  const discountedPrice = product.discount
    ? Math.round(product.price * (1 - product.discount / 100))
    : product.price;

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      price: discountedPrice,
      unit: product.unit,
      image: product.image,
      quantity,
      stock: product.stock,
    });
    toast.success(`Đã thêm ${quantity} ${product.unit} vào giỏ hàng!`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate("/cart");
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-600">
        <button
          onClick={() => navigate("/")}
          className="hover:text-emerald-600"
        >
          Trang chủ
        </button>
        <span>/</span>
        <button className="hover:text-emerald-600">{product.category}</button>
        <span>/</span>
        <span className="text-slate-900">{product.name}</span>
      </div>

      {/* Main Product Section */}
      <div className="grid gap-8 md:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="relative overflow-hidden rounded-2xl bg-slate-100">
            <img
              src={currentImage}
              alt={product.name}
              className="h-96 w-full object-cover"
            />
            {product.discount ? (
              <div className="absolute right-4 top-4 rounded-full bg-red-500 px-3 py-1 text-sm font-bold text-white">
                -{product.discount}%
              </div>
            ) : null}
          </div>

          {/* Thumbnails */}
          {images.length > 1 ? (
            <div className="flex gap-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`h-20 w-20 rounded-lg border-2 overflow-hidden transition ${
                    idx === selectedImageIndex
                      ? "border-emerald-500"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-slate-200 py-3 font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
              <Heart size={20} />
              Yêu thích
            </button>
            <button className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-slate-200 py-3 font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
              <Share2 size={20} />
              Chia sẻ
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>
            <div className="mt-3 flex items-center gap-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={`${
                      i < Math.floor(averageRating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-slate-600">
                {averageRating.toFixed(1)} ({reviewCount} đánh giá)
              </span>
            </div>
          </div>

          {/* Seller Info */}
          <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-3">
            <span className="text-sm font-medium text-slate-700">Bán bởi:</span>
            <span className="font-semibold text-slate-900">
              {product.sellerName || "FruitMart"}
            </span>
            <Check size={16} className="ml-auto text-blue-600" />
          </div>

          {/* Price */}
          <div className="space-y-2 rounded-lg bg-emerald-50 p-4">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-emerald-600">
                {discountedPrice.toLocaleString("vi-VN")}₫
              </span>
              {product.discount ? (
                <span className="text-lg text-slate-500 line-through">
                  {product.price.toLocaleString("vi-VN")}₫
                </span>
              ) : null}
            </div>
            <p className="text-sm text-slate-600">Đơn vị: {product.unit}</p>
          </div>

          {/* Stock & Origin */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 p-3 text-center">
              <p className="text-sm text-slate-600">Kho hàng</p>
              <p className="text-lg font-bold text-slate-900">{product.stock}</p>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 text-center">
              <p className="text-sm text-slate-600">Nguồn gốc</p>
              <p className="text-lg font-bold text-slate-900">
                {product.origin}
              </p>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900">
              Số lượng
            </label>
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 p-2">
              <button
                onClick={decreaseQuantity}
                disabled={quantity <= 1}
                className="rounded-md p-1 text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <Minus size={18} />
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1;
                  if (val > 0 && val <= product.stock) {
                    setQuantity(val);
                  }
                }}
                className="flex-1 border-0 bg-transparent text-center font-semibold text-slate-900 outline-none"
              />
              <button
                onClick={increaseQuantity}
                disabled={quantity >= product.stock}
                className="rounded-md p-1 text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <Plus size={18} />
              </button>
            </div>
            {product.stock < 10 ? (
              <p className="text-sm text-red-600 font-semibold">
                ⚠ Chỉ còn {product.stock} sản phẩm
              </p>
            ) : null}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-emerald-500 bg-white py-4 font-semibold text-emerald-600 transition hover:bg-emerald-50"
            >
              <ShoppingCart size={20} />
              Thêm vào giỏ
            </button>
            <button
              onClick={handleBuyNow}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-500 py-4 font-semibold text-white transition hover:bg-emerald-600"
            >
              Mua ngay
            </button>
          </div>

          {/* Benefits */}
          <div className="space-y-2 rounded-lg bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm">
              <Truck size={16} className="text-emerald-600" />
              <span>Giao hàng nhanh 2-3 giờ trong thành phố</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <RefreshCw size={16} className="text-emerald-600" />
              <span>Hoàn tiền 100% nếu không hài lòng</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Check size={16} className="text-emerald-600" />
              <span>Sản phẩm tươi, được kiểm tra kỹ càng</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <div className="space-y-4">
        <div className="flex gap-8 border-b border-slate-200">
          {(["description", "reviews", "shipping"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 px-1 py-3 font-semibold transition ${
                activeTab === tab
                  ? "border-emerald-500 text-emerald-600"
                  : "border-transparent text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab === "description"
                ? "Mô tả sản phẩm"
                : tab === "reviews"
                  ? "Đánh giá"
                  : "Vận chuyển & Bảo hành"}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="rounded-lg bg-slate-50 p-6">
          {activeTab === "description" ? (
            <div className="space-y-4 text-slate-700">
              <h3 className="font-semibold text-slate-900">Mô tả chi tiết</h3>
              <p>{product.description}</p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <h4 className="font-semibold text-slate-900">
                    Thông tin sản phẩm
                  </h4>
                  <ul className="mt-2 space-y-2 text-sm">
                    <li className="flex gap-2">
                      <MapPin size={16} className="text-emerald-600" />
                      <span>
                        Nguồn gốc: <strong>{product.origin}</strong>
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <Calendar size={16} className="text-emerald-600" />
                      <span>
                        Ngày thu hoạch: <strong>{product.harvestDate}</strong>
                      </span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">
                    Cách bảo quản
                  </h4>
                  <ul className="mt-2 space-y-2 text-sm">
                    <li>• Bảo quản trong tủ lạnh ở nhiệt độ 2-5°C</li>
                    <li>• Tránh để gần nguồn sáng trực tiếp</li>
                    <li>• Sử dụng trong 5-7 ngày để đảm bảo chất lượng</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : activeTab === "reviews" ? (
            <div className="space-y-6">
              <div className="grid gap-4 md:grid-cols-[0.75fr_1.25fr]">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-medium uppercase tracking-[0.22em] text-emerald-700">
                    Rating trung bình
                  </p>
                  <div className="mt-3 text-5xl font-black text-slate-900">
                    {averageRating ? averageRating.toFixed(1) : "0.0"}
                  </div>
                  <div className="mt-2 flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        size={18}
                        className={
                          index < Math.round(averageRating)
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm text-slate-500">
                    Dựa trên {reviewCount} đánh giá thực tế từ khách hàng.
                  </p>
                </div>

                <ReviewList reviews={reviews} pageSize={4} />
              </div>

              {canReview ? (
                <ReviewForm
                  productId={product.id}
                  userId={user?.id}
                  userName={user?.fullName || "Khách hàng"}
                  onSubmit={(review) => setReviews((current) => [review, ...current])}
                />
              ) : (
                <div className="rounded-[2rem] border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                  Bạn cần mua sản phẩm này trước khi có thể gửi đánh giá.
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900">Vận chuyển</h3>
              <ul className="space-y-2 text-slate-700">
                <li>
                  <strong>Giao hàng nhanh:</strong> 2-3 giờ trong thành phố
                </li>
                <li>
                  <strong>Giao hàng tiêu chuẩn:</strong> 1-2 ngày tại các tỉnh
                  lân cận
                </li>
                <li>
                  <strong>Phí vận chuyển:</strong> 30.000₫ / đơn (miễn phí từ
                  300.000₫)
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Sản phẩm liên quan</h2>
        <div className="grid gap-4 md:grid-cols-4 sm:grid-cols-3 grid-cols-2">
          {relatedProducts
            .filter((p) => p.id !== product.id)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </div>
    </div>
  );
}
