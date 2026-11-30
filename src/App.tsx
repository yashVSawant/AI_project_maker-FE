import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import pagesRoutes from "./routes/data/routes";
import WithSideBarLayout from "./routes/WithSideBarLayout";
import WithoutSideBarLayout from "./routes/WithoutSideBarLayout";
import Toast from "./components/Toast";
// Pages

const NotFound = () => (
  <div className="flex flex-col items-center justify-center min-h-screen text-slate-700 bg-slate-50">
    <h1 className="text-5xl font-extrabold text-slate-800 mb-2">404</h1>
    <p className="text-slate-500 mb-6">Page Not Found</p>
    <a href="/projects" className="px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-950 font-semibold rounded-xl text-sm transition-colors">
      Back to Projects
    </a>
  </div>
);

function App() {
  const isLoggedIn = () => {
    return Boolean(localStorage.getItem("AI_PROJECT_TOKEN"));
  };

  const publicRoutes = pagesRoutes.filter((r) => r.permission !== "auth");
  const authRoutes = pagesRoutes.filter((r) => r.permission === "auth");

  return (
    <BrowserRouter>
      <Toast />
      <Routes>
        {/* ✅ Root redirect */}
        <Route
          path="/"
          element={
            isLoggedIn() ? <Navigate to="/projects" replace /> : <Navigate to="/login" replace />
          }
        />

        {/* ✅ Public Routes */}
        <Route element={<WithoutSideBarLayout />}>
          {publicRoutes.map((route) => (
            <Route key={route.path} path={route.path} element={<route.element />} />
          ))}
        </Route>

        {/* ✅ Authenticated Routes sharing a persistent sidebar */}
        <Route element={<WithSideBarLayout />}>
          {authRoutes.map((route) => (
            <Route key={route.path} path={route.path} element={<route.element />} />
          ))}
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
