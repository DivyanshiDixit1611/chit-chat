import { createContext, useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { io } from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [authUser, setAuthUser] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [socket, setSocket] = useState(null);

    // 🔹 Check authentication
    const checkAuth = async () => {
        try {
            const { data } = await axios.get("/api/auth/check");

            if (data.success) {
                setAuthUser(data.user); // 🔥 only set user
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };

    // 🔹 Login
    const login = async (state, credential) => {
        try {
            const { data } = await axios.post(`/api/auth/${state}`, credential);

            if (data.success) {
                // ✅ set token FIRST
                axios.defaults.headers.common["token"] = data.token;
                localStorage.setItem("token", data.token);
                setToken(data.token);

                // ✅ then set user
                setAuthUser(data.userData);

                toast.success(data.message);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };

    // 🔹 Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setAuthUser(null);
        setOnlineUsers([]);

        axios.defaults.headers.common["token"] = null;

        socket?.disconnect();
        setSocket(null);

        toast.success("Logged out successfully");
    };

    // 🔹 Update profile
    const updateProfile = async (formData) => {
        try {
            const { data } = await axios.post("/api/auth/update-profile", formData);

            if (data.success) {
                setAuthUser(data.user);
                toast.success("Profile updated successfully");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };

    // 🔹 SET TOKEN HEADER + CHECK AUTH
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common["token"] = token;
            checkAuth();
        }
    }, [token]);

    // 🔹 SOCKET CONNECTION (ONLY ONCE PER TAB)
  useEffect(() => {
    if (!authUser || socket) return;

    const newSocket = io(backendUrl, {
        query: { userId: authUser._id },
        transports: ["websocket"],
    });

    newSocket.on("connect", () => {
        console.log("✅ Socket connected:", newSocket.id);
    });

    newSocket.on("disconnect", () => {
        console.log("❌ Socket disconnected");
    });

    newSocket.on("getOnlineUsers", (userIds) => {
        console.log("👥 Online users:", userIds);
        setOnlineUsers(userIds);
    });

    setSocket(newSocket);

}, [authUser]); // 🔥 only depends on authUser

    const value = {
        axios,
        authUser,
        onlineUsers,
        socket,
        login,
        logout,
        updateProfile,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};