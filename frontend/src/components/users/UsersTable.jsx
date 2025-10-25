"use client";

import { useMemo, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaSync,
  FaSearch,
  FaChevronLeft,
  FaChevronRight,
  FaUserShield,
  FaUser,
  FaTags,
} from "react-icons/fa";
import { motion } from "framer-motion";

const UsersTable = ({
  data,
  onEdit,
  onDelete,
  onRefresh,
  onAdd,
  loading,
  searchTerm,
  onSearchChange,
}) => {
  const handleDeleteClick = (id, name) => {
    if (window.confirm(`هل أنت متأكد من حذف المستخدم "${name}"؟`)) {
      onDelete(id);
    }
  };

  const columns = useMemo(
    () => [
      {
        id: "name",
        header: "الاسم",
        accessorKey: "name",
      },
      {
        id: "email",
        header: "البريد الإلكتروني",
        accessorKey: "email",
      },
      {
        id: "isAdmin",
        header: "الصلاحية",
        accessorKey: "isAdmin",
        cell: ({ getValue }) => (
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-medium ${
              getValue()
                ? "bg-purple-100 text-purple-800"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            {getValue() ? (
              <span className="flex items-center gap-1">
                <FaUserShield /> مدير
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <FaUser /> مستخدم
              </span>
            )}
          </span>
        ),
      },
      {
        id: "allowedCategories",
        header: "الأصناف المسموحة",
        accessorKey: "allowedCategories",
        cell: ({ row }) => {
          const isAdmin = row.original.isAdmin;
          const categories = row.original.allowedCategories || [];
          
          if (isAdmin) {
            return (
              <span className="text-green-600 text-sm">جميع الأصناف</span>
            );
          }
          
          if (categories.length === 0) {
            return (
              <span className="text-blue-600 text-sm">جميع الأصناف</span>
            );
          }
          
          return (
            <div className="flex flex-wrap gap-1 max-w-xs">
              {categories.slice(0, 3).map((category, index) => (
                <span
                  key={index}
                  className="bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full text-xs"
                >
                  {category}
                </span>
              ))}
              {categories.length > 3 && (
                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                  +{categories.length - 3}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "createdAt",
        header: "تاريخ الإنشاء",
        accessorKey: "createdAt",
        cell: ({ getValue }) => {
          const date = new Date(getValue());
          return date.toLocaleDateString("ar-EG");
        },
      },
      {
        id: "actions",
        header: "الإجراءات",
        cell: ({ row }) => (
          <div className="flex space-x-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onEdit(row.original)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
              title="تعديل"
            >
              <FaEdit />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleDeleteClick(row.original._id, row.original.name)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
              title="حذف"
            >
              <FaTrash />
            </motion.button>
          </div>
        ),
      },
    ],
    [onEdit]
  );

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 8,
      },
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200"
    >
      <div className="p-6 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <FaUser /> قائمة المستخدمين
          </h2>
          <div className="flex flex-wrap gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onAdd}
              className="bg-white text-indigo-700 px-4 py-2.5 rounded-xl flex items-center font-medium shadow-md hover:shadow-lg transition-shadow"
            >
              <FaPlus className="ml-2" /> إضافة مستخدم
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onRefresh}
              className="bg-indigo-800 hover:bg-indigo-900 text-white px-4 py-2.5 rounded-xl flex items-center font-medium shadow-md hover:shadow-lg transition-shadow"
            >
              <FaSync className="ml-2" /> تحديث
            </motion.button>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="mb-6">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              placeholder="ابحث عن مستخدم..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-4 pr-10 py-3 border border-gray-300 rounded-xl w-full focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-inner">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider bg-gray-100"
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-6 py-12 text-center"
                  >
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
                    </div>
                    <p className="mt-4 text-gray-600">جاري تحميل المستخدمين...</p>
                  </td>
                </tr>
              ) : table.getRowModel().rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-6 py-12 text-center text-gray-500"
                  >
                    لا يوجد مستخدمين
                  </td>
                </tr>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <motion.tr
                    key={row.id}
                    className="hover:bg-gray-50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="px-6 py-4 whitespace-nowrap text-sm"
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between mt-6 gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">عرض</span>
            <select
              value={table.getState().pagination.pageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
              className="px-3 py-1.5 border border-gray-300 rounded-lg bg-white text-sm"
            >
              {[5, 8, 10, 20].map((pageSize) => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </select>
            <span className="text-sm text-gray-700">مستخدمين في الصفحة</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <FaChevronLeft className="text-gray-600" />
              </motion.button>

              <span className="text-sm text-gray-700 min-w-[100px] text-center">
                الصفحة {table.getState().pagination.pageIndex + 1} من{" "}
                {table.getPageCount()}
              </span>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <FaChevronRight className="text-gray-600" />
              </motion.button>
            </div>

            <div className="bg-indigo-50 rounded-lg px-3 py-1.5">
              <span className="text-indigo-700 font-medium text-sm">
                {data.length} مستخدم
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default UsersTable;