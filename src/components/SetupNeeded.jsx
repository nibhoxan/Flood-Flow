import { LogoMark } from './Logo'

// Shown when the Supabase keys are missing, instead of a blank or broken page.
export default function SetupNeeded() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 p-6">
      <div className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-soft ring-1 ring-slate-200">
        <LogoMark className="h-10 w-10" />
        <h1 className="mt-5 text-2xl font-bold">Connect Flood Flow to Supabase</h1>
        <p className="mt-2 text-slate-600">The website needs its database keys before it can start.</p>
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm text-slate-700">
          <li>In the project folder, copy <code className="rounded bg-slate-100 px-1">.env.example</code> to a new file named <code className="rounded bg-slate-100 px-1">.env</code>.</li>
          <li>In Supabase, open <b>Project Settings › API</b> and paste the <b>Project URL</b> and the <b>anon public</b> key into <code className="rounded bg-slate-100 px-1">.env</code>.</li>
          <li>Stop the site with <b>Ctrl+C</b> and start it again with <code className="rounded bg-slate-100 px-1">npm run dev</code>.</li>
        </ol>
        <p className="mt-5 text-xs text-slate-500">Full steps are in README.md under "Set up the database".</p>
      </div>
    </div>
  )
}
