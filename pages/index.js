import Head from "next/head";
import Weather from "../components/Weather";

export default function Home() {
  return <>
    <Head>
      <title>Next Weather</title>
      <meta name="description" content="Current conditions and a seven-day forecast for cities worldwide." />
      <link rel="icon" href="/sky.svg" />
    </Head>
    <Weather />
  </>;
}
