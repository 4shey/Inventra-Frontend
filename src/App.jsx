import { useState } from "react";
import { Routes, Route } from "react-router-dom";

import SmoothScroll from "./features/home/components/SmoothScroll";
import SequenceScroll from "./features/home/components/SequenceScroll";
import Navbar from "./features/home/components/Navbar";
import About from "./features/home/sections/About";
import PopularItems from "./features/home/sections/Popular";
import Footer from "./features/home/components/Footer";
import ChatSidebar from "./features/home/sections/ChatSidebar";
import Login from "./features/login/Login";

// LAYOUT
import AdminLayout from "./layouts/AdminLayout";

// DASHBOARDS
import AdminDashboard from "./features/admin/AdminDashboard";
import PetugasDashboard from "./features/petugas/PetugasDashboard";
import PeminjamDashboard from "./features/peminjam/PeminjamDashboard";

// CRUD PAGES
import UserList from "./features/admin/users/UserList";
import CategoryList from "./features/admin/categories/CategoryList";
import ItemList from "./features/admin/items/ItemList";
import BorrowingList from "./features/admin/borrowings/BorrowingList";
import ReturnList from "./features/admin/returns/ReturnList";
import ActivityLogList from "./features/admin/logs/ActivityLogList";
import ItemCatalog from "./features/peminjam/ItemCatalog";

// PROTECTED ROUTE
import ProtectedRoute from "./components/ProtectedRoute";

/* =========================
   HALAMAN HOME
========================= */
function HomePage() {
  const [sequenceEnded, setSequenceEnded] = useState(false);

  return (
    <SmoothScroll>
      <div className="bg-brand-dark text-white min-h-screen font-outfit antialiased selection:bg-white selection:text-black">
        <Navbar sequenceEnded={sequenceEnded} />

        <main className="w-full relative">
          <SequenceScroll onSequenceEnd={setSequenceEnded} />
          <About />
          <PopularItems />
          <Footer />
          <ChatSidebar />
        </main>
      </div>
    </SmoothScroll>
  );
}

/* =========================
   APP ROUTES
========================= */
function App() {
  return (
    <Routes>
      {/* PUBLIC */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />

      {/* ADMIN ROUTES */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="Admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<UserList />} />
        <Route path="categories" element={<CategoryList />} />
        <Route path="items" element={<ItemList />} />
        <Route path="borrowings" element={<BorrowingList />} />
        <Route path="returns" element={<ReturnList />} />
        <Route path="logs" element={<ActivityLogList />} />
      </Route>

      {/* PETUGAS ROUTES */}
      <Route
        path="/petugas" // Changed to /petugas for base
        element={
          <ProtectedRoute role="Petugas">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<PetugasDashboard />} />
        {/* Recycle Admin Views for Categories, Items, etc. if needed, 
            but AdminLayout links point to /admin/... for these. 
            So we should enable Petugas to access /admin/items route?
            OR we duplicate the route definition under /petugas or use absolute paths in Link component which point to /admin/items..
            
            The AdminLayout generates Links. 
            If Petugas clicks 'Items', it goes to '/admin/items'.
            So Petugas needs access to '/admin/items' route.
            
            BUT the ProtectedRoute wrapper above for /admin checks for role="Admin".
            So Petugas cannot access /admin/items.
            
            SOLUTION:
            I should define specific routes for Petugas that render the same components.
            AdminLayout links logic:
            Petugas -> /admin/categories
            
            I must update separate routes or update ProtectedRoute to allow multiple roles or array.
            
            Let's keep it simple: Render the components under /petugas paths too, 
            AND update AdminLayout to point to /petugas/categories etc for Petugas role.
            
            Wait, I updated AdminLayout to point to /admin/categories for Petugas.
            Change that to /petugas/categories.
        */}
        <Route path="categories" element={<CategoryList />} />
        <Route path="items" element={<ItemList />} />
        <Route path="borrowings" element={<BorrowingList />} />
        <Route path="returns" element={<ReturnList />} />
        <Route path="logs" element={<ActivityLogList />} />
      </Route>

      {/* ALLOW PETUGAS TO ACCESS SHARED ADMIN ROUTES? 
          Better to have specific routes. 
          I will update AdminLayout to point to /petugas/xxx for Petugas.
      */}

      {/* PEMINJAM ROUTES */}
      <Route
        path="/peminjam"
        element={
          <ProtectedRoute role="Peminjam">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<PeminjamDashboard />} />
        <Route path="catalog" element={<ItemCatalog />} />
        <Route path="borrowings" element={<BorrowingList />} />
      </Route>

    </Routes>
  );
}

export default App;
