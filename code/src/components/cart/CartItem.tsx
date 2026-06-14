import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem as CartItemType } from "../../types";

type CartItemProps = {
  item: CartItemType;
  onUpdate: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
};

function formatVnd(value: number): string {
  return new Intl.NumberFormat("vi-VN").format(value);
}

function CartItem({ item, onUpdate, onRemove }: CartItemProps) {
  const isOutOfStock = item.stock <= 0;
  const canIncrement = item.quantity < item.stock;
  const itemTotal = item.price * item.quantity;

  const handleIncrement = () => {
    if (canIncrement) onUpdate(item.id, item.quantity + 1);
  };

  const handleDecrement = () => {
    if (item.quantity > 1) onUpdate(item.id, item.quantity - 1);
  };

  return (
    <article className="flex gap-4 rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
      <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover"
        />
        {isOutOfStock ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="text-xs font-bold text-white">Het hang</span>
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between">
        <div>
          <h3 className="font-semibold text-slate-800">{item.name}</h3>
          <p className="text-sm text-slate-500">
            {formatVnd(item.price)}d / {item.unit}
          </p>
          {isOutOfStock ? (
            <p className="mt-1 text-xs font-medium text-rose-600">San pham tam het hang</p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={item.quantity <= 1}
              className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-600 disabled:opacity-50"
            >
              <Minus size={16} />
            </button>
            <span className="w-6 text-center text-sm font-semibold text-slate-800">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={handleIncrement}
              disabled={!canIncrement}
              className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-600 disabled:opacity-50"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="text-right">
            <p className="text-base font-bold text-emerald-600">{formatVnd(itemTotal)}d</p>
            <p className="text-xs text-slate-500">Tong tien</p>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-rose-600 transition hover:bg-rose-50"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default CartItem;
