import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Log in | MarketIQ',
};

export default function LoginPage() {
  return (
    <div className="flex flex-col justify-center items-center py-16 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-center text-3xl font-extrabold text-gray-900 mb-8">
          Welcome back
        </h2>
        <LoginForm />
      </div>
    </div>
  );
}
