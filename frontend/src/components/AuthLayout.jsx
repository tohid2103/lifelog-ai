export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Branding panel */}
      <div className="hidden lg:flex relative overflow-hidden flex-col justify-between p-12 text-white bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800">
        {/* Decorative glow + dot grid */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div className="absolute -bottom-28 -right-20 w-[28rem] h-[28rem] rounded-full bg-sky-400/25 blur-3xl" />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur border border-white/20 flex items-center justify-center font-bold">
            L
          </div>
          <span className="text-xl font-semibold tracking-tight">LifeLog AI</span>
        </div>

        {/* Headline + floating mini UI */}
        <div className="relative">
          <h2 className="text-4xl xl:text-5xl font-bold leading-tight">
            Never lose a<br />
            memory <span className="text-indigo-200">again.</span>
          </h2>
          <p className="mt-4 text-indigo-100 max-w-md">
            Save photos, notes, documents and ideas in one place. Ask the AI to find, explain or quiz you on anything you saved.
          </p>

          <div className="relative mt-10 h-56 max-w-md">
            {/* File card */}
            <div
              className="animate-float absolute left-0 top-0 w-52 rounded-2xl bg-white/95 text-slate-800 shadow-2xl p-3"
              style={{ '--r': '-4deg' }}
            >
              <div className="h-16 rounded-lg bg-gradient-to-br from-indigo-100 to-violet-200 mb-2" />
              <p className="text-sm font-semibold">DBMS exam prep</p>
              <p className="text-[11px] text-slate-500">19 Oct 2026, 07:05 pm</p>
              <div className="flex gap-1 mt-2">
                <span className="text-[11px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">dbms</span>
                <span className="text-[11px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">exam</span>
              </div>
            </div>

            {/* Chat bubbles */}
            <div
              className="animate-float-slow absolute right-0 top-4 w-56 rounded-2xl bg-white/15 backdrop-blur border border-white/25 p-3 text-sm"
              style={{ '--r': '3deg' }}
            >
              <div className="ml-auto w-fit rounded-xl bg-white text-slate-800 px-3 py-1.5 text-xs mb-2">
                where is my dbms note?
              </div>
              <div className="rounded-xl bg-indigo-500/70 px-3 py-1.5 text-xs">
                Found it, saved on 19 Oct at 7:05 pm.
              </div>
            </div>

            {/* AI tag chip */}
            <div
              className="animate-float absolute left-24 bottom-0 rounded-full bg-white/95 text-indigo-700 text-xs font-medium px-4 py-2 shadow-xl"
              style={{ '--r': '-2deg' }}
            >
              AI tagged: biology, exam, notes
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="relative grid grid-cols-3 gap-4 text-center">
          {[
            ['4 types', 'Images, docs, notes, ideas'],
            ['Auto', 'AI tags every file'],
            ['Instant', 'Ask and retrieve'],
          ].map(([a, b]) => (
            <div key={a} className="rounded-xl bg-white/10 backdrop-blur border border-white/15 px-3 py-3">
              <p className="text-lg font-semibold">{a}</p>
              <p className="text-[11px] text-indigo-100 mt-0.5">{b}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden text-2xl font-bold text-slate-900 mb-8">
            LifeLog <span className="text-indigo-600">AI</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="text-slate-500 mt-1 mb-8">{subtitle}</p>
          {children}
          <div className="mt-6 text-sm text-slate-500 text-center">{footer}</div>
        </div>
      </div>
    </div>
  );
}