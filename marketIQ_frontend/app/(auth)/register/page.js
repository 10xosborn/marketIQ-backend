import { RegisterForm } from '@/components/auth/RegisterForm';
import Link from 'next/link';

export const metadata = {
  title: 'Register | MarketIQ',
};

export default function RegisterPage() {
  return (
    <div className="flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-center text-3xl font-extrabold text-gray-900 mb-2">
          Create Demo Account
        </h2>
        <p className="text-center text-gray-500 mb-8">
          Join MarketIQ and take control of your business data.
        </p>
        
        <RegisterForm />

        <div className="mt-6 text-center text-sm">
          <p className="text-gray-600">
            Already registered?{' '}
            <Link href="/login" className="font-medium text-primary-600 hover:text-primary-500">
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
