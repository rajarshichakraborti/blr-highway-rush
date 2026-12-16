import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Highway Rush",
  description: "Race used cars through Bengaluru, Kolkata and Delhi."
};
export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
