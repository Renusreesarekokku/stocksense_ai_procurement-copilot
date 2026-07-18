import { Routes, Route } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import Dashboard from './pages/Dashboard';
import InventoryPage from './pages/Inventory';
import Products from './pages/Products';
import Suppliers from './pages/Suppliers';
import Sales from './pages/Sales';
import PurchaseOrders from './pages/PurchaseOrders';
import AIRecommendations from './pages/AIRecommendations';
import AIDecisionEngine from './pages/AIDecisionEngine';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/inventory" element={<InventoryPage />} />
        <Route path="/products" element={<Products />} />
        <Route path="/suppliers" element={<Suppliers />} />
        <Route path="/sales" element={<Sales />} />
        <Route path="/purchase-orders" element={<PurchaseOrders />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/recommendations" element={<AIRecommendations />} />
        <Route path="/ai-engine" element={<AIDecisionEngine />} />
        <Route path="/approvals" element={<PurchaseOrders />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
