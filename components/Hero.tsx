export default function Hero() {
  return (
    <section class="w-full flex px-8 py-16 justify-center items-center flex-col gap-6 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 rounded-xl text-white">
      <div class="space-y-4 text-center">
        <h1 class="text-4xl font-bold">Key Gen</h1>
        <p class="text-lg max-w-lg text-blue-100">
          A simple client-side tool using the browser Web Crypto API to
          generate, export, and test cryptographic keys locally.
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-4">
        <a
          href="/"
          class="inline-flex items-center text-blue-900 bg-white px-6 py-2.5 rounded-md hover:bg-blue-50 font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Open Generator
        </a>
        <a
          href="https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto"
          class="inline-flex items-center gap-1 text-blue-100 px-4 py-2.5 rounded-md hover:text-white underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span>Web Crypto Documentation</span>
          <svg
            aria-hidden="true"
            class="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M9 6l6 6l-6 6" />
          </svg>
        </a>
      </div>
    </section>
  );
}
