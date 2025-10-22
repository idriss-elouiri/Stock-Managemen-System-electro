import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-gradient-to-br from-slate-100 via-blue-100 to-indigo-200 p-6">
      {/* العنوان الرئيسي */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-extrabold text-blue-900 drop-shadow-lg">
          Gestion de Stock
        </h1>
      </div>

      {/* أزرار التسجيل */}
      <ul className="flex flex-col md:flex-row gap-6 mb-12">
        <li>
          <Link
            href="/adminAuth"
            className="block w-64 text-center py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-lg font-semibold rounded-xl shadow-lg hover:scale-105 hover:shadow-2xl transition transform"
          >
            تسجيل المسؤول
          </Link>
        </li>
        <li>
          <Link
            href="/employeesAuth"
            className="block w-64 text-center py-4 px-6 bg-gradient-to-r from-green-500 to-green-700 text-white text-lg font-semibold rounded-xl shadow-lg hover:scale-105 hover:shadow-2xl transition transform"
          >
            تسجيل الموظف
          </Link>
        </li>
      </ul>
    </div>
  );
}
