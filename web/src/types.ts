export type Character = {
  id: number;
  name: string;
  title: string;
  family: string;
  imageUrl: string;
};

export type ApiSuccess<T> = { ok: true; data: T };
export type ApiError = {
  ok: false;
  error: { code: string; message: string; status: number };
};
