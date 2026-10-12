import { persistOrder, saveOrderWithUploads, readLocalRecords } from './persistence';

const options = overrides => ({ data: { items: [{ name: 'A', price: 100 }] }, onAdd: jest.fn().mockResolvedValue('order-1'),
  onUpdate: jest.fn().mockResolvedValue(), onSaved: jest.fn(), upload: jest.fn().mockResolvedValue('photo-url'), ...overrides });

test('save waits for acknowledgment', async () => {
  let acknowledge;
  const config = options({ onAdd: jest.fn(() => new Promise(resolve => { acknowledge = resolve; })) });
  const pending = saveOrderWithUploads(config);
  expect(config.onSaved).not.toHaveBeenCalled();
  acknowledge('order-1');
  await pending;
  expect(config.onSaved).toHaveBeenCalledWith('order-1');
});

test('failed save never reports success or starts uploads', async () => {
  const config = options({ onAdd: jest.fn().mockRejectedValue(new Error('offline')), screenshots: [{ file: {} }] });
  await expect(saveOrderWithUploads(config)).rejects.toThrow('offline');
  expect(config.onSaved).not.toHaveBeenCalled();
  expect(config.upload).not.toHaveBeenCalled();
});

test('missing acknowledgment is not treated as saved', async () => {
  await expect(persistOrder(options({ onAdd: jest.fn().mockResolvedValue(undefined) }))).rejects.toThrow('not saved');
});

test('failed edit propagates to the form', async () => {
  const config = options({ id: 'existing', onUpdate: jest.fn().mockRejectedValue(new Error('permission denied')) });
  await expect(saveOrderWithUploads(config)).rejects.toThrow('permission denied');
  expect(config.onAdd).not.toHaveBeenCalled();
  expect(config.onSaved).not.toHaveBeenCalled();
});

test('upload failure retains saved order identity and saves successful media', async () => {
  const good = {}, bad = {};
  const cache = new Map();
  const config = options({ screenshots: [{ file: good }, { file: bad }], cache,
    upload: jest.fn(file => file === good ? Promise.resolve('good-url') : Promise.reject(new Error('upload failed'))) });
  await expect(saveOrderWithUploads(config)).rejects.toThrow('some photos failed');
  expect(config.onSaved).toHaveBeenCalledWith('order-1');
  expect(config.onUpdate).toHaveBeenLastCalledWith('order-1', expect.objectContaining({ screenshots: ['good-url'], mediaUploadStatus: 'failed' }));
  config.id = 'order-1';
  config.upload = jest.fn().mockResolvedValue('retry-url');
  await saveOrderWithUploads(config);
  expect(config.onAdd).toHaveBeenCalledTimes(1);
  expect(config.upload).toHaveBeenCalledTimes(1);
  expect(config.onUpdate).toHaveBeenLastCalledWith('order-1', expect.objectContaining({ screenshots: ['good-url', 'retry-url'], mediaUploadStatus: 'complete' }));
});

test('photo URLs are not reported saved when their database update fails', async () => {
  const config = options({ itemFiles: [{}], onUpdate: jest.fn().mockRejectedValue(new Error('offline')) });
  await expect(saveOrderWithUploads(config)).rejects.toThrow('offline');
  expect(config.onSaved).toHaveBeenCalledWith('order-1');
});

test('existing screenshots are retained or explicitly removed', async () => {
  const config = options({ id: 'existing', screenshots: [{ url: 'existing-photo' }] });
  await saveOrderWithUploads(config);
  expect(config.onUpdate).toHaveBeenCalledWith('existing', expect.objectContaining({ screenshots: ['existing-photo'] }));
  config.screenshots = [];
  await saveOrderWithUploads(config);
  expect(config.onUpdate).toHaveBeenLastCalledWith('existing', expect.objectContaining({ screenshots: [] }));
});

test('local records survive reload and malformed storage is not silently overwritten', () => {
  localStorage.setItem('records', '[{"id":"saved"}]');
  expect(readLocalRecords('records', [])).toEqual([{ id: 'saved' }]);
  localStorage.setItem('records', 'broken');
  expect(() => readLocalRecords('records', [])).toThrow();
  expect(localStorage.getItem('records')).toBe('broken');
  localStorage.removeItem('records');
});
