import type { Metadata, Viewport } from "next";
import { site } from "@/config/site";
import { InkFilter } from "@/components/afa/InkFilter";
import { RegisterServiceWorker } from "@/components/app/RegisterServiceWorker";
import { archivo, jetbrainsMono, reenieBeanie, shrikhand } from "./fonts";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.shortName} · ${site.name}`,
    template: `%s | ${site.shortName}`,
  },
  description: `${site.name} (${site.shortName}) : autonomisation des femmes rurales, filière manioc et vivrier en ${site.country}. ${site.slogan}.`,
  applicationName: site.shortName,
  manifest: `${basePath}/manifest.webmanifest`,
  icons: { apple: `${basePath}/icons/apple-touch-icon.png` },
  appleWebApp: { capable: true, title: "AFA", statusBarStyle: "black-translucent" },
  // Phase 1 : le site n'est pas encore ouvert. Retirer à l'ouverture (phase SEO).
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#1d2417",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/*
 * Détecteur d'appareil, exécuté avant l'affichage : téléphone/tablette (ou app installée) → mode
 * application (data-device="mobile"), sinon site bureau.
 */
const deviceScript = `try{var d=document.documentElement,n=navigator,u=n.userAgent,m=/Android|iPhone|iPod|iPad|Mobile|Opera Mini|IEMobile|Silk/i.test(u)||(n.maxTouchPoints>1&&/Macintosh/.test(u))||matchMedia("(display-mode: standalone)").matches;d.dataset.device=m?"mobile":"desktop"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${archivo.variable} ${shrikhand.variable} ${reenieBeanie.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        {/* Thème jour/nuit appliqué avant l'affichage (pas de flash) : choix mémorisé, sinon réglage de l'appareil. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("afa:theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`,
          }}
        />
        {/* Mode flou (flou au défilement, mise en avant) : actif sauf si on l'a coupé. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("afa:flou")==="off")document.documentElement.dataset.flou="off"}catch(e){}`,
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: deviceScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <InkFilter />
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
