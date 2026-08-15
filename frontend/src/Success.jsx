import React from 'react';
import { Link } from 'react-router-dom';

function Success() {
  return (
    <div className="bg-white p-12 rounded-lg shadow-md text-center max-w-lg mx-auto mt-10">
      <div className="text-green-500 mb-6">
        <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
      </div>
      <h1 className="text-4xl font-bold mb-4 text-gray-800">RSVP Confirmed!</h1>
      <p className="text-xl text-gray-600 mb-8">
        Thank you for responding. We look forward to seeing you at the party!
      </p>
      <Link
        to="/"
        className="inline-block bg-indigo-600 text-white font-semibold py-3 px-8 rounded-md hover:bg-indigo-700 transition duration-200"
      >
        Back to Home
      </Link>
    </div>
  );
}

export default Success;
