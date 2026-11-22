export default function About() {
  return (
    <main className="py-20 px-4 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-4 text-slate-800">About HavenNest</h1>
      <p className="mb-4 text-slate-700">
        HavenNest is a property marketplace where people can rent or buy homes directly from their owners. Owners create
        listings with photos, prices and details, and anyone can search, filter and browse them.
      </p>
      <p className="mb-4 text-slate-700">
        It&apos;s a full-stack MERN project: a React and Redux Toolkit front end, an Express REST API, MongoDB for data,
        Cloudinary for image storage, and JWT cookie authentication with optional Google sign-in.
      </p>
      <h2 className="text-xl font-semibold mt-8 mb-3 text-slate-800">What you can do</h2>
      <ul className="list-disc pl-6 text-slate-700 space-y-1">
        <li>Search homes by keyword, rent or sale, offers, parking and furnishing</li>
        <li>View each listing with a photo gallery and full details</li>
        <li>Contact a landlord directly by email</li>
        <li>Create, edit and delete your own listings</li>
        <li>Manage your profile and picture</li>
      </ul>
    </main>
  );
}
