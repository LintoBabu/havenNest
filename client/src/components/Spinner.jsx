export default function Spinner({ label = "Loading..." }) {
  return (
    <div className="flex justify-center items-center gap-3 py-10 text-slate-600" role="status">
      <span className="h-6 w-6 border-4 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
      <span>{label}</span>
    </div>
  );
}
