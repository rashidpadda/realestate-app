export class ApiResponse<T> {
  constructor(
    public message: string,
    public statusCode: number,
    public data: T,
    public error?: string,
    public success: boolean = true,
  ) {}
}
