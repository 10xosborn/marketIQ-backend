# MarketIQ Frontend

**The intelligent business management component for MarketIQ, designed for informal traders and merchants.**

This frontend connects to the Node.js/Express MarketIQ API seamlessly, delivering an app-like experience focusing on sales tracking, inventory management, and AI-driven insights—all with an emphasis on a mobile-friendly, beautiful user interface utilizing Tailwind CSS and React context mapping directly to the backend models.

## Technologies Used
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS, PostCSS, Autoprefixer
- **State Management**: React Context (`AuthContext`, `ThemeContext`) & Custom Hooks (`useFetch`, `useForm`, `usePagination`)
- **Icons**: `react-icons`
- **Notifications**: `react-hot-toast`

## Getting Started

### Prerequisites
- Node.js (Latest LTS recommended)
- MarketIQ Backend running locally via `http://localhost:5000`

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   ```bash
   cp .env.example .env.local
   ```
   *Make sure `NEXT_PUBLIC_API_URL` points to your active backend (e.g., `http://localhost:5000/api/v1`).*
4. Run the development server:
   ```bash
   npm run dev
   ```

## Architecture Summary
The frontend closely mimics the modular REST structure of the backend.

- `lib/api.js`: The core fetch wrapper automatically parsing JSON and formatting Error instances directly matching the backend's CustomError structure.
- `lib/*Service.js`: Resource-specific fetch files mapping to backend modules (e.g., `users`, `products`, `sales`, `inventory`, `analytics`, `ai`).
- `components/ui/`: Contains a robust design system with custom, beautiful Tailwind tokens to produce "wow"-factor responsive interfaces (e.g., `Card`, `Badge`, `Skeleton`, `Pagination`).
- `context/AuthContext.js`: Wraps our "Dummy Authentication Flow," mirroring the backend implementation of Demo Identity passing for hackathon usability.

## Workflows implemented:
- **Authentication**: Onboard workflow that logs the user into the dummy credentials state.
- **Dashboard**: Retrieves analytics and top-products endpoints to visualize business health.
- **Inventory & Products**: CRUD for items featuring reorder levels mirroring the backend `Product` Schema.
- **Sales Logging**: Create transactions via `recordsSale` mapped closely to backend `Sale` tracking.

## Deployment
This app can be deployed easily with Vercel or any other standard Node hosting environment by running:
```bash
npm run build
npm start
```
