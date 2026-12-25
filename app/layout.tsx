import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'sonner';
export const metadata:Metadata={title:'StageLink — Your Next Stage Starts Here',description:'Connecting independent musicians with venues and event organizers.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="id"><body>{children}<Toaster richColors position="top-right"/></body></html>}
