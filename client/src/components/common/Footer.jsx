import { Link } from "react-router-dom";
import { ShoppingBasket, Mail, Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-tiffin-secondary text-white">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pt-16 pb-10">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="bg-tiffin-primary rounded-xl p-3">
                <ShoppingBasket size={25} />
              </div>

              <span className="text-2xl font-bold">
                Apna<span className="text-tiffin-pink">Tiffin</span>
              </span>
            </Link>

            <p className="text-white/60 leading-8 mt-6 max-w-md">
              Bringing the warmth of homemade food closer to you.
              Discover local home cooks, enjoy fresh meals and make
              everyday eating more convenient.
            </p>

            <div className="flex items-center gap-3 mt-7">
              <a
                href="mailto:support@apnatiffin.com"
                aria-label="Email Apna Tiffin"
                className="bg-white/10 p-3 rounded-full hover:bg-tiffin-primary"
              >
                <Mail size={19} />
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-bold text-lg mb-6">Explore</h3>

            <div className="flex flex-col gap-4 text-white/60 text-sm">
              <Link to="/" className="hover:text-tiffin-pink">Home</Link>
              <Link to="/food" className="hover:text-tiffin-pink">Explore Food</Link>
              <Link to="/about" className="hover:text-tiffin-pink">About Us</Link>
              <Link to="/contact" className="hover:text-tiffin-pink">Contact</Link>
            </div>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-bold text-lg mb-6">Get Started</h3>

            <div className="flex flex-col gap-4 text-white/60 text-sm">
              <Link to="/login" className="hover:text-tiffin-pink">Login</Link>
              <Link to="/register" className="hover:text-tiffin-pink">Create Account</Link>
              <Link to="/register" className="hover:text-tiffin-pink">Become a Provider</Link>
            </div>
          </div>

        </div>

        <div className="border-t border-white/10 mt-14 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">

          <p className="text-white/50 text-sm text-center">
            © {new Date().getFullYear()} Apna Tiffin. All rights reserved.
          </p>

          <p className="text-white/50 text-sm flex items-center gap-2">
            Made with
            <Heart size={15} className="text-tiffin-pink fill-tiffin-pink" />
            for food lovers.
          </p>

        </div>

      </div>
    </footer>
  );
};

export default Footer;