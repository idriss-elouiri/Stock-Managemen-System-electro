import Layout from "@/components/Layout";
import UsersManagement from "@/components/users/UsersManagement";
import ProtectedRoute from "../../components/ProtectedRoute";

export default function UsersPage() {
  return (
    <ProtectedRoute adminOnly={true}>
      <Layout>
        <UsersManagement />
      </Layout>
    </ProtectedRoute>
  );
}
