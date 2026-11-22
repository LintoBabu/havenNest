import { useEffect, useState } from "react";
import { api } from "../lib/api";

/** Lets a signed-in user write a message to the listing's owner using their own email app. */
export default function Contact({ listing }) {
  const [landlord, setLandlord] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api(`/user/${listing.userRef}`)
      .then(setLandlord)
      .catch((err) => setError(err.message));
  }, [listing.userRef]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!landlord) return <p className="text-slate-500">Loading contact details...</p>;

  const mailto = `mailto:${landlord.email}?subject=${encodeURIComponent(
    `Regarding ${listing.name}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <div className="flex flex-col gap-2">
      <p>
        Contact <span className="font-semibold">{landlord.username}</span> about{" "}
        <span className="font-semibold">{listing.name}</span>
      </p>
      <textarea
        rows={3}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Write your message here..."
        aria-label="Message"
        className="w-full border p-3 rounded-lg"
      />
      <a href={mailto} className="bg-slate-700 text-white text-center p-3 uppercase rounded-lg hover:opacity-95">
        Send message
      </a>
    </div>
  );
}
