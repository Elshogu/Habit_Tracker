import { SetMetadata } from "@nestjs/common"

export const IS_PUBLIC_KEY = "isPublic"

/** Marca un endpoint como abierto: el AuthGuard global lo deja pasar. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true)
