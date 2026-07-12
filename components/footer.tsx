import Link from "next/link"
import { Instagram, Mail, Phone } from "lucide-react"

export function Footer() {
  return (
    <footer className="relative bg-gradient-to-b from-slate-900 to-slate-950 text-white">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600"></div>

      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-blue-400 bg-clip-text text-transparent">
              KAWAILOA
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Representação oficial de marcas de surf e streetwear no Brasil. Conectando as melhores marcas com
              varejistas em todo o país.
            </p>
            <div className="flex gap-3 pt-2">
              <Link
                href="https://instagram.com/kawailoarep"
                target="_blank"
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all duration-300 hover:scale-110"
              >
                <Instagram className="h-5 w-5" />
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Nossas Marcas</h4>
            <ul className="space-y-3 text-sm">
              {["Volcom", "Hang Loose", "Hurley", "Rusty", "Vissla", "Okdok"].map((brand) => (
                <li key={brand}>
                  <span className="text-gray-400 hover:text-amber-400 transition-colors cursor-pointer">{brand}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Links Rápidos</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/representacao" className="text-gray-400 hover:text-amber-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/catalogs" className="text-gray-400 hover:text-amber-400 transition-colors">
                  Catálogos
                </Link>
              </li>
              <li>
                <Link
                  href="https://b2b.surfco.com.br"
                  target="_blank"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  Pronta Entrega
                </Link>
              </li>
              <li>
                <Link
                  href="https://kawailoa.meloja.com.br/"
                  target="_blank"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  Loja Online
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-6 text-white">Contato</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <a
                  href="mailto:ricardinho@kawailoa.com"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                >
                  ricardinho@kawailoa.com
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <a href="tel:+5519981005912" className="text-gray-400 hover:text-amber-400 transition-colors">
                  +55 19 98100-5912
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Instagram className="h-5 w-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <a
                  href="https://instagram.com/kawailoarep"
                  target="_blank"
                  className="text-gray-400 hover:text-amber-400 transition-colors"
                  rel="noreferrer"
                >
                  @kawailoarep
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <p>&copy; {new Date().getFullYear()} KAWAILOA. Todos os direitos reservados.</p>
            <p className="text-xs">Desenvolvido com paixão pelo surf e streetwear</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
