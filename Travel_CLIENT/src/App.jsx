import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Flights from './pages/Flights';
import Hotels from './pages/Hotels';
import Trains from './pages/Trains';
import Buses from './pages/Buses';
import Cabs from './pages/Cabs';
import Packages from './pages/Packages';
import AIPlanner from './pages/AIPlanner';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Ticket from './pages/Ticket';
import Destinations from './pages/Destinations';
import DestinationDetail from './pages/DestinationDetail';
import Wishlist from './pages/Wishlist';
import CostSplitter from './pages/CostSplitter';
import Blog from './pages/Blog';
import PackingList from './pages/PackingList';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-center" toastOptions={{
          style: {
            background: 'rgba(30, 41, 59, 0.9)',
            color: '#fff',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.1)'
          }
        }}/>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/flights" element={<Flights />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/trains" element={<Trains />} />
          <Route path="/buses" element={<Buses />} />
          <Route path="/cabs" element={<Cabs />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destinations/:id" element={<DestinationDetail />} />
          <Route path="/blog" element={<Blog />} />

          {/* User Protected Routes */}
          <Route path="/ai-planner" element={<ProtectedRoute><AIPlanner /></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/ticket/:id" element={<ProtectedRoute><Ticket /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
          <Route path="/cost-splitter" element={<ProtectedRoute><CostSplitter /></ProtectedRoute>} />
          <Route path="/packing-list" element={<ProtectedRoute><PackingList /></ProtectedRoute>} />

          {/* Admin Protected Routes */}
          <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
