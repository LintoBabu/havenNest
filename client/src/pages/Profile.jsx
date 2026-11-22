import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { api, uploadImage } from "../lib/api";
import {
  clearError,
  deleteUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  signOutUserFailure,
  signOutUserStart,
  signOutUserSuccess,
  updateUserFailure,
  updateUserStart,
  updateUserSuccess,
} from "../redux/user/userSlice";

export default function Profile() {
  const fileRef = useRef(null);
  const { currentUser, loading, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({});
  const [avatarStatus, setAvatarStatus] = useState({ uploading: false, error: null, done: false });
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingsError, setListingsError] = useState(null);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const loadListings = useCallback(async () => {
    setListingsError(null);
    setListingsLoading(true);
    try {
      setListings(await api(`/user/listings/${currentUser._id}`));
    } catch (err) {
      setListingsError(err.message);
    } finally {
      setListingsLoading(false);
    }
  }, [currentUser._id]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarStatus({ uploading: true, error: null, done: false });
    try {
      const url = await uploadImage(file);
      setFormData((prev) => ({ ...prev, avatar: url }));
      setAvatarStatus({ uploading: false, error: null, done: true });
    } catch (err) {
      setAvatarStatus({ uploading: false, error: err.message, done: false });
    } finally {
      e.target.value = ""; // allow picking the same file again
    }
  };

  const handleChange = (e) => {
    setUpdateSuccess(false);
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Object.keys(formData).length === 0) return;
    dispatch(updateUserStart());
    try {
      const user = await api(`/user/update/${currentUser._id}`, { method: "POST", body: formData });
      dispatch(updateUserSuccess(user));
      setFormData({});
      setUpdateSuccess(true);
    } catch (err) {
      dispatch(updateUserFailure(err.message));
    }
  };

  const handleDeleteUser = async () => {
    const ok = window.confirm(
      "Delete your account? This also deletes all your listings and can't be undone."
    );
    if (!ok) return;
    dispatch(deleteUserStart());
    try {
      await api(`/user/delete/${currentUser._id}`, { method: "DELETE" });
      dispatch(deleteUserSuccess());
    } catch (err) {
      dispatch(deleteUserFailure(err.message));
    }
  };

  const handleSignOut = async () => {
    dispatch(signOutUserStart());
    try {
      await api("/auth/signout", { method: "POST" });
      dispatch(signOutUserSuccess());
    } catch (err) {
      dispatch(signOutUserFailure(err.message));
    }
  };

  const handleListingDelete = async (listing) => {
    if (!window.confirm(`Delete "${listing.name}"?`)) return;
    try {
      await api(`/listing/delete/${listing._id}`, { method: "DELETE" });
      setListings((prev) => prev.filter((l) => l._id !== listing._id));
    } catch (err) {
      setListingsError(err.message);
    }
  };

  return (
    <main className="p-3 max-w-lg mx-auto">
      <h1 className="text-3xl font-semibold text-center my-7">Profile</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input onChange={handleAvatarChange} type="file" ref={fileRef} hidden accept="image/*" />
        <button
          type="button"
          onClick={() => fileRef.current.click()}
          className="self-center mt-2"
          aria-label="Change profile picture"
          title="Change profile picture"
        >
          <img
            src={formData.avatar || currentUser.avatar}
            alt="Profile"
            referrerPolicy="no-referrer"
            className="rounded-full h-24 w-24 object-cover"
          />
        </button>
        <p className="text-sm self-center min-h-5">
          {avatarStatus.error ? (
            <span className="text-red-600">{avatarStatus.error}</span>
          ) : avatarStatus.uploading ? (
            <span className="text-slate-600">Uploading...</span>
          ) : avatarStatus.done ? (
            <span className="text-green-700">Image uploaded. Click Update to save it.</span>
          ) : null}
        </p>

        <input
          type="text"
          placeholder="Username"
          aria-label="Username"
          id="username"
          className="border p-3 rounded-lg"
          defaultValue={currentUser.username}
          onChange={handleChange}
        />
        <input
          type="email"
          placeholder="Email"
          aria-label="Email"
          id="email"
          className="border p-3 rounded-lg"
          defaultValue={currentUser.email}
          onChange={handleChange}
        />
        <input
          type="password"
          placeholder="New password (leave empty to keep)"
          aria-label="New password"
          id="password"
          autoComplete="new-password"
          className="border p-3 rounded-lg"
          onChange={handleChange}
        />
        <button
          disabled={loading || avatarStatus.uploading}
          className="bg-slate-700 text-white rounded-lg p-3 uppercase hover:opacity-95 disabled:opacity-80"
        >
          {loading ? "Saving..." : "Update"}
        </button>
        <Link
          to="/create-listing"
          className="bg-green-700 text-white p-3 rounded-lg uppercase text-center hover:opacity-95"
        >
          Create new listing
        </Link>
      </form>

      <div className="flex justify-between mt-5">
        <button type="button" onClick={handleDeleteUser} className="text-red-700">
          Delete account
        </button>
        <button type="button" onClick={handleSignOut} className="text-red-700">
          Sign out
        </button>
      </div>

      {error && <p className="text-red-600 mt-5">{error}</p>}
      {updateSuccess && <p className="text-green-700 mt-5">Profile updated successfully</p>}

      <section className="mt-10">
        <h2 className="text-center text-2xl font-semibold mb-5">Your listings</h2>
        {listingsLoading && <p className="text-center text-slate-500">Loading...</p>}
        {listingsError && <p className="text-red-600 text-center">{listingsError}</p>}
        {!listingsLoading && !listingsError && listings.length === 0 && (
          <p className="text-center text-slate-500">
            You haven&apos;t listed anything yet.{" "}
            <Link to="/create-listing" className="text-green-700 underline">
              Create your first listing
            </Link>
          </p>
        )}
        <div className="flex flex-col gap-3">
          {listings.map((listing) => (
            <div key={listing._id} className="border bg-white p-3 rounded-lg flex items-center gap-4">
              <Link to={`/listing/${listing._id}`} className="shrink-0">
                <img
                  src={listing.imageUrls[0]}
                  alt={listing.name}
                  className="h-16 w-16 object-cover rounded"
                />
              </Link>
              <Link
                className="flex-1 text-slate-700 font-semibold hover:underline truncate"
                to={`/listing/${listing._id}`}
              >
                {listing.name}
              </Link>
              <div className="flex flex-col items-center gap-1">
                <button type="button" onClick={() => handleListingDelete(listing)} className="text-red-700 uppercase text-sm">
                  Delete
                </button>
                <Link to={`/update-listing/${listing._id}`} className="text-green-700 uppercase text-sm">
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
