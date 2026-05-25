import React from "react";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const nav = useNavigate();

  return (
    <div className="w-full flex flex-col items-center justify-center p-8 bg-white rounded-lg border border-gray-200 mt-2 min-h-[60vh] shadow-sm">
      
      {/* Header Section */}
      <div className="text-center mb-10">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">Virtual Counselling</h1>
        <p className="text-gray-500">Choose your portal to get started</p>
      </div>

      {/* Cards Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        
        {/* School Portal Card */}
        <button
          onClick={() => nav("/school")}
          className="group flex flex-col items-center justify-center p-10 bg-white border border-gray-200 rounded-2xl hover:border-blue-600 hover:shadow-md transition-all duration-300"
        >
          <div className="w-20 h-20 mb-6 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-600 transition-colors duration-300">
            {/* School Building Icon */}
            <svg className="w-10 h-10 text-blue-600 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1v1H9V7zm5 0h1v1h-1V7zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1zm-5 4h1v1H9v-1zm5 0h1v1h-1v-1z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">School Portal</h2>
          <p className="text-sm text-gray-500 mt-3 text-center">
            Manage academic settings, overall reports, and school operations.
          </p>
        </button>

        {/* Counsellor Portal Card */}
        <button
          onClick={() => nav("/counsellor")}
          className="group flex flex-col items-center justify-center p-10 bg-white border border-gray-200 rounded-2xl hover:border-blue-600 hover:shadow-md transition-all duration-300"
        >
          <div className="w-20 h-20 mb-6 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-600 transition-colors duration-300">
            {/* Counsellor/User Icon */}
            <svg className="w-10 h-10 text-blue-600 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">Counsellor Portal</h2>
          <p className="text-sm text-gray-500 mt-3 text-center">
            Access student profiles, conduct assessments, and manage sessions.
          </p>
        </button>

      </div>
    </div>
  );
}