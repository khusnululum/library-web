import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-16 border-t">
      <div className="max-w-md mx-auto px-6 py-10 text-center space-y-6">
        {/* LOGO */}
        <div className="flex items-center justify-center gap-2">
          <img src="/logo.svg" alt="Booky Logo" />
          <span className="text-4xl font-bold">Booky</span>
        </div>

        {/* DESCRIPTION */}
        <p className="text-sm text-muted-foreground leading-relaxed">
          Discover inspiring stories & timeless knowledge, ready to borrow
          anytime. Explore online or visit your nearest library branch.
        </p>

        {/* SOCIAL */}
        <div className="space-y-4">
          <p className="font-medium">Follow on Social Media</p>

          <div className="flex justify-center gap-4">
            <SocialIcon icon="/facebook.svg" />
            <SocialIcon icon="/instagram.svg" />
            <SocialIcon icon="/linkedIn.svg" />
            <SocialIcon icon="/tiktok.svg" />
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ icon }: { icon: string }) {
  return (
    <Link
      to="#"
      className="
        h-10 w-10 flex items-center justify-center
        rounded-full border
        transition-all duration-300
        hover:bg-white hover:text-black hover:border-primary
      "
    >
      <img src={icon} alt="social icon" className="w-5 h-5" />
    </Link>
  );
}
