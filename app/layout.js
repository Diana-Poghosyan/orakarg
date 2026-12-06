import './globals.css';

export const metadata = {
  title: 'Օրակարգ — առաջադրանքների տախտակ',
  description: 'Քաշիր առաջադրանքները սյունակների միջև և հետևիր առաջընթացիդ։',
};

export default function RootLayout({ children }) {
  return (
    <html lang="hy">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Armenian:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
