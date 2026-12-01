
export interface BirdSound {
  ID: string;
  post_title: string;
  post_mime_type: string;
  guid: string;
}

export interface BirdPlace {
  ID: number;
  post_title: string;
  place_lat: string;
  place_long: string;
}

export interface Bird {
  id: number;
  slug: string;

  common_name: string;
  scientific_name: string;

  image_url: string;

  content: {
    rendered: string;
  };

  gender: string;
  is_juvenile: string;

  sound: BirdSound | false;

  bird_places: BirdPlace[];
}