import type { Metadata } from "next";
import Footer from "../components/Header/Footer/footer";
import SimpleHeader from "../components/Header/SimpleHeader";
import { readSavedLabel } from "../lib/saved-label";
import LabelBox from "./LabelBox";
import styles from "./label.module.css";

// Type text, click Save, and it's saved on the server (Upstash) as the label everyone sees.
// Kept out of search results so it isn't mistaken for site content.
export const metadata: Metadata = {
  title: "Save a Label | Travels Americas",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function LabelPage() {
  const label = await readSavedLabel();
  return (
    <>
      <SimpleHeader />
      <main className={styles.page}>
        <h1 className={styles.title}>Save a label</h1>
        <LabelBox initialLabel={label} />
      </main>
      <Footer />
    </>
  );
}
