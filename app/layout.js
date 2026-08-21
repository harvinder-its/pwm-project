import "./globals.css";

export const metadata = {
  title: "Expense Manager",
  description: "Track income and expenses",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
