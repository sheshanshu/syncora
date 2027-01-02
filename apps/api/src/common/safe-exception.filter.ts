import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import type { ApiErrorResponse } from '@syncora/shared';

interface HttpReply {
  status(code: number): { json(body: ApiErrorResponse): void };
}

@Catch()
export class SafeExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<HttpReply>();
    const statusCode = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = statusCode === HttpStatus.NOT_FOUND
      ? 'Resource not found.'
      : statusCode >= 500
        ? 'The request could not be completed.'
        : 'The request was rejected.';

    response.status(statusCode).json({ statusCode, code: HttpStatus[statusCode] ?? 'HTTP_ERROR', message });
  }
}
