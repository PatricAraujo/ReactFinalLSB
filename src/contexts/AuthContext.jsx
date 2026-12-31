import { createContext, useContext, useState } from "react";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user") ?? "null");
        } catch {
            return null;
        }
    });

    const isAuthenticated = Boolean(user);

    const login = async (credentials) => {
        try {
            const response = await fetch("http://localhost:3000/login-restaurant", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(credentials),
            });
            if (!response.ok) return false; // 422 = credenciais inválidas

            const data = await response.json(); // { name, role }
            setUser(data);
            localStorage.setItem("user", JSON.stringify(data));
            return true;
        } catch {
            return false;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem("user");
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);