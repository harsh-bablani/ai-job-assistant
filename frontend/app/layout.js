import '../styles/globals.css';
import Navbar from '../components/Navbar';

export const metadata = {
  title: 'AI Job Assistant',
  description: 'AI-powered job matching',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow">
          {children}
        </main>
      </body>
    </html>
  );
}