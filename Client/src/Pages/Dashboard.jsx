import { useSelector } from "react-redux";
import { Card } from "primereact/card";
import { useEffect, useRef } from "react";
// import "./Dashboard.css";

function Dashboard() {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 p-6 flex items-center justify-center">
      <Card className="w-full max-w-2xl shadow-2xl rounded-3xl p-12 text-center">
        <h1 className="text-5xl font-bold text-gray-900">
          Welcome,
          <span className="name-text">{user?.firstName}</span>
          👋
        </h1>

        <p className="text-xl text-gray-600 mt-6">
          You're logged in to your account
        </p>
        <p className="text-lg text-gray-500">
          Go to your profile to view more details
        </p>
      </Card>
    </div>
  );
}

export default Dashboard;
