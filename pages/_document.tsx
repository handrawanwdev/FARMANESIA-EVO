import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* PDF.js scripts for PDF generation and viewing */}
        <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js" integrity="sha512-qZvrmS2ekKPF2mSznTQsxqPgnpkI4DNTlrdUmTzrDgektczlKNRRhy5X5AAOnx5S09ydFYWWNSfcEqDTTHgtNA==" crossOrigin="anonymous" referrerPolicy="no-referrer" />
        <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js" integrity="sha512-LibstzNETR8cl8N4Tx96GRGKOGLg4erBtBH5Rie1R5BHHZrYJUDQTcEuTX+PSCCcVQRRE4WXCBIyWgOUGEEgg==" crossOrigin="anonymous" referrerPolicy="no-referrer" />
      </Head>
      <body className='bg-slate-100 scroll-smooth'>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
