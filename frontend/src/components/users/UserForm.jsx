"use client";

import { useState, useEffect } from "react";
import {
  FaSave,
  FaSync,
  FaTimes,
  FaUser,
  FaEnvelope,
  FaLock,
  FaUserShield,
  FaInfoCircle,
  FaTags,
} from "react-icons/fa";
import { useFormik } from "formik";

const UserForm = ({ user, onSuccess, onCancel }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3006";

  // جلب الأصناف المتاحة من السيرفر
  useEffect(() => {
    const fetchCategories = async () => {
      if (!user && !availableCategories.length) {
        setLoadingCategories(true);
        try {
          const response = await fetch(
            `${API_URL}/api/users/utils/categories`,
            {
              credentials: "include",
            }
          );
          if (response.ok) {
            const data = await response.json();
            setAvailableCategories(data.data || []);
          }
        } catch (error) {
          console.error("Error fetching categories:", error);
        } finally {
          setLoadingCategories(false);
        }
      }
    };

    fetchCategories();
  }, [user, availableCategories.length]);

  const formik = useFormik({
    initialValues: {
      name: user?.name || "",
      email: user?.email || "",
      password: "",
      isAdmin: user?.isAdmin || false,
      allowedCategories: user?.allowedCategories || [],
    },
    onSubmit: async (values) => {
      setIsSubmitting(true);

      console.log("📤 بيانات المستخدم المرسلة:", {
        name: values.name,
        email: values.email,
        isAdmin: values.isAdmin,
        allowedCategories: values.allowedCategories,
        hasCategories: values.allowedCategories.length > 0,
      });
      try {
        let url, method;

        if (user) {
          // تحديث المستخدم
          url = `${API_URL}/api/users/${user._id}`;
          method = "PUT";
          if (!values.password) {
            delete values.password;
          }
        } else {
          // إضافة مستخدم جديد
          url = `${API_URL}/api/auth/register`;
          method = "POST";
        }

        const response = await fetch(url, {
          method,
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "فشل في حفظ المستخدم");
        }

        onSuccess();
      } catch (error) {
        alert(error.message);
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const inputClass = (touched, error) =>
    `w-full p-3 pl-10 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 ${
      touched && error
        ? "border-red-500 bg-red-50"
        : "border-gray-300 hover:border-indigo-300"
    }`;

  const sectionClass =
    "space-y-4 p-5 bg-white rounded-xl shadow-sm border border-gray-100";

  // دالة لإدارة اختيار/إلغاء اختيار الأصناف
  const handleCategoryToggle = (category) => {
    const currentCategories = formik.values.allowedCategories;
    const newCategories = currentCategories.includes(category)
      ? currentCategories.filter((cat) => cat !== category)
      : [...currentCategories, category];

    formik.setFieldValue("allowedCategories", newCategories);
  };

  // تحديد/إلغاء تحديد كل الأصناف
  const toggleAllCategories = () => {
    if (formik.values.allowedCategories.length === availableCategories.length) {
      formik.setFieldValue("allowedCategories", []);
    } else {
      formik.setFieldValue("allowedCategories", [...availableCategories]);
    }
  };

  return (
    <form
      onSubmit={formik.handleSubmit}
      className="space-y-6 p-4 md:p-6 bg-gradient-to-br from-gray-50 to-gray-100"
    >
      <div className={sectionClass}>
        <h3 className="text-lg font-semibold text-indigo-700 flex items-center pb-2 border-b border-indigo-100">
          <FaUser className="ml-2 text-indigo-500" /> معلومات المستخدم
        </h3>

        {/* الاسم */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            الاسم الكامل *
          </label>
          <div className="relative">
            <input
              type="text"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass(formik.touched.name, formik.errors.name)}
              placeholder="أدخل الاسم الكامل"
              required
            />
            <FaUser className="absolute right-3 top-3.5 text-gray-400" />
          </div>
          {formik.touched.name && formik.errors.name && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <FaInfoCircle className="ml-1" /> {formik.errors.name}
            </p>
          )}
        </div>

        {/* البريد الإلكتروني */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            البريد الإلكتروني *
          </label>
          <div className="relative">
            <input
              type="email"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass(formik.touched.email, formik.errors.email)}
              placeholder="أدخل البريد الإلكتروني"
              required
            />
            <FaEnvelope className="absolute right-3 top-3.5 text-gray-400" />
          </div>
          {formik.touched.email && formik.errors.email && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <FaInfoCircle className="ml-1" /> {formik.errors.email}
            </p>
          )}
        </div>

        {/* كلمة المرور */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {user ? "كلمة المرور الجديدة (اختياري)" : "كلمة المرور *"}
          </label>
          <div className="relative">
            <input
              type="password"
              name="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={inputClass(
                formik.touched.password,
                formik.errors.password
              )}
              placeholder={
                user
                  ? "اتركها فارغة للحفاظ على كلمة المرور الحالية"
                  : "أدخل كلمة المرور"
              }
            />
            <FaLock className="absolute right-3 top-3.5 text-gray-400" />
          </div>
          {formik.touched.password && formik.errors.password && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <FaInfoCircle className="ml-1" /> {formik.errors.password}
            </p>
          )}
        </div>

        {/* صلاحية المدير */}
        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
          <input
            type="checkbox"
            id="isAdmin"
            name="isAdmin"
            checked={formik.values.isAdmin}
            onChange={formik.handleChange}
            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
          />
          <label
            htmlFor="isAdmin"
            className="flex items-center gap-2 text-sm font-medium text-gray-700"
          >
            <FaUserShield className="text-indigo-500" />
            صلاحية مدير النظام
          </label>
        </div>
      </div>

      {/* 🔥 القسم الجديد: الأصناف المسموحة */}
      {!formik.values.isAdmin && (
        <div className={sectionClass}>
          <h3 className="text-lg font-semibold text-indigo-700 flex items-center pb-2 border-b border-indigo-100">
            <FaTags className="ml-2 text-indigo-500" /> الأصناف المسموحة
          </h3>

          {loadingCategories ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
              <p className="text-gray-600 mt-2">جاري تحميل الأصناف...</p>
            </div>
          ) : availableCategories.length > 0 ? (
            <div className="space-y-3">
              {/* زر تحديد/إلغاء الكل */}
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">
                  الأصناف المتاحة:
                </span>
                <button
                  type="button"
                  onClick={toggleAllCategories}
                  className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  {formik.values.allowedCategories.length ===
                  availableCategories.length
                    ? "إلغاء تحديد الكل"
                    : "تحديد الكل"}
                </button>
              </div>

              {/* قائمة الأصناف */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-2 border border-gray-200 rounded-lg">
                {availableCategories.map((category) => (
                  <div key={category} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`category-${category}`}
                      checked={formik.values.allowedCategories.includes(
                        category
                      )}
                      onChange={() => handleCategoryToggle(category)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label
                      htmlFor={`category-${category}`}
                      className="text-sm text-gray-700 cursor-pointer hover:text-indigo-600 transition-colors"
                    >
                      {category}
                    </label>
                  </div>
                ))}
              </div>

              {/* ملاحظة */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-700">
                  <strong>ملاحظة:</strong> إذا لم يتم اختيار أي أصناف، سيتمكن
                  المستخدم من الوصول إلى جميع الأصناف.
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              <FaTags className="mx-auto text-2xl text-gray-300 mb-2" />
              <p>لا توجد أصناف متاحة في النظام</p>
            </div>
          )}
        </div>
      )}

      {/* أزرار الحفظ والإلغاء */}
      <div className="flex flex-col sm:flex-row justify-end gap-3 md:gap-4 pt-4 md:pt-6 border-t border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-4 md:px-6 py-2 md:py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-100 flex items-center justify-center transition-colors text-sm md:text-base"
        >
          <FaTimes className="ml-2" /> إلغاء
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 md:px-6 py-2 md:py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 flex items-center justify-center transition-colors disabled:opacity-50 text-sm md:text-base"
        >
          {isSubmitting ? (
            <>
              <FaSync className="ml-2 animate-spin" /> جاري الحفظ...
            </>
          ) : (
            <>
              <FaSave className="ml-2" /> حفظ
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default UserForm;
