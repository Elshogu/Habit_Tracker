export interface IPresentacionMapper<
	REQUEST_DTO,
	INPUT_CASO_USO_DTO,
	OUTPUT_CASO_USO_DTO,
	RESPONSE_DTO
>{
	DeRequestAInputCasoUso(requestDTO : REQUEST_DTO) : INPUT_CASO_USO_DTO
	DeOutputCasoUsoAResponse(outputCasoUsoDTO : OUTPUT_CASO_USO_DTO) : RESPONSE_DTO
}
