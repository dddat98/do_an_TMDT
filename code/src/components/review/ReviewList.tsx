import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { Review } from "../../types";

type ReviewListProps = {
  reviews: Review[];
  pageSize?: number;
  className?: string;
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(value);
}

function avatarColor(seed: string) {
  const colors = ["bg-emerald-500", "bg-sky-500", "bg-amber-500", "bg-rose-500", "bg-violet-500", "bg-cyan-500"];
  const index = seed
    .split("")
    .reduce((sum, char) => sum + char.charCodeAt(0), 0) % colors.length;
  return colors[index];
}

function renderStars(rating: number) {
  return Array.from({ length: 5 }).map((_, index) => (
    <Star
      key={index}
      size={14}
      className={index < rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
    />
  ));
}

export default function ReviewList({ reviews, pageSize = 5, className = "" }: ReviewListProps) {
  const [page, setPage] = useState(1);

  const totalReviews = reviews.length;
  const averageRating = useMemo(() => {
    if (totalReviews === 0) return 0;
    return reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
  }, [reviews, totalReviews]);

  const totalPages = Math.max(1, Math.ceil(totalReviews / pageSize));

  const pageReviews = useMemo(() => {
    const start = (page - 1) * pageSize;
    return reviews.slice(start, start + pageSize);
  }, [page, pageSize, reviews]);

  const goToPage = (nextPage: number) => {
    setPage(Math.min(Math.max(1, nextPage), totalPages));
  };

  return (
    <section className={`rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm ${className}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Đánh giá của khách hàng</h3>
          <p className="mt-1 text-sm text-slate-500">Tổng hợp nhận xét, hình ảnh thực tế và mức độ hài lòng.</p>
        </div>

        <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-center">
          <div className="text-3xl font-black text-emerald-700">
            {averageRating ? averageRating.toFixed(1) : "0.0"}
          </div>
          <div className="mt-1 flex items-center justify-center gap-1">
            {renderStars(Math.round(averageRating))}
          </div>
          <div className="mt-1 text-xs font-medium text-emerald-700">
            {totalReviews} review{totalReviews !== 1 ? "s" : ""}
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {pageReviews.length > 0 ? (
          pageReviews.map((review) => (
            <article key={review.id} className="rounded-2xl border border-slate-200 p-4 transition hover:bg-slate-50/70">
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${avatarColor(review.userName)}`}
                >
                  {review.userName
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-900">{review.userName}</h4>
                      <p className="text-xs text-slate-500">{formatDate(review.createdAt)}</p>
                    </div>

                    <div className="flex items-center gap-1">{renderStars(review.rating)}</div>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-700">{review.comment}</p>

                  {review.images && review.images.length > 0 ? (
                    <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                      {review.images.map((image, index) => (
                        <a
                          key={`${review.id}-image-${index}`}
                          href={image}
                          target="_blank"
                          rel="noreferrer"
                          className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                        >
                          <img src={image} alt={`review ${index + 1}`} className="h-20 w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
            Chưa có đánh giá nào.
          </div>
        )}
      </div>

      {totalPages > 1 ? (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Trang {page} / {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page === 1}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft size={16} />
              Trước
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, index) => {
                const nextPage = index + 1;
                const active = nextPage === page;
                return (
                  <button
                    key={nextPage}
                    type="button"
                    onClick={() => goToPage(nextPage)}
                    className={`h-9 min-w-9 rounded-xl px-3 text-sm font-semibold transition ${
                      active
                        ? "bg-emerald-600 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {nextPage}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page === totalPages}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Sau
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}