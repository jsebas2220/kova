// Textos de las páginas informativas.
// BORRADOR: deben ser revisados por KOVA y, preferiblemente, por un asesor legal
// antes de publicar. Los campos entre [corchetes] deben completarse.

export interface InfoPage {
  slug: string;
  title: string;
  description: string;
  sections: { h?: string; p: string[] }[];
  faq?: { q: string; a: string }[];
}

export const INFO_PAGES: InfoPage[] = [
  {
    slug: "privacidad",
    title: "Política de tratamiento de datos personales",
    description: "Cómo KOVA recolecta, usa y protege tus datos personales conforme a la Ley 1581 de 2012.",
    sections: [
      {
        p: [
          "KOVA, en cumplimiento de la Ley Estatutaria 1581 de 2012, el Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015) y demás normas aplicables en Colombia, adopta la presente política para el tratamiento de los datos personales de sus clientes y usuarios.",
        ],
      },
      {
        h: "Responsable del tratamiento",
        p: ["Razón social: [completar] · NIT/Documento: [completar] · Domicilio: [completar] · Correo: [completar] · WhatsApp: [completar]."],
      },
      {
        h: "Datos que recolectamos",
        p: [
          "Solo pedimos los datos necesarios para gestionar y entregar tu pedido: nombre completo, celular, correo electrónico (opcional), departamento, ciudad, barrio, dirección e indicaciones de entrega. El número de documento solo se solicita cuando la transportadora lo exige.",
          "No solicitamos ni almacenamos datos bancarios ni de tarjetas: todos los pagos se realizan contraentrega.",
        ],
      },
      {
        h: "Finalidades",
        p: [
          "Gestionar, confirmar, despachar y entregar pedidos; comunicarnos contigo sobre el estado de tu compra; atender peticiones, quejas y reclamos; y, solo si lo autorizas expresamente, enviarte información comercial y promociones.",
        ],
      },
      {
        h: "Tus derechos",
        p: [
          "Como titular puedes conocer, actualizar, rectificar y suprimir tus datos, solicitar prueba de la autorización, ser informado sobre su uso, revocar la autorización y presentar quejas ante la Superintendencia de Industria y Comercio.",
          "Para ejercerlos escríbenos a [correo de contacto] o por WhatsApp. Responderemos consultas en máximo diez (10) días hábiles y reclamos en máximo quince (15) días hábiles, según la ley.",
        ],
      },
      {
        h: "Seguridad y conservación",
        p: [
          "Aplicamos medidas técnicas y administrativas para proteger tu información; el acceso a los datos de pedidos está restringido al personal autorizado de KOVA. Conservamos los datos durante el tiempo necesario para cumplir las finalidades y las obligaciones legales.",
        ],
      },
      { h: "Vigencia", p: ["Esta política rige a partir del [fecha de publicación]."] },
    ],
  },
  {
    slug: "terminos-y-condiciones",
    title: "Términos y condiciones de compra",
    description: "Condiciones comerciales para comprar en la tienda online de KOVA con pago contraentrega.",
    sections: [
      { h: "Generalidades", p: ["Al realizar un pedido en la tienda online de KOVA aceptas estos términos. Las compras se rigen por la Ley 1480 de 2011 (Estatuto del Consumidor) y demás normas colombianas aplicables."] },
      {
        h: "Pedidos y confirmación",
        p: [
          "Al confirmar un pedido recibes un número único. El equipo de KOVA revisa la información y puede contactarte por teléfono o WhatsApp para validar los datos antes del despacho.",
          "Todos los pedidos están sujetos a disponibilidad de inventario y cobertura de la transportadora en tu destino. Si un producto no está disponible te informaremos para ofrecerte alternativas o cancelar el pedido sin costo.",
        ],
      },
      {
        h: "Precios y pago",
        p: [
          "Los precios están expresados en pesos colombianos (COP) e incluyen los impuestos aplicables. El costo de envío se informa antes de confirmar la compra o, si no está configurado para tu destino, lo confirma un asesor antes del despacho.",
          "El único método de pago es CONTRAENTREGA: pagas al transportador al recibir tu pedido. KOVA nunca te pedirá pagos anticipados ni datos bancarios a través de la tienda.",
        ],
      },
      { h: "Entrega", p: ["Es importante que alguien pueda recibir y pagar el pedido en la dirección indicada. Si el pedido no puede entregarse por datos incorrectos o ausencia reiterada, podrá ser cancelado."] },
      { h: "Derecho de retracto", p: ["En las ventas a distancia puedes ejercer el derecho de retracto dentro de los cinco (5) días hábiles siguientes a la entrega, en los términos del artículo 47 de la Ley 1480 de 2011. Consulta la política de cambios y devoluciones."] },
    ],
  },
  {
    slug: "cambios-y-devoluciones",
    title: "Cambios y devoluciones",
    description: "Política de cambios, devoluciones, retracto y garantía de KOVA.",
    sections: [
      {
        h: "Cambios por talla o color",
        p: [
          "Puedes solicitar un cambio dentro de los [número] días siguientes a la entrega. El producto debe estar sin uso, con etiquetas y en su empaque original. Escríbenos por WhatsApp con tu número de pedido.",
          "Costos de envío del cambio: [definir política].",
        ],
      },
      {
        h: "Derecho de retracto",
        p: ["Tienes cinco (5) días hábiles después de la entrega para retractarte de la compra (Ley 1480 de 2011, art. 47). El producto debe devolverse en el mismo estado en que lo recibiste. Los costos de transporte de la devolución corren por cuenta del cliente, según la ley."],
      },
      {
        h: "Garantía",
        p: ["Todos los productos cuentan con la garantía legal por defectos de calidad o fabricación. Para hacerla efectiva contáctanos con tu número de pedido y fotos del producto."],
      },
    ],
  },
  {
    slug: "envios",
    title: "Información de envíos",
    description: "Envíos a toda Colombia según cobertura, con pago contraentrega.",
    sections: [
      {
        p: [
          "Realizamos envíos a todo el territorio colombiano, sujetos a la cobertura de las transportadoras aliadas.",
          "El costo y el tiempo estimado de entrega dependen del destino. Se muestran en el checkout antes de confirmar tu pedido cuando están configurados para tu ciudad; si no, un asesor de KOVA te los confirma antes del despacho.",
        ],
      },
      {
        h: "Proceso",
        p: [
          "1. Confirmas tu pedido en la tienda. 2. KOVA valida tus datos. 3. Preparamos y despachamos tu pedido. 4. Te compartimos la transportadora y el número de guía. 5. Recibes tu pedido y pagas al transportador.",
        ],
      },
    ],
  },
  {
    slug: "preguntas-frecuentes",
    title: "Preguntas frecuentes",
    description: "Resolvemos tus dudas sobre compras, pagos contraentrega, envíos y cambios en KOVA.",
    sections: [],
    faq: [
      { q: "¿Cómo pago mi pedido?", a: "Únicamente contraentrega: pagas al transportador cuando recibes tu pedido. No aceptamos pagos anticipados en la tienda." },
      { q: "¿Necesito crear una cuenta para comprar?", a: "No. Solo completas tus datos de entrega al finalizar el pedido." },
      { q: "¿A dónde hacen envíos?", a: "A toda Colombia, sujeto a la cobertura de la transportadora en tu municipio." },
      { q: "¿Cuánto cuesta el envío?", a: "Depende del destino. Lo verás en el checkout antes de confirmar o te lo confirmará un asesor." },
      { q: "¿Cómo sé mi talla?", a: "Cada producto tiene una guía de tallas. Si tienes dudas, escríbenos por WhatsApp y te asesoramos." },
      { q: "¿Cómo consulto el estado de mi pedido?", a: "En “Mi cuenta” con tu número de pedido y celular, o escribiéndonos por WhatsApp." },
      { q: "¿Puedo cambiar un producto?", a: "Sí, según nuestra política de cambios y devoluciones." },
    ],
  },
];
