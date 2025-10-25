// components/EmployeeLogin.js
"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  signInStart,
  signInSuccess,
  signInFailure,
} from "../../redux/user/userSlice";
import { useRouter } from "next/navigation";
import {
  FaUser,
  FaLock,
  FaArrowRight,
  FaExclamationTriangle,
} from "react-icons/fa";

const EmployeeLogin = () => {
  const [formData, setFormData] = useState({
    name: "",
    password: "",
  });
  const [localError, setLocalError] = useState("");
  const [localSuccess, setLocalSuccess] = useState("");

  const { loading, error: reduxError } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
    // مسح الرسائل عند البدء بالكتابة
    setLocalError("");
    setLocalSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.password) {
      setLocalError("الرجاء إدخال اسم المستخدم وكلمة المرور");
      return;
    }

    try {
      setLocalError("");
      setLocalSuccess("");
      dispatch(signInStart());

      const res = await fetch(`${API_URL}/api/auth/login-employee`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        dispatch(signInFailure(data.message || "فشل تسجيل الدخول"));
        setLocalError(data.message || "فشل تسجيل الدخول");
        return;
      }

      // تحقق من أن المستخدم ليس مديراً
      if (data.isAdmin) {
        dispatch(signInFailure("لا يمكن تسجيل الدخول كموظف لحساب مدير"));
        setLocalError("لا يمكن تسجيل الدخول كموظف لحساب مدير");
        return;
      }

      dispatch(signInSuccess(data));
      setLocalSuccess(`مرحباً ${data.name}! جاري التوجيه...`);

      setTimeout(() => {
        router.push("/products"); // الصفحة الرئيسية للموظف
      }, 1000);
    } catch (error) {
      dispatch(signInFailure(error.message || "حدث خطأ أثناء تسجيل الدخول"));
      setLocalError(error.message || "حدث خطأ أثناء تسجيل الدخول");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-green-600 to-blue-600 p-8 text-white text-center">
          <h1 className="text-2xl font-bold mb-2">تسجيل دخول الموظفين</h1>
          <p className="opacity-90">الرجاء إدخال بيانات الدخول الخاصة بك</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* رسالة النجاح */}
          {localSuccess && (
            <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-md text-center">
              {localSuccess}
            </div>
          )}

          {/* رسالة الخطأ */}
          {(localError || reduxError) && (
            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-center flex items-center justify-center gap-2">
              <FaExclamationTriangle />
              {localError || reduxError}
            </div>
          )}

          <div className="space-y-4">
            {/* اسم المستخدم */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                اسم المستخدم
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="أدخل اسم المستخدم"
                  required
                />
                <FaUser className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>

            {/* كلمة المرور */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  type="password"
                  id="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full p-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  placeholder="أدخل كلمة المرور"
                  required
                />
                <FaLock className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white py-4 px-6 rounded-xl font-medium hover:from-green-700 hover:to-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                جاري تسجيل الدخول...
              </>
            ) : (
              <>
                <span>تسجيل الدخول</span>
                <FaArrowRight />
              </>
            )}
          </button>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              ليس لديك حساب؟{" "}
              <span className="text-blue-600 font-medium">
                تواصل مع مدير النظام
              </span>
            </p>
            <div className="mt-2">
              <button
                type="button"
                onClick={() => router.push("/adminAuth")}
                className="text-sm text-gray-500 hover:text-gray-700 underline"
              >
                تسجيل الدخول كمدير
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeLogin;
