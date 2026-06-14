import { useState } from "react";
import { Save } from "lucide-react";

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    siteName: "FruitMart",
    email: "admin@fruitmart.com",
    phone: "0900000000",
    address: "Hà Nội, Việt Nam",
    maintenanceMode: false,
  });

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Cài Đặt Hệ Thống</h1>
        <p className="text-slate-600 mt-1">Quản lý cấu hình tổng quát của hệ thống</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 space-y-6">
        {/* Basic Settings */}
        <div className="space-y-4">
          <h3 className="font-semibold text-slate-900">Thông Tin Cơ Bản</h3>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tên Trang Web</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Liên Hệ</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Số Điện Thoại</label>
            <input
              type="tel"
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Địa Chỉ</label>
            <textarea
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
            />
          </div>
        </div>

        {/* System Settings */}
        <div className="border-t border-slate-200 pt-6 space-y-4">
          <h3 className="font-semibold text-slate-900">Cài Đặt Hệ Thống</h3>

          <label className="flex items-center gap-3 p-3 border border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50">
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            <span className="font-medium text-slate-700">Bật Chế Độ Bảo Trì</span>
          </label>
        </div>

        {/* Save Button */}
        <div className="flex gap-3 pt-6 border-t border-slate-200">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition"
          >
            <Save size={20} /> Lưu Cài Đặt
          </button>

          {saved && (
            <div className="flex items-center gap-2 text-emerald-600">
              ✓ Cài đặt đã được lưu thành công
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
