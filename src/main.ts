import './style.css';

import { getBirds } from './api/birds';
import type { Bird } from './api/types';
import { createAudioPlayer } from './components/audio-player';

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('No se encontró el elemento #app');
}

let birds: Bird[] = [];

let shuffledBirds: Bird[] = [];
let currentIndex = 0;

let currentBird: Bird | null = null;

let score = 0;
let answered = false;

// Mezcla aleatoriamente un array
function shuffle<T>(array: T[]): T[] {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

// Obtiene cuatro opciones, incluyendo la respuesta correcta
function getOptions(correctBird: Bird): Bird[] {
  const otherBirds = birds.filter(
    bird => bird.id !== correctBird.id
  );

  const incorrectOptions = shuffle(otherBirds).slice(0, 3);

  return shuffle([correctBird, ...incorrectOptions]);
}

// Inicia una nueva pregunta
function startQuestion(): void {

  // Si se terminaron las aves, comenzar una nueva ronda
  if (currentIndex >= shuffledBirds.length) {
    shuffledBirds = shuffle(birds);
    currentIndex = 0;
  }

  // Seleccionar la siguiente ave de la lista mezclada
  currentBird = shuffledBirds[currentIndex];

  currentIndex++;

  answered = false;

  const options = getOptions(currentBird);

  renderQuestion(options);
}

// Muestra la pregunta
function renderQuestion(options: Bird[]): void {
  if (!currentBird) return;

  app!.innerHTML = `
    <section class="game-header">
        <img src="${import.meta.env.BASE_URL}images/game-title.png" alt="Identificación de aves" width="300" />
    </section>

    <section class="game-container">

      <img
          src="${currentBird.image_url}"
          alt="Fotografía de un ave"
          class="bird-image"
        />

      <div class="bird-question">

        <div id="bird-audio"></div>

        <div class="bird-score">
          <h3>¿Qué ave es?</h3>
          <p>Puntaje: <strong>${score}</strong></p>
        </div>

        <div class="answer-options">
          ${options.map(bird => `
            <button
              class="answer-button"
              data-bird-id="${bird.id}"
            >
              ${bird.common_name}
            </button>
          `).join('')}
        </div>
      </div>

      <div id="feedback"></div>

    </section>

    <section class="game-footer">
      <p>Juego educativo desarrollado por <a href="https://viktormorales.com" target="_blank" rel="noopener noreferrer">Viktor Morales</a></p>
    </section>
  `;

  // Reproductor de audio, si existe
  const audioContainer = document.querySelector<HTMLDivElement>(
    '#bird-audio'
  );

  if (
    audioContainer &&
    currentBird.sound &&
    currentBird.sound.guid
  ) {
    const audioPlayer = createAudioPlayer(
      currentBird.sound.guid
    );

    audioContainer.appendChild(audioPlayer);
  }

  const buttons = app!.querySelectorAll<HTMLButtonElement>(
    '.answer-button'
  );

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      checkAnswer(Number(button.dataset.birdId));
    });
  });
}

// Comprueba la respuesta
function checkAnswer(selectedId: number): void {
  if (!currentBird || answered) return;

  answered = true;

  const correct = selectedId === currentBird.id;

  if (correct) {
    score++;
  }

  const buttons = app!.querySelectorAll<HTMLButtonElement>(
    '.answer-button'
  );

  buttons.forEach(button => {
    button.disabled = true;

    const birdId = Number(button.dataset.birdId);

    if (birdId === currentBird!.id) {
      button.classList.add('correct');
    } else if (birdId === selectedId) {
      button.classList.add('incorrect');
    }
  });

  showFeedback(correct);
}

// Muestra información del ave y su sonido
function showFeedback(correct: boolean): void {
  if (!currentBird) return;

  const feedback = document.querySelector<HTMLDivElement>(
    '#feedback'
  );

  if (!feedback) return;

  const description = currentBird.content.rendered
    ? new DOMParser()
        .parseFromString(currentBird.content.rendered, 'text/html')
        .body.textContent?.trim() ?? ''
    : 'No hay descripción disponible para esta especie.';

  feedback.innerHTML = `
    <div class="bird-feedback">

      <h3>
        ${correct ? '¡Correcto!' : 'Respuesta incorrecta'}
      </h3>

      <h4>${currentBird.common_name}</h4>

      <p>
        <em>(${currentBird.scientific_name})</em>
      </p>

      <p>${description}</p>

      

      <button id="next-question">
        Siguiente pregunta
      </button>

    </div>
  `;

  // Siguiente pregunta
  document
    .querySelector<HTMLButtonElement>('#next-question')
    ?.addEventListener('click', startQuestion);
}

// Carga inicial
async function init(): Promise<void> {
  app!.innerHTML = `
  <div class="loading-screen">
    <img src="${import.meta.env.BASE_URL}images/full-game-title.png" alt="" />
    <p>Cargando aves...</p>
  </div>
  `;

  try {
    birds = await getBirds();

    if (birds.length < 4) {
      throw new Error(
        'Se necesitan al menos cuatro aves para iniciar el juego.'
      );
    }

    // Preparar la primera ronda
    shuffledBirds = shuffle(birds);
    currentIndex = 0;

    startQuestion();

  } catch (error) {
    console.error(error);

    app!.innerHTML = `
      <p>No se pudieron cargar las aves.</p>
      <p>Revisá la conexión con la API.</p>
    `;
  }
}

init();