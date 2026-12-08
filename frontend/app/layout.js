export const metadata = { title: "Achievement Management" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "sans-serif", maxWidth: 720, margin: "40px auto", padding: 16 }}>
        {children}
      </body>
    </html>
  );
}
