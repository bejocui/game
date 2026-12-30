import "./globals.css";
export const metadata = {
  title: "Jelajah Nusantara 3D",
  description: "Game touring motor 3D menjelajahi jalur indah Indonesia."
};
export default function RootLayout({ children }) {
  return <html lang="id"><body>{children}</body></html>;
}