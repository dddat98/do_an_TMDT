import { ShoppingCart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useCart } from "../../context/CartContext";
import type { Product } from "../../types";

type ProductCardProps = {
  product: Product;
};

function formatVnd(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(value);
}

function clampRating(rating: number): number {
  if (Number.isNaN(rating)) {
    return 0;
  }

  return Math.min(5, Math.max(0, rating));
}

function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { id, name, price, unit, image, rating, reviewCount, discount, stock } = product;
  const safeRating = clampRating(rating);
  const isOutOfStock = stock <= 0;
  const hasDiscount = typeof discount === "number" && discount > 0;
  const finalPrice = hasDiscount ? Math.max(0, Math.round(price * (1 - discount / 100))) : price;

  const handleAddToCart = () => {
    addItem({
      id: Math.random(), // Generate unique ID for cart item
      productId: typeof id === "string" ? parseInt(id, 10) : id,
      name,
      price: finalPrice,
      unit,
      image,
      quantity: 1,
      stock,
    });
    toast.success(`Đã thêm "${name}" vào giỏ hàng!`);
  };

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden bg-emerald-50">
        <img
          src={image}
          alt={name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
          loading="lazy"
        />

        {hasDiscount ? (
          <span className="absolute left-3 top-3 rounded-full bg-rose-500 px-3 py-1 text-xs font-semibold text-white shadow-sm">
            -{discount}%
          </span>
        ) : null}

        {isOutOfStock ? (
          <span className="absolute right-3 top-3 rounded-full bg-slate-700 px-3 py-1 text-xs font-semibold text-white shadow-sm">
            Het hang
          </span>
        ) : null}
      </div>

      <div className="space-y-3 p-4">
        <h3 className="line-clamp-2 min-h-12 text-base font-bold text-slate-800">{name}</h3>

        <div className="flex items-end gap-2">
          <p className="text-xl font-extrabold text-emerald-600">{formatVnd(finalPrice)}d</p>
          <p className="pb-0.5 text-sm text-slate-500">/{unit}</p>
          {hasDiscount ? (
            <p className="pb-0.5 text-sm text-slate-400 line-through">{formatVnd(price)}d</p>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 text-sm">
          <div className="flex items-center gap-0.5 text-amber-500">
            {Array.from({ length: 5 }).map((_, index) => {
              const fill = index + 1 <= Math.round(safeRating);

              return (
                <Star
                  key={`${id}-star-${index}`}
                  size={15}
                  className={fill ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                />
              );
            })}
          </div>
          <span className="font-medium text-slate-700">{safeRating.toFixed(1)}</span>
          <span className="text-slate-400">({reviewCount})</span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <p className="text-xs text-slate-500">
            {isOutOfStock ? "Tam het hang" : `Con ${stock} san pham`}
          </p>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <ShoppingCart size={16} /> Them vao gio
          </button>
        </div>

        <Link
          to={`/product/${id}`}
          className="inline-flex text-sm font-semibold text-emerald-600 transition hover:text-emerald-700"
        >
          Xem chi tiet
        </Link>
      </div>
    </article>
  );
}

export type { ProductCardProps };
export default ProductCard;
