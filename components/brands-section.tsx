"use client"

import { useEffect, useRef, useState } from "react"

export function BrandsSection() {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 },
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="marcas"
      className={`py-16 md:py-24 bg-white transition-all duration-1000 ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
      }`}
    >
      <div className="container max-w-7xl mx-auto px-6">
        <div className="flex flex-col items-center mb-16">
          <h2 className="text-5xl md:text-7xl font-bold mb-4 text-center">
            <span className="bg-gradient-to-r from-[#22D3EE] via-[#60A5FA] to-[#FB923C] bg-clip-text text-transparent">
              Nossas
            </span>{" "}
            <span className="text-slate-400">Marcas</span>
          </h2>
          <p className="text-slate-600 text-lg md:text-xl text-center max-w-2xl">
            Representando o melhor do surf e streetwear mundial
          </p>
        </div>

        <div className="flex flex-col gap-5 max-w-[1280px] mx-auto">
          <div
            className={`flex flex-col md:flex-row gap-6 justify-center transition-all duration-700 delay-100 ${
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"
            }`}
          >
            <div className="flex items-center justify-center w-full md:w-[845px] h-64 rounded-2xl overflow-hidden hover:scale-105 transition-transform duration-300">
              <img
                src="/images/design-mode/Container-3.png"
                alt="Volcom"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-center w-full md:w-[410px] h-64 rounded-2xl overflow-hidden hover:scale-105 transition-transform duration-300">
              <img
                src="/images/design-mode/Container%20-%20Rusty.png"
                alt="Rusty"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div
            className={`flex flex-col md:flex-row gap-6 justify-center transition-all duration-700 delay-300 ${
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"
            }`}
          >
            <div className="flex items-center justify-center w-full md:w-[410px] h-64 rounded-2xl overflow-hidden hover:scale-105 transition-transform duration-300">
              <img
                src="/images/design-mode/Container.png"
                alt="Hurley"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-center w-full md:w-[410px] h-64 rounded-2xl overflow-hidden hover:scale-105 transition-transform duration-300">
              <img
                src="/images/design-mode/Container-1.png"
                alt="Vissla"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-center w-full md:w-[410px] h-64 rounded-2xl overflow-hidden hover:scale-105 transition-transform duration-300">
              <img
                src="/images/design-mode/Container-2.png"
                alt="OKDOK"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div
            className={`flex justify-start transition-all duration-700 delay-500 ${
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-10"
            }`}
          >
            <div className="flex items-center justify-center w-full md:w-[845px] h-64 rounded-2xl overflow-hidden hover:scale-105 transition-transform duration-300">
              <img
                src="/images/design-mode/Container%20Hang%20Loose.png"
                alt="Hang Loose"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
