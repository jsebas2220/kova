// Departamentos de Colombia (32) y el Distrito Capital, con su capital.
// Las ciudades/municipios se escriben libremente en el checkout; las capitales
// se sugieren para agilizar. Las tarifas de envío se configuran en el panel.
export const DEPARTMENTS: { name: string; capital: string }[] = [
  { name: "Amazonas", capital: "Leticia" },
  { name: "Antioquia", capital: "Medellín" },
  { name: "Arauca", capital: "Arauca" },
  { name: "Atlántico", capital: "Barranquilla" },
  { name: "Bogotá D.C.", capital: "Bogotá" },
  { name: "Bolívar", capital: "Cartagena" },
  { name: "Boyacá", capital: "Tunja" },
  { name: "Caldas", capital: "Manizales" },
  { name: "Caquetá", capital: "Florencia" },
  { name: "Casanare", capital: "Yopal" },
  { name: "Cauca", capital: "Popayán" },
  { name: "Cesar", capital: "Valledupar" },
  { name: "Chocó", capital: "Quibdó" },
  { name: "Córdoba", capital: "Montería" },
  { name: "Cundinamarca", capital: "Bogotá" },
  { name: "Guainía", capital: "Inírida" },
  { name: "Guaviare", capital: "San José del Guaviare" },
  { name: "Huila", capital: "Neiva" },
  { name: "La Guajira", capital: "Riohacha" },
  { name: "Magdalena", capital: "Santa Marta" },
  { name: "Meta", capital: "Villavicencio" },
  { name: "Nariño", capital: "Pasto" },
  { name: "Norte de Santander", capital: "Cúcuta" },
  { name: "Putumayo", capital: "Mocoa" },
  { name: "Quindío", capital: "Armenia" },
  { name: "Risaralda", capital: "Pereira" },
  { name: "San Andrés y Providencia", capital: "San Andrés" },
  { name: "Santander", capital: "Bucaramanga" },
  { name: "Sucre", capital: "Sincelejo" },
  { name: "Tolima", capital: "Ibagué" },
  { name: "Valle del Cauca", capital: "Cali" },
  { name: "Vaupés", capital: "Mitú" },
  { name: "Vichada", capital: "Puerto Carreño" },
];

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

export const sameText = (a: string, b: string) => norm(a) === norm(b);
