/**
 * Configuração central dos materiais e da cena 3D.
 * Altere o caminho do `.glb`, cores provisórias, texturas futuras e textos aqui.
 */
export const SCENE_CONFIG = {
  modelPath: './assets/livros_catalogo.glb',
  backgroundColor: 0xe9ecf1,
  scale: 6.2, // Escala visual dos livros (~0.206 × 0.018 × 0.274m no Blender)

  camera: {
    fov: 34,
    position: { x: 0, y: 0.55, z: 5.4 },
    target: { x: 0, y: 0.05, z: 0 }
  }
};

/**
 * Mapeamento exato pelos nomes dos nós pais no `.glb`:
 * - Livro_Catalogo_1
 * - Livro_Catalogo_2
 * - Livro_Catalogo_3
 */
export const BOOKS_CONFIG = {
  Livro_Catalogo_1: {
    id: 'Livro_Catalogo_1',
    meshName: 'Livro_Catalogo_1_Miolo',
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
    // Cor provisória enquanto o .glb tem apenas o miolo
    placeholderColor: '#004691',
    roughness: 0.62,
    metalness: 0.04,
    // Quando tiver a textura final da capa, informe o caminho aqui (ex: './assets/capa_1.jpg')
    coverTexture: null,
    // Composição em leque (livro esquerdo, levemente recuado e inclinado)
    layout: {
      position: { x: -1.35, y: -0.14, z: -0.35 },
      rotation: { x: Math.PI / 2 - 0.14, y: 0.28, z: -0.22 }
    }
  },

  Livro_Catalogo_2: {
    id: 'Livro_Catalogo_2',
    meshName: 'Livro_Catalogo_2_Miolo',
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
    coverTexture: null,
    // Composição em leque (livro central em destaque à frente/acima)
    layout: {
      position: { x: 0, y: 0.16, z: 0.28 },
      rotation: { x: Math.PI / 2 - 0.08, y: 0.0, z: 0.0 }
    }
  },

  Livro_Catalogo_3: {
    id: 'Livro_Catalogo_3',
    meshName: 'Livro_Catalogo_3_Miolo',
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
    coverTexture: null,
    // Composição em leque (livro direito, levemente recuado e inclinado)
    layout: {
      position: { x: 1.35, y: -0.14, z: -0.35 },
      rotation: { x: Math.PI / 2 - 0.14, y: -0.28, z: 0.22 }
    }
  }
};
