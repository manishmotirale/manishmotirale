import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#245edc] px-6 text-center text-white">
      <div className="max-w-md rounded-lg border-2 border-white/40 bg-[#1a43a8]/90 p-8 shadow-2xl">
        <p className="text-xs font-bold tracking-widest text-[#ff9c38] uppercase">
          Manish XP · 404
        </p>
        <h1 className="mt-2 text-2xl font-bold">Page Not Found</h1>
        <p className="mt-3 text-sm text-blue-100">
          That address is not on this computer. Step back into the 3D room or
          boot straight into the Manish XP desktop.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded bg-[#3c8d2f] px-4 py-2 text-sm font-bold text-white shadow hover:bg-[#337a27]"
          >
            Enter 3D Room
          </Link>
          <Link
            href="/xp"
            className="rounded border border-white/50 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
          >
            Open Manish XP
          </Link>
        </div>
      </div>
    </main>
  );
}
