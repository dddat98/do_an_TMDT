import { useEffect, useState } from "react";
import { BadgePercent, Leaf, ShieldCheck, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import ProductCard from "../components/product/ProductCard";
import type { Product } from "../types";
import productService from "../services/productService";

type Category = {
  id: number;
  name: string;
  description: string;
  image: string;
};

const categories: Category[] = [
  {
    id: 1,
    name: "Trai cay noi dia",
    description: "Thu hoach moi ngay tu vuon Viet Nam",
    image:
      "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 2,
    name: "Trai cay nhap khau",
    description: "Tuyen chon chat luong cao, bao quan lanh",
    image:
      "https://images.unsplash.com/photo-1577234286642-fc512a5f8f11?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 3,
    name: "Nuoc ep va combo",
    description: "Set trainghiem va dinh duong cho gia dinh",
    image:
      "https://images.unsplash.com/photo-1600271886742-f049cd5bba3f?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: 4,
    name: "Qua bieu premium",
    description: "Hop qua sang trong cho doi tac va nguoi than",
    image:
      "https://images.unsplash.com/photo-1571687949920-3b4ca1f51672?auto=format&fit=crop&w=900&q=80",
  },
];

function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);

  useEffect(() => {
    productService.getProducts().then((products) => {
      setFeaturedProducts(products.slice(0, 4));
    });
  }, []);

  return (
    <div className="space-y-12 pb-8 sm:space-y-14 lg:space-y-16">
      <section className="relative overflow-hidden rounded-3xl">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/70 via-emerald-700/50 to-lime-600/40" />
        <div className="relative mx-auto flex min-h-[380px] max-w-3xl flex-col items-start justify-center px-6 py-10 sm:min-h-[430px] sm:px-10 lg:px-14">
          <p className="mb-3 inline-flex rounded-full border border-white/35 bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
            Trai cay tuoi moi ngay
          </p>
          <h1 className="max-w-2xl text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
            Fresh fruit market cho phong cach song lanh manh va hien dai.
          </h1>
          <p className="mt-4 max-w-xl text-sm text-emerald-50 sm:text-base">
            Lua chon trai cay chat luong cao, giao nhanh trong ngay, uu dai linh hoat cho moi don hang.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/"
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
            >
              Mua ngay
            </Link>
            <Link
              to="/categories"
              className="rounded-xl border border-white/60 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Xem uu dai
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-500">
              Danh muc
            </p>
            <h2 className="mt-2 text-2xl font-black text-slate-800 sm:text-3xl">
              Danh muc noi bat
            </h2>
          </div>
          <Link to="/categories" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700">
            Xem tat ca
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/categories?cat=${encodeURIComponent(category.name)}`}
              className="group relative overflow-hidden rounded-2xl border border-emerald-100 bg-white"
            >
              <div className="h-44 overflow-hidden">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              </div>
              <div className="space-y-1 p-4">
                <h3 className="text-lg font-bold text-slate-800">{category.name}</h3>
                <p className="text-sm text-slate-600">{category.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-500">
              San pham
            </p>
            <h2 className="mt-2 text-2xl font-black text-slate-800 sm:text-3xl">
              San pham noi bat
            </h2>
          </div>
          <Link to="/categories" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700">
            Xem them
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-500 to-lime-500 p-6 text-white sm:p-8 lg:p-10">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
        <div className="absolute -bottom-16 left-8 h-56 w-56 rounded-full bg-lime-200/25 blur-2xl" />

        <div className="relative grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider">
              <BadgePercent size={14} /> Uu dai hom nay
            </p>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl lg:text-4xl">
              Giam den 30% cho combo trai cay theo mua.
            </h2>
            <p className="mt-3 max-w-xl text-sm text-emerald-50 sm:text-base">
              Ap dung cho don tu 299.000d. Mien phi giao nhanh noi thanh va tang voucher lan mua tiep.
            </p>
          </div>

          <div className="rounded-2xl border border-white/30 bg-white/15 p-5 backdrop-blur">
            <p className="text-sm text-white/90">Ma giam gia</p>
            <p className="mt-1 text-3xl font-black tracking-wide">FRUIT30</p>
            <button
              type="button"
              className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-white px-4 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
            >
              Su dung ngay
            </button>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-500">
            Gia tri cot loi
          </p>
          <h2 className="mt-2 text-2xl font-black text-slate-800 sm:text-3xl">
            Ly do chon chung toi
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="inline-flex rounded-xl bg-emerald-100 p-2 text-emerald-600">
              <Leaf size={22} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-800">Nguon goc ro rang</h3>
            <p className="mt-2 text-sm text-slate-600">
              Truy xuat de dang, quy trinh bao quan tieu chuan, luon uu tien nong san chat luong cao.
            </p>
          </article>

          <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="inline-flex rounded-xl bg-emerald-100 p-2 text-emerald-600">
              <Truck size={22} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-800">Giao nhanh trong ngay</h3>
            <p className="mt-2 text-sm text-slate-600">
              Mang luoi giao hang linh hoat giup don hang den tay ban nhanh, dung hen va an toan.
            </p>
          </article>

          <article className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:col-span-2 lg:col-span-1">
            <div className="inline-flex rounded-xl bg-emerald-100 p-2 text-emerald-600">
              <ShieldCheck size={22} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-800">Cam ket hoan tien</h3>
            <p className="mt-2 text-sm text-slate-600">
              Chinh sach doi tra nhanh gon, ho tro tan tam neu san pham khong dat chat luong mong doi.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}

export default Home;
