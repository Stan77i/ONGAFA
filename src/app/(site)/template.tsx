/** Entrée d'écran (mode application seulement) : chaque navigation remonte ce gabarit. */
export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-screen app:animate-[afaScreen_.3s_cubic-bezier(.2,.8,.2,1)_backwards]">
      {children}
    </div>
  );
}
