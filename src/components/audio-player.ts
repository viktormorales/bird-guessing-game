export function createAudioPlayer(
  soundUrl: string
): HTMLElement {

  const container = document.createElement('div');
  container.className = 'audio-player';

  const audio = document.createElement('audio');

  audio.preload = 'none';

  const source = document.createElement('source');
  source.src = soundUrl;
  source.type = 'audio/mpeg';

  audio.appendChild(source);

  const button = document.createElement('button');

  button.className = 'audio-player-button';
  button.textContent = '▶ Escuchar canto';

  const errorMessage = document.createElement('p');
  errorMessage.className = 'audio-error';

  button.addEventListener('click', async () => {

    if (audio.paused) {

      try {
        errorMessage.textContent = '';

        console.log('Intentando reproducir:', soundUrl);
        console.log('Formato compatible:', audio.canPlayType('audio/mpeg'));

        await audio.play();

        button.textContent = '⏸ Pausar';

      } catch (error) {

        console.error('Error al reproducir audio:', error);
        console.error('Estado del audio:', audio.error);

        errorMessage.textContent =
          'No se pudo reproducir este archivo de audio.';
      }

    } else {

      audio.pause();

    }
  });

  audio.addEventListener('ended', () => {
    button.textContent = '▶ Escuchar canto';
  });

  audio.addEventListener('pause', () => {
    button.textContent = '▶ Escuchar canto';
  });

  audio.addEventListener('error', () => {
    console.error('Error de carga del audio:', {
      url: soundUrl,
      code: audio.error?.code,
      message: audio.error?.message
    });
  });

  container.append(button, errorMessage, audio);

  return container;
}