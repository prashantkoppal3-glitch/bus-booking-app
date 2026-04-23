import React, { useEffect, useState } from "react";
import BusCard from "../components/BusCard";
import { getBuses } from "../services/api";

function Search() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBuses();
  }, []);

  const fetchBuses = async () => {
    try {
      const data = await getBuses();
      setBuses(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="text-center py-12">
          <div className="inline-block">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="text-gray-600 mt-4 font-semibold">Loading buses...</p>
          </div>
        </div>
      );
    }

    if (buses.length > 0) {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {buses.map((bus) => (
            <BusCard key={bus.id} bus={bus} />
          ))}
        </div>
      );
    }

    return (
      <div className="text-center py-12">
        <p className="text-2xl text-gray-500 font-semibold">
          No buses available at the moment 😔
        </p>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8">
      <div className="max-w-6xl mx-auto">
        
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-gray-800 mb-2">
            🚌 Available Buses
          </h1>
          <p className="text-xl text-gray-600">Choose your perfect ride</p>
        </div>

        {renderContent()}
      </div>
    </div>
  );
}

export default Search;