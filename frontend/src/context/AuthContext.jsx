import {
    useCallback,
    useEffect,
    useState,
} from "react";
import {AuthContext} from "./auth-context";
import api from "../services/api";

const AuthProvider=({children}) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const logout = useCallback(() => {
        localStorage.removeItem("token");
        setUser(null);
    },[]);

    useEffect(() => {
        const verifyUser = async () => {
            const token = localStorage.getItem("token");

            if(!token) {
                setLoading(false);
                return;
            }

            try{
                const response = await api.get("/auth/me");
                setUser(response.data.user);
            } catch {
                localStorage.removeItem("token");
                setUser(null);
            } finally{
                setLoading(false);
            }
        };
        verifyUser();
    }, []);

    const login = async (email, password) => {
        const response = await api.post("/auth/login", {
            email,
            password,
        });

        localStorage.setItem("token", response.data.token);
        setUser(response.data.user);

        return response.data;
    };
    const register = async (name, email, password) => {
        const response = await api.post("/auth/register", {
            name,
            email,
            password,
        });

        localStorage.setItem("token", response.data.token);
        setUser(response.data.user);

        return response.data;
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user),
    };
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;