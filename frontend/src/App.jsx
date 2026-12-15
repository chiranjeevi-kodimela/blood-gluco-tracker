import {Navigate, Route, Routes} from "react-router-dom";
import {useAuth} from "./context/useAuth";
import ProtectedRoute  from "./components/ProtectedRoute";
const LoginPlaceholder=()=> <h1>LoginPage coming next</h1>;
const RegisterPlaceholder=()=> <h1>Registration page coming next</h1>;
const DashboardPlaceholder=()=> <h1>Dashboard page coming next</h1>;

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

      <Route path="/login" element={<LoginPlaceholder />} />
      <Route path="/register" element={<RegisterPlaceholder /> } />

      <Route element={<ProtectedRoute />} >
      <Route path="/dashboard" element={<DashboardPlaceholder />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;