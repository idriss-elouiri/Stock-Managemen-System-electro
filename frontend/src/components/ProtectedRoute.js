// components/ProtectedRoute.js
"use client";

import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser } = useSelector((state) => state.user);
  const router = useRouter();

  useEffect(() => {
    if (!currentUser) {
      router.push("/employeesAuth");
      return;
      }

      if (adminOnly && !currentUser.isAdmin) {
        router.push("/products");
        return;
      }
  }, [currentUser, router, adminOnly]);

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">جاري التحقق من الصلاحيات...</p>
        </div>
      </div>
    );
  }

  if (adminOnly && !currentUser.isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">غير مصرح</h1>
          <p className="text-gray-600 mt-2">
            ليس لديك صلاحية للوصول إلى هذه الصفحة
          </p>
        </div>
      </div>
    );
  }

  return children;
}
