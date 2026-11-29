import { Head } from "$fresh/runtime.ts";
import Header from "../components/Header.tsx";
import Hero from "../components/Hero.tsx";

export default function About() {
  return (
    <>
      <Head>
        <title>About — Key Gen</title>
      </Head>
      <Header active="/about" />
      <main id="main-content" tabIndex={-1} class="max-w-3xl mx-auto px-4 py-8">
        <Hero />
      </main>
    </>
  );
}
