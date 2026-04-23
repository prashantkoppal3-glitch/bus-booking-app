const API_URL = "http://localhost:5000/api/auth";

export const registerUser = async (userData) => {
  console.log("📤 Sending request to:", `${API_URL}/register`);
  console.log("📦 Data:", userData);

  try {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    console.log("📡 Response status:", response.status);

    const data = await response.json();
    console.log("📥 Response data:", data);

    return data;

  } catch (error) {
    console.error("❌ Fetch error:", error);
    return { message: "Failed to connect server" };
  }
};

export const loginUser = async (userData) => {
  console.log("📤 Sending login request to:", `${API_URL}/login`);
  console.log("📦 Data:", userData);

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    console.log("📡 Response status:", response.status);

    const data = await response.json();
    console.log("📥 Response data:", data);

    return data;

  } catch (error) {
    console.error("❌ Fetch error:", error);
    return { message: "Failed to connect server" };
  }
};