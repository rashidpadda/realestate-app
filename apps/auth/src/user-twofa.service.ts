import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { User } from "libs/entities/user.model";
import { MicroserviceException } from "libs/exception/microservice-exception";
import { authenticator } from 'otplib';
import qrcode from 'qrcode';

@Injectable()
export class User2faService {
    async generateTwoFa(email: string) {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            throw new Error("User not found");
        }
        const secret = authenticator.generateSecret();
        const otpAuthUrl = authenticator.keyuri(
            email, // Use the user's email as the identifier
            process.env.APP_NAME || "MyApp", // Replace with your app name
            secret,
        );

        const qrCode = await qrcode.toDataURL(otpAuthUrl);

        return {
            secret,
            qrCode,
        };
    }

    async verify2Fa(otp: string, secret: string) {
        console.log("🚀 ~ user2faService ~ verify2Fa ~ otp:", otp, secret)
        try {
            return authenticator.check(otp, secret);
        } catch (err) {
            throw MicroserviceException.BadRequest("Verification failed");
        }
    }

    async generateQrCode(email: string, secret: string): Promise<string> {
        const otpauth = `otpauth://totp/user:${email}?secret=${secret}&issuer=user`;
        return await qrcode.toDataURL(otpauth); // returns base64 image string
    }

    async generate2FaQR(secret: string) {
        try {
            return authenticator.generate(secret);
        } catch (err) {
            throw MicroserviceException.BadRequest("Verification failed");
        }
    }

    async enable2Fa(user: User): Promise<void> {
        user.isTwoFaEnabled = true;
        await user.save();
    }

    async disable2Fa(user: User): Promise<void> {
        user.isTwoFaEnabled = false;
        user.twoFaSecret = undefined; // Optionally clear the secret
        await user.save();
    }
}
