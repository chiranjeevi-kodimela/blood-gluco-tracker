import {Navigate, Route, Routes} from "react-router-dom";
import {useAuth} from "./context/useAuth";
import ProtectedRoute  from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";

const DashboardPlaceholder=()=> ( 
  <main style={{ padding: "40px", color: "#302448" }}>
        <h1>Dashboard coming next</h1>
        <p>Your authentication is working.</p>
    </main>
);

const HomeRedirect=()=> {
  const{isAuthenticated, loading} = useAuth();

  if(loading) {
    return <p>Loading application...</p>;
  }

  return (
    <Navigate to={isAuthenticated ? "/dashboard" : "/login "} replace />
  );
};

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register /> } />

      <Route element={<ProtectedRoute />} >
      <Route path="/dashboard" element={<DashboardPlaceholder />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;