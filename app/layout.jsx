import "./globals.css";

export const metadata = {
  title: "Personal Expenses Dashboard",
  description: "Minimalistic dashboard for tracking personal spending."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
