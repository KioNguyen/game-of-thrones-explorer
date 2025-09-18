export type UpstreamCharacter = {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  title: string;
  family: string;
  image: string; // filename (e.g. jon-snow.jpg)
  imageUrl: string; // absolute URL
};

export type Character = {
  id: number;
  name: string; // normalized from fullName
  title: string;
  family: string;
  imageUrl: string;
};

export type ApiSuccess<T> = { ok: true; data: T };
export type ApiError = {
  ok: false;
  error: { code: string; message: string; status: number };
};
