/**
 * Configuração central dos materiais e da cena 3D.
 * Altere o caminho do `.glb`, cores provisórias, texturas futuras e textos aqui.
 */
export const SCENE_CONFIG = {
  modelPath: './assets/livros_catalogo.glb',
  backgroundColor: 0xe9ecf1,
  scale: 6.2, // Ajusta se precisares de maior ou menor proximidade na câmara

  camera: {
    fov: 34,
    position: { x: 0, y: 0.55, z: 5.4 },
    target: { x: 0, y: 0.05, z: 0 }
  }
};

/**
 * Mapeamento exato pelos nomes dos objetos no Outliner do Blender:
 * - Mesh_0.001
 * - Mesh_0.002
 * - Mesh_0.003
 */
export const BOOKS_CONFIG = {
  Mesh_0.001: {
    id: 'Mesh_0.001',
    category: 'Educação Básica',
    title: 'Coleção Fundamental',
    subtitle: 'Conteúdo estruturado com linguagem clara e atualizada',
    description:
      'Materiais didáticos desenvolvidos por autores e editores especialistas, integrando teoria, exercícios contextualizados e recursos visuais que facilitam a mediação em sala de aula.',
    meta: {
      Formato: 'Impresso + Digital',
      Páginas: '240 páginas',
      Segmento: 'Anos Finais / Médio',
      Edição: '2026'
    },
    placeholderColor: '#004691',
    roughness: 0.62,
    metalness: 0.04,
    coverTexture: null
  },

  Mesh_0.002: {
    id: 'Mesh_0.002',
    category: 'Destaque Editorial',
    title: 'Ensino Superior & Pós',
    subtitle: 'Obras de referência para formação acadêmica e profissional',
    description:
      'Publicações voltadas para instituições parceiras de graduação e pós-graduação, combinando rigor conceitual, projeto gráfico editorial limpo e integração com videoaulas.',
    meta: {
      Formato: 'Impresso + Interativo',
      Páginas: '312 páginas',
      Segmento: 'Graduação / Pós',
      Edição: '2026'
    },
    placeholderColor: '#1660b8',
    roughness: 0.58,
    metalness: 0.05,
    coverTexture: null
  },

  Mesh_0.003: {
    id: 'Mesh_0.003',
    category: 'Inovação & Prática',
    title: 'Soluções Digitais',
    subtitle: 'Experiências híbridas conectadas ao ecossistema IESDE',
    description:
      'Guias e manuais pensados para apoiar polos, docentes e estudantes no uso de ambientes virtuais de aprendizagem, trilhas interativas e acompanhamento de desempenho.',
    meta: {
      Formato: 'Híbrido / Web',
      Páginas: '196 páginas',
      Segmento: 'Polos & Docentes',
      Edição: '2026'
    },
    placeholderColor: '#0f2b4c',
    roughness: 0.64,
    metalness: 0.06,
    coverTexture: null
  }
};
