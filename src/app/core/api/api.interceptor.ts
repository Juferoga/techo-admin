import { HttpInterceptorFn } from '@angular/common/http';
import { API_ROOT } from './query';

export const apiInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(`${API_ROOT}/`)) {
    return next(request);
  }
  return next(
    request.clone({
      setHeaders: {
        Accept: 'application/json, application/problem+json',
        'X-Client': 'admin',
        'X-Requested-With': 'XMLHttpRequest',
      },
    }),
  );
};
