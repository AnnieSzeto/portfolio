export class InvalidWordLengthError extends Error {
    constructor(length: number) {
        super(`Word must be 5 letters, got ${length}`);
        this.name = 'InvalidWordLengthError';
    }
}

export class WordNotFoundError extends Error {
    constructor(word: string) {
        super(`Word "${word}" not found in dictionary`);
        this.name = 'WordNotFoundError';
    }
}