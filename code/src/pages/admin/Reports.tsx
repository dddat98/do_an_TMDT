export default function AdminReports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Báo Cáo & Thống Kê</h1>
        <p className="text-slate-600 mt-1">Xem chi tiết doanh thu và hoạt động hệ thống</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="font-semibold text-slate-900 mb-2">Doanh Thu Hôm Nay</h3>
          <p className="text-2xl font-bold text-emerald-600">0đ</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="font-semibold text-slate-900 mb-2">Doanh Thu Tuần Này</h3>
          <p className="text-2xl font-bold text-emerald-600">0đ</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
          <h3 className="font-semibold text-slate-900 mb-2">Doanh Thu Tháng Này</h3>
          <p className="text-2xl font-bold text-emerald-600">0đ</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-4">Biểu Đồ Doanh Thu</h3>
        <p className="text-slate-600">Chức năng biểu đồ sẽ được cập nhật trong tương lai</p>
      </div>
    </div>
  );
}
