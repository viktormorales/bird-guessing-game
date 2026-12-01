
import type { Bird } from "./types";

const API_URL = "https://api.viktormorales.com/api/v2/bird?per_page=100";

// Obtener las aves desde WordPress
export async function getBirds(): Promise<Bird[]>  {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(
      `Error al consultar la API: ${response.status}`
    );
  }

  const data: Bird[] = await response.json();

  // Conservar solamente aves con nombre y fotografía
  const validBirds = data.filter((bird) =>
    bird.id &&
    bird.common_name &&
    bird.scientific_name &&
    bird.image_url
  );

  return validBirds;
}
