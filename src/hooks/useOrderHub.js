import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";

const HUB_URL = import.meta.env.VITE_HUB_URL || "https://localhost:7263/hubs/orders";
export function useOrderHub({ onOrderStatusUpdated, onNewOrder, onOrderUpdated } = {}) {
  const connectionRef = useRef(null);
  const [connected, setConnected]   = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        accessTokenFactory: () => token,
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    // Student: order status update
    if (onOrderStatusUpdated)
      connection.on("OrderStatusUpdated", onOrderStatusUpdated);

    // Staff: naya order aaya
    if (onNewOrder)
      connection.on("NewOrder", onNewOrder);

    // Staff: order status change hua
    if (onOrderUpdated)
      connection.on("OrderUpdated", onOrderUpdated);

    connection.start()
      .then(async () => {
        setConnected(true);
        connectionRef.current = connection;

        // User apna group join kare
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const user = JSON.parse(userStr);
          await connection.invoke("JoinUserGroup", user.userId);

          // Staff/Admin staff group bhi join kare
          const roles = user.roles ?? [];
          if (roles.includes("Staff") || roles.includes("Admin"))
            await connection.invoke("JoinStaffGroup");
        }
      })
      .catch((err) => console.warn("SignalR connection failed:", err));

    return () => {
      connection.stop();
      setConnected(false);
    };
  }, []);

  return { connected };
}