import { Head } from "$fresh/runtime.ts";
import Header from "../components/Header.tsx";
import Algorithm from "../islands/Algorithm.tsx";
import { Heading1 } from "../ui/components/general/Headings.tsx";

export default function Home() {
  return (
    <>
      <Head>
        <title>Key Gen — Web Crypto Key Generator</title>
      </Head>
      <Header active="/" />
      <main id="main-content" tabIndex={-1} class="max-w-3xl mx-auto px-4 py-8">
        <Heading1>Key Gen</Heading1>
        <p class="mb-6 text-gray-700">
          Generate cryptographic keys directly in your browser using{" "}
          <code>crypto.subtle.generateKey()</code>.
        </p>
        <Algorithm algorithm="HMAC" />
      </main>
    </>
  );
}
