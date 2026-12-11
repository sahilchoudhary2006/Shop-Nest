import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import MainLayout from '../layouts/MainLayout';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <MainLayout>
        <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C43C35]/10 text-[#C43C35]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-editorial mt-4 text-3xl font-semibold text-[#141413]">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-[#5C5A55]">
            Your account does not have administrator permissions to view this area.
          </p>
          <div className="mt-7 flex gap-3">
            <Link
              to="/"
              className="rounded-full bg-[#141413] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#2A2926]"
            >
              Return Home
            </Link>
            <Link
              to="/shop"
              className="rounded-full border border-[#E7E4DD] bg-white px-6 py-2.5 text-xs font-semibold text-[#141413] hover:bg-[#F2EFE9]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  return children;
}
