import { BytesToSizePipe } from './bytes-to-size.pipe';

describe('BytesToSizePipe', () => {
  let pipe: BytesToSizePipe;

  beforeEach(() => {
    pipe = new BytesToSizePipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return "0 Bytes" when value is 0', () => {
    expect(pipe.transform(0)).toBe('0 Bytes');
  });

  it('should return "n/a" if value is null, undefined, or NaN', () => {
    expect(pipe.transform(null as unknown as number)).toBe('n/a');
    expect(pipe.transform(undefined as unknown as number)).toBe('n/a');
    expect(pipe.transform(NaN)).toBe('n/a');
  });

  it('should return correct size for Bytes', () => {
    expect(pipe.transform(100)).toBe('100 Bytes');
  });

  it('should return correct size for KB', () => {
    expect(pipe.transform(1024)).toBe('1 KB');
    expect(pipe.transform(2048)).toBe('2 KB');
  });

  it('should return correct size for MB', () => {
    expect(pipe.transform(1048576)).toBe('1 MB');
  });

  it('should return correct size for GB', () => {
    expect(pipe.transform(1073741824)).toBe('1 GB');
  });

  it('should return correct size for TB (top precomputed power)', () => {
    expect(pipe.transform(1024 ** 4)).toBe('1 TB');
    expect(pipe.transform(1.5 * 1024 ** 4, 1)).toBe('1.5 TB');
  });

  it('should handle fixed precision correctly', () => {
    // 1500 bytes is approx 1.46 KB
    expect(pipe.transform(1500, 2)).toBe('1.46 KB');
    expect(pipe.transform(1500, 0)).toBe('1 KB');
  });
});
