import { PreviewCache } from './preview-cache';
import { MartiguesMergeService } from './martigues-merge.service';
jest.mock('bcrypt', () => ({}));

test('cache bounded by count, size and expiry', () => {
  const c = new PreviewCache<string>(2, 100);
  c.put('a','1'); c.put('b','2'); c.put('c','3');
  expect(c.take('a')).toBeUndefined();
  expect(c.take('b')).toBe('2');
  expect(c.take('b')).toBeUndefined();
  c.put('big','x'.repeat(32769));
  expect(c.take('big')).toBeUndefined();
  jest.useFakeTimers();
  try {
    c.put('d','4');
    jest.advanceTimersByTime(101);
    expect(c.take('d')).toBeUndefined();
  } finally { jest.useRealTimers(); }
});

test('preview + apply fetches once and still checks the database twice', async () => {
  const url = 'https://example.test/agenda/concert';
  const events = {find: jest.fn().mockResolvedValue([]),findOne:jest.fn().mockResolvedValue({id:'local'}),save:jest.fn()};
  const service:any = new MartiguesMergeService(events as any,{delete:jest.fn()} as any,{} as any,{} as any);
  service.listAgendaUrls = async () => [url,url];
  service.getMergeOrganizer = async () => ({id:'org'});
  service.fetchHtml = jest.fn().mockResolvedValue('html');
  service.parseDetailResult = jest.fn().mockReturnValue({detail:{titre:'Concert',dateDebut:new Date('2099-01-01'),dateFin:null,slots:[]}});
  const preview = await service.preview();
  expect(preview.urls).toEqual([url]);
  const result = await service.apply({urls:preview.urls});
  expect(result.failed).toBe(0);
  expect(events.findOne).toHaveBeenCalledTimes(2);
  expect(service.fetchHtml).toHaveBeenCalledTimes(1);
  expect(service.parseDetailResult).toHaveBeenCalledTimes(1);
  await service.apply({urls:[url]});
  expect(service.fetchHtml).toHaveBeenCalledTimes(2);
});
