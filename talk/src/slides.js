// Slide content follows the blog post. `scene` selects the 3D scene shown in the right panel.
export const slides = [
  {
    type: 'title',
    scene: 'hero',
    kicker: 'Developer Meetup · ROM hacking',
    title: ['Super Peach World:', 'ROM hacking con IA'],
    body: 'Cómo cambié Super Mario World para que mi futura hija juegue con <b>una princesa</b>.',
    chips: ['Super Mario World', 'Recomp', 'Claude', 'Nintendo 2DS XL'],
  },
  {
    scene: 'dk',
    wide: true,
    caption: 'Donkey Kong, versión de Mike Mika: su hija juega como Pauline.',
    kicker: '01 · El porqué',
    title: 'Para mi futura hija',
    sub: 'Daziel todavía no nace.',
    body: [
      'Mike Mika modificó Donkey Kong para que su hija jugara como Pauline.',
      'Quiero que Daziel sepa que una princesa también tiene aventuras.',
      'Que puede ser valiente y crecer fuerte.',
    ],
  },
  {
    scene: 'swap',
    kicker: '02 · El mod',
    title: 'Peach reemplaza a Mario',
    sub: 'Solo gráficos, paletas y texto. Cero código del juego modificado.',
    body: [
      'Sprites pequeños y grandes, con su propia paleta.',
      'Fire Peach con vestido blanco.',
      'Título: SUPER PEACH WORLD.',
      '"MARIO" → "PEACH" en barra de estado y fin de nivel.',
    ],
  },
  {
    scene: 'pipeline',
    kicker: '03 · Herramientas',
    title: 'De la ROM a la 2DS',
    sub: 'Una conversación con Claude + plugin Superpowers.',
    body: [
      'Base: SuperMarioWorldRecomp (mstan), recompilación estática nativa en Mac.',
      'Ultimate SNES VC Injector: ROM → .cia con ícono propio.',
      'Instalado en una Nintendo 2DS XL.',
    ],
  },
  {
    scene: 'bytes',
    kicker: '04 · Cómo funciona',
    title: 'Tiles, LZ2 y paletas',
    sub: 'Dónde vive Mario dentro de la ROM.',
    body: [
      'Encontrar los tiles de Mario y repintarlos con Peach.',
      'Decodificar y re-codificar la compresión LZ2 de SMW.',
      'Reescribir la paleta de Peach.',
      'Localizar los tiles de texto y redibujar el logo.',
    ],
  },
  {
    scene: 'bugs',
    kicker: '05 · Bugs',
    title: 'Lo que se rompió',
    tone: 'r',
    body: [
      'El logo usaba tiles compartidos con el agua: niveles rotos. Solución: usar solo tiles libres.',
      'Fire Peach se veía inquietante: Fire Mario tiene su propia paleta.',
      'Yoshi desapareció: los datos del sprite eran más grandes que el espacio destino.',
    ],
  },
  {
    scene: 'ghost',
    kicker: '06 · Pendiente',
    title: 'Poses aún en Mario recoloreado',
    tone: 'a',
    body: [
      'Correr en pendientes, la capa y el destello de estrella.',
      'Faltan frames de Peach al estilo SMW.',
      'La pantalla "MARIO START !" sigue igual.',
    ],
  },
  {
    type: 'credits',
    scene: 'credits',
    kicker: '07 · Créditos',
    title: 'Gracias',
    sub: 'Solo scripts y parche IPS en el repo. Trae tu propia ROM.',
    cards: [
      { h: 'Sprites de Peach', p: 'WizToad y GatetcVerde, hechos para Mario Worlds Delta (Green Baron Games).' },
      { h: 'Base', p: 'mstan/SuperMarioWorldRecomp.' },
      { h: 'Idea', p: 'Mike Mika y su versión de Donkey Kong.' },
      { h: 'Repo', p: 'github.com/irvin373/SPW' },
    ],
  },
]
