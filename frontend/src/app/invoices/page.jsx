import Invoices from "@/components/invoices/Invoices";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function InvoicesPage() {
  return (
    <ProtectedRoute>
      <Layout>
        <Invoices />
      </Layout>
    </ProtectedRoute>
  );
}
