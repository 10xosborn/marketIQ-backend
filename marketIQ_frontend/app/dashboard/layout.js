import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export const metadata = {
  title: 'Dashboard | MarketIQ',
};

export default function DashboardLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="flex flex-col flex-1 h-full w-full">
        {/* We can place a local sidebar here if needed, but for now we'll just wrap the content */}
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </ProtectedRoute>
  );
}
