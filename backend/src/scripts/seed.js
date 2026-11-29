import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/database.js";
import Product from "../models/Product.js";

const initialProducts = [
  {
    name: "Aparador Uspallata",
    description:
      "Aparador de seis puertas fabricado en nogal sostenible con tiradores metálicos en acabado latón. Su silueta minimalista realza el veteado natural de la madera, creando una pieza que combina funcionalidad y elegancia atemporal para espacios contemporáneos.",
    price: 890000,
    category: "comedor",
    stock: 3,
    images: ["/images/aparador-uspallata.png"],
    isActive: true,
  },
  {
    name: "Butaca Mendoza",
    description:
      "Butaca tapizada en bouclé Dusty Rose con base de madera de guatambú. El respaldo curvo abraza el cuerpo y ofrece máximo confort, mientras que su diseño orgánico aporta calidez y sofisticación a cualquier ambiente contemporáneo.",
    price: 420000,
    category: "living",
    stock: 6,
    images: ["/images/butaca-mendoza.png"],
    isActive: true,
  },
  {
    name: "Sillón Copacabana",
    description:
      "Sillón lounge en cuero cognac con base giratoria en acero Burnt Sienna. Inspirado en la estética brasilera moderna de los 60, combina comodidad excepcional con un diseño icónico que trasciende tendencias y épocas.",
    price: 780000,
    category: "living",
    stock: 2,
    images: ["/images/sillon-copacabana.png"],
    isActive: true,
  },
  {
    name: "Mesa de Centro Araucaria",
    description:
      "Mesa de centro con sobre circular de mármol Patagonia y base de tres patas en madera de nogal. Su diseño minimalista se convierte en el punto focal perfecto para cualquier sala de estar contemporánea, combinando la frialdad del mármol con la calidez de la madera.",
    price: 350000,
    category: "living",
    stock: 5,
    images: ["/images/mesa-de-centro-araucaria.png"],
    isActive: true,
  },
  {
    name: "Mesa de Noche Aconcagua",
    description:
      "Mesa de noche con cajón oculto y repisa inferior en roble certificado FSC®. Su diseño limpio y funcional permite convivir con diferentes estilos de dormitorio, ofreciendo almacenamiento discreto y elegante para objetos personales.",
    price: 180000,
    category: "dormitorio",
    stock: 8,
    images: ["/images/mesa-de-noche-aconcagua.png"],
    isActive: true,
  },
  {
    name: "Sofá Patagonia",
    description:
      "Sofá de tres cuerpos tapizado en lino Warm Alabaster con patas cónicas de madera. Los cojines combinan espuma de alta resiliencia con plumón reciclado, ofreciendo comodidad duradera y sostenible para el hogar moderno.",
    price: 950000,
    category: "living",
    stock: 4,
    images: ["/images/sofa-patagonia.png"],
    isActive: true,
  },
  {
    name: "Mesa Comedor Pampa",
    description:
      "Mesa extensible de roble macizo con tablero biselado y sistema de apertura suave. Su diseño robusto y elegante se adapta perfectamente a reuniones íntimas o grandes celebraciones familiares, extendiéndose de 6 a 10 comensales.",
    price: 720000,
    category: "comedor",
    stock: 3,
    images: ["/images/mesa-comedor-pampa.png"],
    isActive: true,
  },
  {
    name: "Sillas Córdoba",
    description:
      "Set de cuatro sillas apilables en contrachapado moldeado de nogal y estructura tubular pintada en Sage Green. Su diseño ergonómico y materiales de calidad garantizan comodidad y durabilidad en el uso diario, perfectas para comedores contemporáneos.",
    price: 280000,
    category: "comedor",
    stock: 10,
    images: ["/images/sillas-cordoba.png"],
    isActive: true,
  },
  {
    name: "Escritorio Costa",
    description:
      "Escritorio compacto con cajón organizado y tapa pasacables integrada en bambú laminado. Ideal para espacios de trabajo en casa, combina funcionalidad moderna con estética minimalista y sostenible, perfecto para el trabajo remoto.",
    price: 310000,
    category: "oficina",
    stock: 0,
    images: ["/images/escritorio-costa.png"],
    isActive: true,
  },
  {
    name: "Silla de Trabajo Belgrano",
    description:
      "Silla ergonómica regulable en altura con respaldo de malla transpirable y asiento tapizado en tejido reciclado. Diseñada para largas jornadas de trabajo con máximo confort y apoyo lumbar, ideal para oficinas en casa y espacios de coworking.",
    price: 260000,
    category: "oficina",
    stock: 7,
    images: ["/images/silla-de-trabajo-belgrano.png"],
    isActive: true,
  },
  {
    name: "Biblioteca Recoleta",
    description:
      "Sistema modular de estantes abierto que combina estructura de acero Sage Green y repisas en roble claro. Perfecta para colecciones y objetos de diseño, su diseño versátil se adapta a cualquier espacio contemporáneo con elegancia funcional.",
    price: 410000,
    category: "living",
    stock: 4,
    images: ["/images/biblioteca-recoleta.png"],
    isActive: true,
  },
];

const seedProducts = async () => {
  try {
    await connectDB();

    const names = initialProducts.map((product) => product.name);
    const existingProducts = await Product.find({ name: { $in: names } })
      .select("name")
      .lean();
    const existingNames = new Set(existingProducts.map((product) => product.name));

    const productsToInsert = initialProducts.filter(
      (product) => !existingNames.has(product.name)
    );

    if (productsToInsert.length === 0) {
      console.log(
        `La base de datos ya contiene los ${initialProducts.length} productos oficiales. No se agregaron duplicados.`
      );
      return;
    }

    await Product.insertMany(productsToInsert);

    console.log(`${productsToInsert.length} productos cargados correctamente.`);
  } catch (error) {
    console.error("Error al cargar los productos:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProducts();
