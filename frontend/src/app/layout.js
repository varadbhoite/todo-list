import "./globals.css";

export const metadata = {
  title: "Todo Tracker",
  description: "A simple todo and habit tracker",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
