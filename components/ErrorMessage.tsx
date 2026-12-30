"use client";
/** Plain words and one way forward. Never shows the error itself. */
export function ErrorMessage({ reset, where }: { reset: () => void; where: "public" | "staff" }) {
  return (
    <div className="px-4 py-16 sm:px-6" role="alert">
      <h1 className="text-[2rem] leading-tight sm:text-[2.5rem]">Something went wrong on our side</h1>
      <p className="mt-3 max-w-prose text-lg">
        {where === "staff"
          ? "Nothing you did caused this, and nothing was lost. Try again. If it keeps happening, tell the district office."
          : "The page could not load. Try again in a moment. If it keeps happening, come back later."}
      </p>
      {/* A plain button: the shared Button would add its code to every page's JavaScript */}
      <button
        type="button"
        onClick={reset}
        className="mt-7 inline-flex h-11 items-center justify-center rounded bg-blue px-5 font-semibold text-white hover:bg-blue-dark"
      >
        Try again
      </button>
    </div>
  );
}
