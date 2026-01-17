import { Facebook, Instagram, Twitter, MessageCircle, AlertCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-4 px-4 mt-4 border-t border-gray-800">
      <div className="max-w-md mx-auto space-y-3">
        {/* Company Name */}
        <div className="text-center">
          <h3 className="text-lg font-bold text-white mb-1">Keka Sure</h3>
          <p className="text-xs text-gray-400">Your Trusted Betting Predictions Partner</p>
        </div>

        {/* Responsible Gaming */}
        <div className="bg-red-900/20 border border-red-800 rounded-lg p-2">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-red-400 font-semibold text-xs mb-0.5">18+ Responsible Gaming</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                Bet responsibly. Gambling can be addictive. If you need help, contact the
                National Gambling Helpline. Only for ages 18 and above.
              </p>
            </div>
          </div>
        </div>

        {/* Social Media Links */}
        <div className="space-y-2">
          <h4 className="text-white font-semibold text-xs text-center">Connect With Us</h4>
          <div className="flex justify-center gap-2">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-800 p-2 rounded-full hover:bg-blue-600 transition"
              aria-label="Facebook"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-800 p-2 rounded-full hover:bg-pink-600 transition"
              aria-label="Instagram"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-800 p-2 rounded-full hover:bg-sky-500 transition"
              aria-label="Twitter"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href="https://wa.me/255700000000"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gray-800 p-2 rounded-full hover:bg-green-600 transition"
              aria-label="WhatsApp Support"
            >
              <MessageCircle className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* WhatsApp Support */}
        <div className="text-center">
          <a
            href="https://wa.me/255700000000"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-full hover:bg-green-700 transition text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Support</span>
          </a>
        </div>

        {/* Copyright */}
        <div className="text-center text-xs text-gray-500 py-2 border-t border-gray-800">
          <p>&copy; {new Date().getFullYear()} Keka Sure. All rights reserved.</p>
          <p className="mt-0.5">OddBora - Betting Predictions Platform</p>
        </div>
      </div>
    </footer>
  );
}
