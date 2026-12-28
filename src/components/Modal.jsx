export const button = 'w-full border-4 border-cyan-300 bg-indigo-700 py-3 font-bold text-white active:scale-95 disabled:opacity-50';

export default function Modal({ title, children }) {
  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/70 p-6">
      <div className="max-h-full w-full max-w-sm space-y-3 overflow-y-auto border-4 border-fuchsia-500 bg-slate-950 p-5 text-center text-cyan-100 shadow-[0_0_30px_#d946ef]">
        <h2 className="text-2xl font-bold">{title}</h2>
        {children}
      </div>
    </div>
  );
}