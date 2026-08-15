import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function RSVP() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [invite, setInvite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [numAdults, setNumAdults] = useState(1);
  const [numChildren, setNumChildren] = useState(0);

  // Dynamic Guests State
  const [adults, setAdults] = useState([{ name: '', gender: '' }]);
  const [children, setChildren] = useState([]);

  useEffect(() => {
    const fetchInvite = async () => {
      try {
        const response = await axios.get(`http://localhost:3001/api/invite/${slug}`);
        setInvite(response.data);
        setEmail(response.data.email || '');
        setPhone(response.data.phone || '');
      } catch (err) {
        setError("Invalid or expired invitation link.");
      } finally {
        setLoading(false);
      }
    };
    fetchInvite();
  }, [slug]);

  // Adjust adults array when numAdults changes
  useEffect(() => {
    const newAdults = [...adults];
    if (numAdults > adults.length) {
      for (let i = adults.length; i < numAdults; i++) {
        newAdults.push({ name: '', gender: '' });
      }
    } else if (numAdults < adults.length) {
      newAdults.length = numAdults;
    }
    setAdults(newAdults);
  }, [numAdults]);

  // Adjust children array when numChildren changes
  useEffect(() => {
    const newChildren = [...children];
    if (numChildren > children.length) {
      for (let i = children.length; i < numChildren; i++) {
        newChildren.push({ name: '', gender: '', age: '' });
      }
    } else if (numChildren < children.length) {
      newChildren.length = numChildren;
    }
    setChildren(newChildren);
  }, [numChildren]);

  const handleAdultChange = (index, field, value) => {
    const updated = [...adults];
    updated[index][field] = value;
    setAdults(updated);
  };

  const handleChildChange = (index, field, value) => {
    const updated = [...children];
    updated[index][field] = value;
    setChildren(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const mainGuestName = adults[0]?.name || '';
    const mainGuestGender = adults[0]?.gender || '';
    const additionalGuests = [
      ...adults.slice(1).map(a => ({ type: 'Adult', ...a })),
      ...children.map(c => ({ type: 'Child', ...c }))
    ];

    const payload = {
      slug,
      email,
      phone,
      numAdults,
      numChildren,
      mainGuestName,
      mainGuestGender,
      additionalGuests
    };

    try {
      await axios.post('http://localhost:3001/api/rsvp', payload);
      navigate('/success');
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit RSVP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center mt-20 text-xl text-gray-600">Loading your invitation...</div>;
  if (error && !invite) return <div className="text-center mt-20 text-xl text-red-500">{error}</div>;

  return (
    <div className="bg-white p-6 md:p-10 rounded-lg shadow-md">
      <h1 className="text-3xl font-bold mb-6 text-indigo-700 text-center">RSVP Details</h1>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 text-red-700">
          <p>{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Contact Info */}
        <section className="bg-gray-50 p-6 rounded-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                type="tel"
                className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Headcounts */}
        <section className="bg-gray-50 p-6 rounded-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">Party Size</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Adults</label>
              <select
                className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                value={numAdults}
                onChange={(e) => setNumAdults(parseInt(e.target.value))}
              >
                {[...Array((invite?.maxGuests || 5) + 1).keys()].slice(1).map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Children</label>
              <select
                className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                value={numChildren}
                onChange={(e) => setNumChildren(parseInt(e.target.value))}
              >
                {[0, 1, 2, 3, 4, 5].map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Adult Details */}
        <section className="bg-gray-50 p-6 rounded-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">Adult Details</h2>
          {adults.map((adult, index) => (
            <div key={`adult-${index}`} className="mb-4 pb-4 border-b border-gray-200 last:border-0 last:pb-0">
              <h3 className="text-md font-medium text-gray-600 mb-2">
                {index === 0 ? "Main Guest" : `Adult Guest ${index + 1}`}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <input
                    type="text"
                    placeholder="Full Name"
                    className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                    value={adult.name}
                    onChange={(e) => handleAdultChange(index, 'name', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <select
                    className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                    value={adult.gender}
                    onChange={(e) => handleAdultChange(index, 'gender', e.target.value)}
                    required
                  >
                    <option value="" disabled>Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* Child Details */}
        {numChildren > 0 && (
          <section className="bg-gray-50 p-6 rounded-md">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 border-b pb-2">Children Details</h2>
            {children.map((child, index) => (
              <div key={`child-${index}`} className="mb-4 pb-4 border-b border-gray-200 last:border-0 last:pb-0">
                <h3 className="text-md font-medium text-gray-600 mb-2">Child {index + 1}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <input
                      type="text"
                      placeholder="Full Name"
                      className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                      value={child.name}
                      onChange={(e) => handleChildChange(index, 'name', e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <select
                      className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                      value={child.gender}
                      onChange={(e) => handleChildChange(index, 'gender', e.target.value)}
                      required
                    >
                      <option value="" disabled>Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <input
                      type="number"
                      placeholder="Age"
                      min="0"
                      max="17"
                      className="w-full p-2 border border-gray-300 rounded focus:ring-indigo-500 focus:border-indigo-500"
                      value={child.age}
                      onChange={(e) => handleChildChange(index, 'age', e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}

        <div className="text-center pt-4">
          <button
            type="submit"
            disabled={submitting}
            className={`w-full md:w-auto px-8 py-3 rounded-md text-white font-bold text-lg shadow-md transition duration-200
              ${submitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
          >
            {submitting ? 'Submitting...' : 'Confirm RSVP'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default RSVP;
