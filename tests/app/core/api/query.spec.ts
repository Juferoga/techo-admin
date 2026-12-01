import { firstValueFrom, of } from 'rxjs';
import { fetchEveryPage, toParams } from '../../../../src/app/core/api/query';

describe('queries', () => {
  it('drops empty filters but keeps the first page', () => {
    expect(toParams({ status: '', campus: undefined, page: 0, size: 20 }).toString()).toBe('page=0&size=20');
  });

  it('walks every page until the total is reached', async () => {
    const values = [1, 2, 3, 4, 5];
    const fetchPage = jest.fn((page: number) =>
      of({ items: values.slice(page * 2, page * 2 + 2), page, size: 2, total: values.length }),
    );

    await expect(firstValueFrom(fetchEveryPage(fetchPage))).resolves.toEqual(values);
    expect(fetchPage).toHaveBeenCalledTimes(3);
  });
});
