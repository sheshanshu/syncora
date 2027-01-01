export const apiPrefix = '/api/v1';

export interface ApiErrorResponse {
  statusCode: number;
  code: string;
  message: string;
}
