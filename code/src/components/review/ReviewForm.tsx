import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Camera, Star, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import orderService from "../../services/orderService";
import type { Review } from "../../types";

type ReviewFormProps = {
  productId: number;
  userId?: string | number;
  userName?: string;
  onSubmit?: (review: Review) => void | Promise<void>;
  className?: string;
};

type PreviewImage = {
  id: string;
  file: File;
  url: string;
};

function hasPurchasedProduct(
  orders: Awaited<ReturnType<typeof orderService.getMyOrders>>,
  productId: number,
  userId?: string | number
) {
  return orders.some((order) => {
    const sameUser = userId == null ? true : String(order.userId) === String(userId);
    if (!sameUser) return false;
    return order.items.some((item) => item.productId === productId);
  });
}

export default function ReviewForm({ productId, userId, userName = "Khách hàng", onSubmit, className = "" }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [images, setImages] = useState<PreviewImage[]>([]);
  const [canReview, setCanReview] = useState(false);
  const [checkingOrder, setCheckingOrder] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const imageUrlsRef = useRef<string[]>([]);

  const previewCount = useMemo(() => images.length, [images]);

  useEffect(() => {
    let cancelled = false;

    setCheckingOrder(true);
    orderService
      .getMyOrders()
      .then((orders) => {
        if (cancelled) return;
        setCanReview(hasPurchasedProduct(orders, productId, userId));
      })
      .catch(() => {
        if (cancelled) return;
        setCanReview(false);
      })
      .finally(() => {
        if (cancelled) return;
        setCheckingOrder(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId, userId]);

  useEffect(() => {
    return () => {
      imageUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      imageUrlsRef.current = [];
    };
  }, []);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;

    const remainingSlots = 3 - images.length;
    if (remainingSlots <= 0) {
      toast.error("Chỉ được tải tối đa 3 ảnh");
      return;
    }

    const nextFiles = Array.from(fileList).slice(0, remainingSlots);
    const nextImages = nextFiles.map((file) => ({
      id: `${Date.now()}-${file.name}`,
      file,
      url: URL.createObjectURL(file),
    }));

    imageUrlsRef.current.push(...nextImages.map((image) => image.url));

    setImages((current) => [...current, ...nextImages]);
  };

  const removeImage = (id: string) => {
    setImages((current) => {
      const removed = current.find((image) => image.id === id);
      if (removed) {
        URL.revokeObjectURL(removed.url);
        imageUrlsRef.current = imageUrlsRef.current.filter((url) => url !== removed.url);
      }
      return current.filter((image) => image.id !== id);
    });
  };

  const resetForm = () => {
    setRating(5);
    setComment("");
    setImages([]);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (checkingOrder) {
      toast("Đang kiểm tra đơn hàng...");
      return;
    }

    if (!userId) {
      toast.error("Vui lòng đăng nhập để đánh giá");
      return;
    }

    if (!canReview) {
      toast.error("Chỉ người đã mua sản phẩm này mới có thể đánh giá");
      return;
    }

    if (rating < 1 || rating > 5) {
      toast.error("Vui lòng chọn số sao từ 1 đến 5");
      return;
    }

    if (!comment.trim()) {
      toast.error("Vui lòng nhập nhận xét của bạn");
      return;
    }

    setSubmitting(true);

    try {
      const review: Review = {
        id: `rv_${Date.now()}`,
        productId,
        userId: Number(userId),
        userName,
        rating,
        comment: comment.trim(),
        images: images.map((image) => image.url),
        createdAt: new Date(),
      };

      await onSubmit?.(review);
      toast.success("Gửi đánh giá thành công");
      resetForm();
    } catch {
      toast.error("Không thể gửi đánh giá");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm ${className}`}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Viết đánh giá</h3>
          <p className="mt-1 text-sm text-slate-500">
            Chỉ người đã mua sản phẩm mới có thể gửi đánh giá.
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${
            canReview ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          <Camera size={16} />
          {checkingOrder ? "Đang kiểm tra..." : canReview ? "Đủ điều kiện đánh giá" : "Chưa mua sản phẩm này"}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Chấm sao</label>
          <div className="flex flex-wrap items-center gap-2">
            {Array.from({ length: 5 }).map((_, index) => {
              const starValue = index + 1;
              return (
                <button
                  key={starValue}
                  type="button"
                  onClick={() => setRating(starValue)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition hover:border-amber-300 hover:bg-amber-50"
                  aria-label={`Đánh giá ${starValue} sao`}
                >
                  <Star
                    size={20}
                    className={starValue <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                  />
                </button>
              );
            })}
            <span className="ml-2 text-sm font-semibold text-slate-700">{rating}/5 sao</span>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">Nhận xét</label>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={5}
            placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-100"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label className="block text-sm font-medium text-slate-700">Ảnh review</label>
            <span className="text-xs text-slate-500">{previewCount}/3 ảnh</span>
          </div>

          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50">
              <Upload size={16} className="text-emerald-600" />
              Tải ảnh lên
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => handleFiles(event.target.files)}
                className="hidden"
              />
            </label>

            <p className="mt-3 text-xs text-slate-500">
              Tối đa 3 ảnh. JPG/PNG/WebP đều được hỗ trợ.
            </p>

            {images.length > 0 ? (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {images.map((image) => (
                  <div key={image.id} className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
                    <img src={image.url} alt="review preview" className="h-28 w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(image.id)}
                      className="absolute right-2 top-2 inline-flex rounded-full bg-black/60 p-1 text-white opacity-100 transition group-hover:bg-black/75"
                      aria-label="Xóa ảnh"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <button
          type="submit"
          disabled={!canReview || checkingOrder || submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Star size={18} className="fill-white text-white" />
          {submitting ? "Đang gửi..." : "Gửi review"}
        </button>

        {!userId ? (
          <p className="text-sm text-rose-600">Bạn cần đăng nhập để đánh giá sản phẩm.</p>
        ) : null}

        {userId && !checkingOrder && !canReview ? (
          <p className="text-sm text-rose-600">
            Tài khoản này chưa có đơn hàng chứa sản phẩm này nên chưa thể đánh giá.
          </p>
        ) : null}
      </form>
    </div>
  );
}