"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import UserForm from "./UserForm";
import UsersTable from "./UsersTable";

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  const { currentUser } = useSelector((state) => state.user);
  const router = useRouter();
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // تحقق من صلاحية المدير قبل أي شيء
  useEffect(() => {
    if (!currentUser) {
      toast.error("يجب تسجيل الدخول أولاً");
      router.push("/login");
      return;
    }

    if (!currentUser.isAdmin) {
      toast.error("ليس لديك صلاحية للوصول إلى هذه الصفحة");
      router.push("/");
      return;
    }

    // إذا كان مديراً، جلب البيانات
    fetchUsers();
  }, [currentUser, router]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      if (!currentUser || !currentUser.isAdmin) {
        return;
      }

      console.log("Fetching users from:", `${API_URL}/api/users`);
      console.log("Current user:", currentUser);
      
      const response = await fetch(`${API_URL}/api/users`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("Response status:", response.status);
      console.log("Response headers:", response.headers);
      
      if (response.status === 401) {
        // إذا انتهت صلاحية الـ token
        toast.error("انتهت جلسة الدخول، يرجى تسجيل الدخول مرة أخرى");
        // يمكنك إضافة إعادة توجيه تلقائي هنا إذا أردت
        return;
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { message: `خطأ في الخادم: ${response.status}` };
        }
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Users data received:", data);

      if (Array.isArray(data)) {
        setUsers(data);
      } else {
        console.error("Expected array but got:", data);
        setUsers([]);
        toast.error("خطأ في تنسيق البيانات المستلمة");
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      toast.error(err.message || "فشل في جلب بيانات المستخدمين");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!currentUser || !currentUser.isAdmin) {
      toast.error("ليس لديك صلاحية لهذا الإجراء");
      return;
    }

    if (!confirm("هل أنت متأكد من حذف هذا المستخدم؟")) return;

    try {
      const response = await fetch(`${API_URL}/api/users/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "فشل في حذف المستخدم");
      }

      toast.success("تم حذف المستخدم بنجاح");
      fetchUsers();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSubmitSuccess = () => {
    setFormOpen(false);
    setSelectedUser(null);
    fetchUsers();
    toast.success(
      selectedUser ? "تم تحديث المستخدم" : "تم إضافة المستخدم الجديد"
    );
  };

  const filteredUsers = users.filter((user) => {
    return (
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  // إذا لم يكن المستخدم مديراً، لا تعرض الصفحة أصلاً
  if (!currentUser || !currentUser.isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">غير مصرح</h1>
          <p className="text-gray-600 mt-2">ليس لديك صلاحية للوصول إلى هذه الصفحة</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            إدارة المستخدمين
          </h1>
          <p className="text-gray-600 mt-2">
            إدارة مستخدمي النظام وإضافة موظفين جدد
          </p>
          <div className="mt-2 text-sm text-green-600">
            مسجل الدخول كـ: <strong>{currentUser.name}</strong> (مدير النظام)
          </div>
        </div>

        <UsersTable
          data={filteredUsers}
          loading={loading}
          onEdit={(user) => {
            setSelectedUser(user);
            setFormOpen(true);
          }}
          onDelete={handleDelete}
          onRefresh={fetchUsers}
          onAdd={() => {
            setSelectedUser(null);
            setFormOpen(true);
          }}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        {formOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white z-10 p-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-bold text-indigo-800">
                  {selectedUser ? "تعديل المستخدم" : "إضافة مستخدم جديد"}
                </h2>
                <button
                  onClick={() => setFormOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-gray-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
              <UserForm
                user={selectedUser}
                onSuccess={handleSubmitSuccess}
                onCancel={() => setFormOpen(false)}
              />
            </div>
          </div>
        )}

        <ToastContainer
          position="top-center"
          autoClose={3000}
          toastClassName="!bg-white !text-gray-800 !shadow-lg !rounded-xl !border !border-gray-200"
          progressClassName="!bg-gradient-to-r !from-blue-500 !to-indigo-600"
        />
      </div>
    </div>
  );
};

export default UsersManagement;