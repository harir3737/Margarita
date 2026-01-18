import { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from './components/DashboardLayout';
import Authentication from './pages/Authentication'; // Make sure this export matches
import { WorkPage } from './pages/WorkPage';
import { FinPage, NotesPage, WishlistPage, LinksPage } from './pages/OtherPages';
import ProfilePage from './pages/ProfilePage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Loader } from './components/ui/Loader';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/auth" element={<Authentication />} />
            <Route path="/" element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }>
              <Route index element={<WorkPage />} />
              <Route path="fin" element={<FinPage />} />
              <Route path="notes" element={<NotesPage />} />
              <Route path="wishlist" element={<WishlistPage />} />

              <Route path="profile" element={<ProfilePage />} />
            </Route>
            <Route path="/links" element={<LinksPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
