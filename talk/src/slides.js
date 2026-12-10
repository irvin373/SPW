// Slide content follows the blog post. `scene` selects the 3D scene.
export const slides = [
  {
    scene: 'hero',
    kicker: 'ROM hacking con IA',
    title: 'Super Peach World',
    body: ['Una princesa para Daziel'],
    foot: 'Irvin Cossio Chavalier',
  },
  {
    scene: 'heart',
    kicker: '01 · El porqué',
    title: 'Para mi futura hija',
    body: [
      'Daziel todavía no nace.',
      'Mike Mika modificó Donkey Kong para que su hija jugara como Pauline.',
      'Quiero que sepa que una princesa también tiene aventuras, es valiente y crece fuerte.',
    ],
  },
  {
    scene: 'swap',
    kicker: '02 · El mod',
    title: 'Peach reemplaza a Mario',
    body: [
      'Sprites pequeños y grandes, con su propia paleta.',
      'Fire Peach con vestido blanco.',
      'Título: SUPER PEACH WORLD.',
      '"MARIO" → "PEACH" en barra de estado y fin de nivel.',
      'Solo gráficos, paletas y texto. Cero código del juego modificado.',
    ],
  },
  {
    scene: 'pipeline',
    kicker: '03 · Herramientas',
    title: 'De la ROM a la 2DS',
    body: [
      'Base: SuperMarioWorldRecomp (mstan), recompilación estática que corre nativa en Mac.',
      'Desarrollo: conversación con Claude + plugin Superpowers.',
      'Ultimate SNES VC Injector: ROM → .cia con ícono propio.',
      'Instalado en una Nintendo 2DS XL.',
    ],
  },
  {
    scene: 'bytes',
    kicker: '04 · Cómo funciona',
    title: 'Tiles, LZ2 y paletas',
    body: [
      'Encontrar dónde viven los tiles de Mario en la ROM.',
      'Decodificar y re-codificar la compresión LZ2 de SMW.',
      'Reescribir la paleta de Peach.',
      'Localizar los tiles de texto y redibujar el logo.',
    ],
  },
  {
    scene: 'bugs',
    kicker: '05 · Bugs',
    title: 'Lo que se rompió',
    body: [
      'El logo usaba tiles compartidos con el agua: los niveles de agua se veían rotos. Solución: usar solo tiles libres.',
      'Fire Peach se veía inquietante: Fire Mario tiene su propia paleta.',
      'Yoshi desapareció: los datos del sprite eran más grandes que el espacio destino.',
    ],
  },
  {
    scene: 'ghost',
    kicker: '06 · Pendiente',
    title: 'Poses que aún son Mario recoloreado',
    body: [
      'Correr en pendientes, la capa y el destello de estrella.',
      'Faltan frames de Peach al estilo SMW.',
      'La pantalla "MARIO START !" sigue igual.',
    ],
  },
  {
    scene: 'credits',
    kicker: '07 · Créditos',
    title: 'Gracias',
    body: [
      'Sprites de Peach: WizToad y GatetcVerde (Mario Worlds Delta, Green Baron Games).',
      'Base: mstan/SuperMarioWorldRecomp.',
      'Idea: Mike Mika.',
      'Repo: github.com/irvin373/SPW — solo scripts y parche IPS. Trae tu propia ROM.',
    ],
  },
]
