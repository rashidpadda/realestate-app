import { firstValueFrom } from 'rxjs';

type GrpcServiceGetter = () => any;

export default async function callGrpc(
    getService: GrpcServiceGetter,
    method: string,
    body: any,
    errorMessage: string
) {
    try {
        console.log('Calling gRPC method:', method, 'with body:', body, "errorMessage", errorMessage);

        const service = getService();
        const result$ = service[method](body);
        return await firstValueFrom(result$);

    } catch (error: any) {
        return {
            success: false,
            error: error?.details || error?.message || String(error),
            message: errorMessage,
        };
    }
}