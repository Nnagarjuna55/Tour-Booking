export type Place = {
  _id: string;
  name: string;
  city?: string;
  description?: string;
  images?: string[];
  policies?: string;
};

export type Slot = {
  _id: string;
  placeId: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  price: number;
};
