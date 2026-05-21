import { createContext, useState, useEffect, useContext } from "react";
import { AuthContext } from "./AuthContext";
import { toast } from "react-hot-toast";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
    const [messages, setMessages] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [unseenMessages, setUnseenMessages] = useState({});

    const { socket, axios } = useContext(AuthContext);

    // 🔹 Get users
    const getUsers = async () => {
        try {
            const { data } = await axios.get("/api/messages/users");

            if (data.success) {
                setUsers(data.users);
                setUnseenMessages(data.unseenMessages || {});
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };

    // 🔹 Get messages
    const getMessages = async (userId) => {
        try {
            const { data } = await axios.get(`/api/messages/${userId}`);

            if (data.success) {
                setMessages(data.messages);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };

    // 🔹 Send message
    const sendMessage = async (messageData) => {
        try {
            if (!selectedUser) return;

            const { data } = await axios.post(
                `/api/messages/send/${selectedUser._id}`,
                messageData
            );

            if (data.success) {
                setMessages((prev) => [...prev, data.newMessage]);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        }
    };

    // 🔹 SOCKET LISTENER (CRITICAL FIX)
   
useEffect(() => {
    if (!socket) return;

    const handler = (newMessage) => {
        const senderId = newMessage.senderId.toString();

        console.log("📩 Message:", newMessage);

        if (
            selectedUser &&
            senderId === selectedUser._id.toString()
        ) {
            setMessages(prev => [...prev, newMessage]);

            axios.put(`/api/messages/mark/${newMessage._id}`);
        } else {
            setUnseenMessages(prev => ({
                ...(prev || {}),
                [senderId]: prev?.[senderId] ? prev[senderId] + 1 : 1
            }));
        }
    };

    socket.on("newMessage", handler);

    return () => socket.off("newMessage", handler);

}, [socket, selectedUser]);

    // 🔹 Reset unseen when opening chat
    useEffect(() => {
        if (selectedUser) {
            setUnseenMessages((prev = {}) => ({
                ...prev,
                [selectedUser._id]: 0,
            }));
        }
    }, [selectedUser]);

    const value = {
        messages,
        users,
        selectedUser,
        unseenMessages,
        getUsers,
        getMessages,
        sendMessage,
        setMessages,
        setSelectedUser,
        setUnseenMessages,
    };

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    );
};