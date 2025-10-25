"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
  signInStart,
  signInSuccess,
  signInFailure,
} from "../../redux/user/userSlice.js";

export default function AdminAuth() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [localError, setLocalError] = useState("");
  const [localSuccess, setLocalSuccess] = useState("");

  const { loading, error: errorMessage } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
    // مسح الرسائل عند البدء بالكتابة
    setLocalError("");
    setLocalSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    setLocalSuccess("");
    dispatch(signInStart());

    try {
      const res = await fetch(`${apiUrl}/api/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        dispatch(signInFailure(data.message));
        setLocalError(
          data.message || "فشل في تسجيل الدخول. يرجى المحاولة مرة أخرى."
        );
        return;
      }

      if (res.ok) {
        dispatch(signInSuccess(data));

        // تحقق من أن المستخدم مدير قبل التوجيه
        if (data.isAdmin) {
          setLocalSuccess(`مرحباً ${data.name}! جاري التوجيه...`);
          setTimeout(() => {
            router.push("/users");
          }, 1000);
        } else {
          // إذا لم يكن مديراً، امنعه من الوصول
          dispatch(signInFailure("ليس لديك صلاحية الدخول كمدير"));
          setLocalError("ليس لديك صلاحية الدخول كمدير");
        }
      }
    } catch (error) {
      dispatch(signInFailure(error.message));
      setLocalError(error.message || "حدث خطأ غير متوقع");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-md rounded-md">
        <h2 className="text-2xl font-bold text-center">تسجيل الدخول للإدارة</h2>

        {/* رسالة النجاح */}
        {localSuccess && (
          <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-md text-center">
            {localSuccess}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              البريد الإلكتروني
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full p-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="أدخل بريدك الإلكتروني"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              كلمة المرور
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full p-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="أدخل كلمة المرور"
              required
            />
          </div>

          <p className="text-sm text-center text-gray-500 my-2">
            ليس لديك حساب؟{" "}
            <Link
              href="/adminRegister"
              className="text-indigo-600 hover:underline"
            >
              سجل هنا
            </Link>
          </p>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              className="w-full px-4 py-2 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={loading}
            >
              {loading ? "جاري التسجيل..." : "تسجيل الدخول"}
            </button>

            {/* رسائل الخطأ */}
            {(errorMessage || localError) && (
              <p
                className="mt-2 text-sm text-red-600 text-center"
                id="error-message"
              >
                {errorMessage || localError}
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
