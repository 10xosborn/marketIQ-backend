import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="text-center max-w-3xl">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
          <span className="block">Grow Your Business with</span>
          <span className="block text-primary-600 mt-2">MarketIQ Intelligence</span>
        </h1>
        <p className="mt-6 text-xl text-gray-500 max-w-2xl mx-auto">
          Built for the informal trader. Track daily sales, optimize prices with AI, and stop guessing about your stock levels.
        </p>
        
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="w-full sm:w-auto flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 md:py-4 md:text-lg transition-colors shadow-sm cursor-pointer"
          >
            Start Free Demo
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-lg text-primary-700 bg-primary-100 hover:bg-primary-200 md:py-4 md:text-lg transition-colors cursor-pointer"
          >
            Log In
          </Link>
        </div>
      </div>

      {/* Feature Section */}
      <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        {/* Feature 1 */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="h-12 w-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6 text-xl font-bold">1</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Track Sales Instantly</h3>
          <p className="text-gray-500">Record your daily transactions in seconds and instantly see your true profit margins without opening a ledger.</p>
        </div>
        
        {/* Feature 2 */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="h-12 w-12 rounded-xl bg-green-100 text-green-600 flex items-center justify-center mb-6 text-xl font-bold">2</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Inventory Alerts</h3>
          <p className="text-gray-500">Stop running out of your best-selling items. Get intelligent alerts right before you hit zero stock.</p>
        </div>

        {/* Feature 3 */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="h-12 w-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-6 text-xl font-bold">3</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">AI powered Insights</h3>
          <p className="text-gray-500">Take advantage of Claude AI to read your daily business reports and suggest pricing and demand predictions.</p>
        </div>
      </div>
    </div>
  );
}
