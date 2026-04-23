const BASE_URL = "http://localhost:5000/api";

export const getBuses = async () => {
  const res = await fetch(`${BASE_URL}/buses`);
  return res.json();
};