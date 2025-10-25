import Layout from "@/components/Layout";
import Products from "@/components/products/Products";
import ProtectedRoute from "../../components/ProtectedRoute";

export default function ProductsPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <Products />
      </Layout>
    </ProtectedRoute>
  );
}
