"use client";
import { useState } from 'react';
import { useStore } from '../lib/store';

export default function LeadForm() {
  const {
    recommendedCourses,
    testProfile,
    messages,
    setLeadSubmitted,
  } = useStore((state) => ({
    recommendedCourses: state.recommendedCourses,
    testProfile: state.testProfile,
    messages: state.messages,
    setLeadSubmitted: state.setLeadSubmitted,
  }));
  const [contact, setContact] = useState({ name: '', email: '', phone: '', city: '' });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContact({ ...contact, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact,
          profile: testProfile,
          recommended: recommendedCourses,
          chatHistory: messages,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Neteisinga užklausa');
      }
      setSuccess(true);
      setLeadSubmitted(true);
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (success) {
    return <p className="text-green-600">Ačiū! Jūsų kontaktas išsiųstas.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="border border-gray-200 p-4 rounded-md bg-white space-y-2">
      <h3 className="font-semibold">Palikite kontaktus</h3>
      <input
        name="name"
        placeholder="Vardas Pavardė"
        value={contact.name}
        onChange={handleChange}
        className="w-full border px-2 py-1 rounded-md text-sm"
        required
      />
      <input
        name="email"
        placeholder="El. paštas"
        type="email"
        value={contact.email}
        onChange={handleChange}
        className="w-full border px-2 py-1 rounded-md text-sm"
        required
      />
      <input
        name="phone"
        placeholder="Telefonas"
        value={contact.phone}
        onChange={handleChange}
        className="w-full border px-2 py-1 rounded-md text-sm"
      />
      <input
        name="city"
        placeholder="Miestas"
        value={contact.city}
        onChange={handleChange}
        className="w-full border px-2 py-1 rounded-md text-sm"
      />
      <button
        type="submit"
        className="bg-blue-600 text-white px-3 py-2 rounded-md w-full mt-2"
      >
        Siųsti
      </button>
      {error && <p className="text-red-600 text-sm mt-1">{error}</p>}
    </form>
  );
}
