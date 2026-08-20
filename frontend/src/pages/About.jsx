import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function About() {
  return (
    <div>
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px]">
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1920"
          alt="About"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center text-white"
          >
            <p className="text-sm uppercase tracking-widest3 text-accent-300">Our Story</p>
            <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">The Maison Noir Story</h1>
          </motion.div>
        </div>
      </section>

      {/* Content */}
      <section className="container-lux py-16">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-6 text-center"
          >
            <h2 className="font-display text-3xl font-semibold">Defining Modern Luxury</h2>
            <p className="leading-relaxed text-noir-600 dark:text-noir-300">
              Maison Noir was founded on a simple belief: luxury fashion should be accessible, personal, and defined by the individual. Our collections blend timeless craftsmanship with contemporary design, creating pieces that transcend seasonal trends.
            </p>
            <p className="leading-relaxed text-noir-600 dark:text-noir-300">
              From our ateliers to your wardrobe, every piece is crafted with care, using premium materials and responsible production methods. We believe in fashion that lasts — both in style and in quality.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {[
              { title: "Craftsmanship", desc: "Premium materials & meticulous attention to detail in every piece." },
              { title: "Sustainability", desc: "Responsible sourcing and ethical production practices." },
              { title: "Timeless Design", desc: "Collections designed to transcend seasons and trends." },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-lg border border-noir-100 p-6 text-center dark:border-noir-800"
              >
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-noir-500">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <Link to="/shop" className="btn-primary">Shop The Collection</Link>
          </div>
        </div>
      </section>
    </div>
  );
}