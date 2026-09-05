import appConfig from "@/shared/infraestructura/config/app-config"
import { ITokenService } from "@/src/auth/infraestructura/interfaces/servicios/token.service.interface"
import { Injectable } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"
import { createHash, randomBytes } from "crypto"

const BYTES_REFRESH = 32
const MILISEGUNDOS_POR_DIA = 86_400_000

@Injectable()
export class TokenService implements ITokenService{
	constructor(
		private jwtService : JwtService
	){}

	async FirmarAcceso(usuarioId : string, correo : string) : Promise<string>{
		return await this.jwtService.signAsync({ sub : usuarioId, correo })
	}

	async VerificarAcceso(accessToken : string) : Promise<{ sub : string, correo : string }>{
		return await this.jwtService.verifyAsync<{ sub : string, correo : string }>(accessToken)
	}

	// Opaco a propósito: 32 bytes aleatorios, no un JWT. Nada que descifrar si se
	// filtra, y revocarlo es borrar un renglón.
	GenerarRefresh() : string{
		return randomBytes(BYTES_REFRESH).toString("base64url")
	}

	// SHA-256 sin salt a propósito: la entrada ya son 256 bits aleatorios, no una
	// contraseña. Y hace falta que sea determinista para buscarlo por índice.
	HashRefresh(refreshToken : string) : string{
		return createHash("sha256").update(refreshToken).digest("hex")
	}

	FechaExpiracionRefresh() : Date{
		return new Date(Date.now() + appConfig.auth.refreshDiasVigencia * MILISEGUNDOS_POR_DIA)
	}
}
