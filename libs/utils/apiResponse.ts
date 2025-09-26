// export class ApiResponse<T> {
//   constructor(
//     public message: string,
//     public statusCode: number,
//     public data: T,
//     public error?: string,
//     public success: boolean = true,
//   ) {}
// }


export class ApiResponse<T> {
  constructor(
    public message: string,
    public statusCode: number,
    public data: T,
    public pagination?: {
      page: number;
      pageSize: number;
      total: number;
      totalPages: number
    },
    public error: string = '',
    public success: boolean = true,
  ) { }
}
