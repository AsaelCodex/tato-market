import mouseImage from "@/assets/mouse.jpg.asset.json";
import tecladoImage from "@/assets/teclado.jpg.asset.json";
import audifonosImage from "@/assets/audifonos.jpg.asset.json";
import botellaImage from "@/assets/botella.jpg.asset.json";
import mochilaImage from "@/assets/mochila.jpg.asset.json";
import lamparaImage from "@/assets/lampara.jpg.asset.json";
import escritorioImage from "@/assets/escritorio.jpg.asset.json";
import bicicletaImage from "@/assets/bicicleta.jpg.asset.json";

export const categories = ["Tecnología", "Accesorios", "Hogar", "Deportes"] as const;
export type Category = string;

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  stock?: number;
  image: string;
  imagePosition?: string;
  shortDescription: string;
  description: string;
  features: string[];
}

export const products: Product[] = [
  {
    id: "mouse-inalambrico",
    name: "Mouse inalámbrico",
    category: "Tecnología",
    price: 850,
    image: mouseImage.url,
    shortDescription: "Cómodo, silencioso y listo para tu día.",
    description:
      "Un mouse inalámbrico de diseño ligero para trabajar o estudiar con comodidad. Su forma se adapta a la mano y sus controles silenciosos ayudan a mantener la concentración en casa, la oficina o una cafetería.",
    features: ["Conexión inalámbrica", "Clicks silenciosos", "Diseño ambidiestro"],
  },
  {
    id: "teclado-compacto",
    name: "Teclado compacto",
    category: "Tecnología",
    price: 2450,
    image: tecladoImage.url,
    shortDescription: "Más espacio en tu mesa, misma comodidad.",
    description:
      "Teclado de formato compacto para organizar mejor tu espacio sin sacrificar una escritura cómoda. Sus teclas de perfil bajo ofrecen una respuesta suave y su acabado claro combina con cualquier escritorio.",
    features: ["Formato compacto", "Teclas de perfil bajo", "Distribución en español"],
  },
  {
    id: "audifonos-bluetooth",
    name: "Audífonos Bluetooth",
    category: "Tecnología",
    price: 1890,
    image: audifonosImage.url,
    shortDescription: "Tu música y tus llamadas, sin cables.",
    description:
      "Audífonos over-ear inalámbricos con almohadillas suaves para escuchar música, ver películas y atender llamadas. La diadema ajustable y el diseño plegable facilitan llevarlos contigo durante todo el día.",
    features: ["Conexión Bluetooth", "Almohadillas acolchadas", "Micrófono integrado"],
  },
  {
    id: "botella-termica",
    name: "Botella térmica verde",
    category: "Deportes",
    price: 1150,
    image: botellaImage.url,
    imagePosition: "center",
    shortDescription: "Hidratación fría para entrenar o pasear.",
    description:
      "Botella térmica reutilizable de acero con acabado verde mate. Su tapa de rosca ayuda a evitar derrames y su cuerpo de doble pared mantiene tus bebidas frías durante tus actividades diarias.",
    features: ["Capacidad de 750 ml", "Doble pared de acero", "Tapa hermética"],
  },
  {
    id: "mochila-urbana",
    name: "Mochila urbana azul",
    category: "Accesorios",
    price: 2100,
    image: mochilaImage.url,
    shortDescription: "Orden y comodidad para moverte ligero.",
    description:
      "Mochila urbana de tejido resistente con compartimento principal amplio y bolsillos de acceso rápido. Las correas acolchadas y el respaldo suave la hacen práctica para el trabajo, la universidad o una escapada.",
    features: ["Compartimento para laptop", "Bolsillo frontal", "Correas acolchadas"],
  },
  {
    id: "lampara-escritorio",
    name: "Lámpara de escritorio",
    category: "Hogar",
    price: 1350,
    image: lamparaImage.url,
    shortDescription: "Luz enfocada con un toque moderno.",
    description:
      "Lámpara de mesa de metal con pantalla orientable para dirigir la luz donde la necesitas. Su silueta sencilla ocupa poco espacio y funciona igual de bien en un escritorio, una mesa de noche o un rincón de lectura.",
    features: ["Pantalla orientable", "Base estable", "Acabado metálico mate"],
  },
  {
    id: "escritorio-madera",
    name: "Escritorio de madera",
    category: "Hogar",
    price: 7900,
    image: escritorioImage.url,
    shortDescription: "Un rincón cálido para crear y concentrarte.",
    description:
      "Escritorio de líneas limpias con superficie de madera y estructura firme. Ofrece espacio para una laptop, una lámpara y tus accesorios esenciales, ideal para aprovechar habitaciones o espacios de trabajo compactos.",
    features: ["Superficie de madera", "Estructura resistente", "Diseño compacto"],
  },
  {
    id: "bicicleta-estatica",
    name: "Bicicleta estática",
    category: "Deportes",
    price: 18500,
    image: bicicletaImage.url,
    imagePosition: "center",
    shortDescription: "Tu rutina de cardio sin salir de casa.",
    description:
      "Bicicleta estática para sesiones de cardio a tu propio ritmo. Cuenta con asiento y manubrio ajustables, resistencia regulable y una base estable para adaptar el entrenamiento a diferentes niveles.",
    features: ["Resistencia ajustable", "Asiento regulable", "Pantalla de entrenamiento"],
  },
];
