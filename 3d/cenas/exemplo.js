/* Modelo de cena. Copie este arquivo, mude o nome e use o nome novo no HTML:
   <div data-cena="nome-novo" style="aspect-ratio:1"> imagem de reserva </div>

   Para abrir um modelo pronto (.glb):
   const { scene: modelo } = await new THREE.GLTFLoader().loadAsync("3d/modelos/arquivo.glb");
   cena.add(modelo); */

export default async function ({ THREE, cena }) {
  const argola = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.28, 48, 120),
    new THREE.MeshStandardMaterial({ color: 0xffc04d, metalness: 1, roughness: 0.25 })
  );
  cena.add(argola);

  return {
    // tempo: segundos de animação. passo: segundos desde o último quadro.
    // rolagem: de 0 a 1, conforme o elemento atravessa a tela.
    animar({ tempo, rolagem }) {
      argola.rotation.y = tempo * 0.8;
      argola.rotation.x = 0.4 + rolagem * 0.6;
    },
  };
}
