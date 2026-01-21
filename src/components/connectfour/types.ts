export enum Counter {
  X = "X",
  O = "O",
}

export namespace Counter {
  export function getOther(counter: Counter): Counter {
    return counter === Counter.X ? Counter.O : Counter.X;
  }

  export function getStringRepresentation(counter: Counter): string {
    return counter;
  }
}