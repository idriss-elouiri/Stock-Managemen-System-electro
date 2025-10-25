"use client";

import { useState, useEffect } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProductForm from "./ProductForm";
import ProductsTable from "./ProductsTable";
import { useSelector } from "react-redux";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [userCategories, setUserCategories] = useState([]);

  const { currentUser } = useSelector((state) => state.user);
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  // في Products.js - إصلاح دالة fetchProducts
  const fetchProducts = async () => {
    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/api/products/all`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("📊 Products API Response Status:", response.status);

      if (!response.ok) {
        // 🔥 لا تعيد التوجيه مباشرة، افحص السبب أولاً
        if (response.status === 401) {
          const errorData = await response.json().catch(() => ({}));
          console.log("🔐 401 Error Details:", errorData);

          // فقط أظهر رسالة خطأ، لا تعيد التوجيه
          toast.error("انتهت جلسة الدخول، يرجى تسجيل الدخول مرة أخرى");
          return;
        }

        // للأخطاء الأخرى، ارمي خطأ عادي
        const errorText = await response.text();
        throw new Error(errorText || "فشل في جلب البيانات");
      }

      const data = await response.json();
      console.log("✅ Products data received:", data.data?.length, "products");
      setProducts(data.data || []);
    } catch (err) {
      console.error("❌ Error fetching products:", err);

      // 🔥 لا تعيد التوجيه للأخطاء العادية
      if (
        err.message.includes("انتهت جلسة الدخول") ||
        err.message.includes("غير مصرح")
      ) {
        toast.error(err.message);
      } else {
        toast.error("حدث خطأ في جلب المنتجات");
      }
    } finally {
      setLoading(false);
    }
  };

  // جلب الأصناف المسموحة للمستخدم الحالي
  useEffect(() => {
    if (currentUser) {
      setUserCategories(currentUser.allowedCategories || []);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) return;

    try {
      const response = await fetch(`${API_URL}/api/products/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 403) {
          toast.error("ليس لديك صلاحية لحذف هذا المنتج");
          return;
        }
        throw new Error("Échec de la suppression du produit");
      }

      toast.success("Produit supprimé avec succès");
      fetchProducts();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSubmitSuccess = () => {
    setFormOpen(false);
    setSelectedProduct(null);
    fetchProducts();
    toast.success(
      selectedProduct ? "Produit mis à jour" : "Nouveau produit ajouté"
    );
  };

  // تصفية المنتجات حسب صلاحيات المستخدم
  const filteredProducts = products
    .filter((product) => {
      // إذا كان المستخدم مديراً، يرى كل المنتجات
      if (currentUser?.isAdmin) return true;

      // إذا لم يكن لدى المستخدم أصناف محددة، يرى كل المنتجات
      if (!userCategories || userCategories.length === 0) return true;

      // إذا كان المنتج بدون صنف، يظهر للمستخدم
      if (!product.category) return true;

      // يرى فقط المنتجات في الأصناف المسموحة له
      return userCategories.includes(product.category);
    })
    .filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.category &&
          product.category.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesLowStock = filterLowStock
        ? product.quantity <= product.minStockLevel
        : true;

      return matchesSearch && matchesLowStock;
    });

  // التحقق من صلاحية إضافة منتج
  const canAddProduct =
    currentUser?.isAdmin || (userCategories && userCategories.length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
            Gestion des Produits
          </h1>
          <p className="text-gray-600 mt-2">
            Gérez votre inventaire de produits facilement et professionnellement
          </p>

          {/* 🔥 عرض معلومات الصلاحيات */}
          {currentUser && (
            <div className="mt-4 p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-medium">المستخدم:</span>
                  <span className="text-indigo-600">{currentUser.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">الصلاحية:</span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      currentUser.isAdmin
                        ? "bg-purple-100 text-purple-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {currentUser.isAdmin ? "مدير النظام" : "مستخدم"}
                  </span>
                </div>
                {!currentUser.isAdmin &&
                  userCategories &&
                  userCategories.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">الأصناف المسموحة:</span>
                      <div className="flex flex-wrap gap-1">
                        {userCategories.slice(0, 3).map((category, index) => (
                          <span
                            key={index}
                            className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full text-xs"
                          >
                            {category}
                          </span>
                        ))}
                        {userCategories.length > 3 && (
                          <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                            +{userCategories.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          )}
        </div>

        <ProductsTable
          data={filteredProducts}
          loading={loading}
          onEdit={(product) => {
            // التحقق من الصلاحية قبل التعديل
            if (
              !currentUser?.isAdmin &&
              userCategories &&
              userCategories.length > 0
            ) {
              if (
                product.category &&
                !userCategories.includes(product.category)
              ) {
                toast.error("ليس لديك صلاحية لتعديل هذا المنتج");
                return;
              }
            }
            setSelectedProduct(product);
            setFormOpen(true);
          }}
          onDelete={handleDelete}
          onRefresh={fetchProducts}
          onAdd={() => {
            if (!canAddProduct) {
              toast.error("ليس لديك صلاحية لإضافة منتجات جديدة");
              return;
            }
            setSelectedProduct(null);
            setFormOpen(true);
          }}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          filterLowStock={filterLowStock}
          onFilterLowStockChange={setFilterLowStock}
          canAddProduct={canAddProduct}
        />

        {formOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white z-10 p-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-bold text-indigo-800">
                  {selectedProduct
                    ? "Modifier le Produit"
                    : "Ajouter un Nouveau Produit"}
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
              <ProductForm
                product={selectedProduct}
                onSuccess={handleSubmitSuccess}
                onCancel={() => setFormOpen(false)}
                userCategories={userCategories}
                isAdmin={currentUser?.isAdmin}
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

export default Products;
