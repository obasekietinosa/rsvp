import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Home() {
  const [eventDetails, setEventDetails] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const response = await axios.get('http://localhost:3001/api/event-details');
        setEventDetails(response.data);
      } catch (err) {
        console.error("Failed to fetch event details, make sure backend and google sheet are configured.", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axios.post('http://localhost:3001/api/search-invite', { query: searchQuery });
      if (response.data && response.data.slug) {
        navigate(`/rsvp/${response.data.slug}`);
      }
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setError("We couldn't find an invitation with that email or phone number.");
      } else {
        setError("An error occurred. Please try again later.");
      }
    }
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-md text-center">
      <h1 className="text-4xl font-bold mb-4 text-indigo-600">You're Invited!</h1>

      {loading ? (
        <p className="text-gray-500 my-8">Loading event details...</p>
      ) : (
        <div className="mb-8 p-6 bg-indigo-50 rounded-lg text-left">
          <h2 className="text-2xl font-semibold mb-4 text-indigo-800">Event Details</h2>
          <ul className="space-y-2">
            {Object.entries(eventDetails).length > 0 ? (
              Object.entries(eventDetails).map(([key, value]) => (
                <li key={key}>
                  <span className="font-semibold text-gray-700">{key}:</span> {value}
                </li>
              ))
            ) : (
              <p className="text-gray-500 italic">No event details available yet.</p>
            )}
          </ul>
        </div>
      )}

      <div className="border-t pt-8">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">Find Your Invitation</h2>
        <p className="text-gray-600 mb-4">Enter your email address or phone number to RSVP.</p>

        <form onSubmit={handleSearch} className="max-w-md mx-auto flex flex-col gap-4">
          <input
            type="text"
            placeholder="Email or Phone Number"
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            required
          />
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-md hover:bg-indigo-700 transition duration-200"
          >
            Search
          </button>
        </form>

        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>
    </div>
  );
}

export default Home;
